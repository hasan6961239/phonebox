using System.Globalization;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace PhoneBox.Agent;

/// <summary>One reading of a cloud service: how much of a limit is used, and when the limit starts over.</summary>
public sealed record CloudMeter(string Kind, double Used, double Limit, long? ResetsAt);

/// <summary>A cloud service on the Cloud usage widget: its meters, or why there are none.</summary>
public sealed record CloudService(string Id, string Name, string? Account, IReadOnlyList<CloudMeter> Meters, string? Error, long? UpdatedAt);

/// <summary>
/// Cloudflare and Netlify usage for the Cloud usage widget (hasan6961239 fork), read every ten minutes while an enabled
/// page shows the widget and a token is saved. The tokens go only to api.cloudflare.com and api.netlify.com, never to
/// the phone or the log.
///  - Cloudflare: Workers (and Pages Functions) requests today, from the GraphQL Analytics API, against the daily limit
///    (100,000 on the Workers Free plan). Resets at 00:00 UTC. Token permission: Account Analytics: Read.
///  - Netlify: build minutes this billing period (GET /{account_id}/builds/status) and sites against the plan's
///    included amounts (GET /accounts). Netlify publishes no API for its credits, so they are not shown.
/// </summary>
public sealed class CloudUsage(ConfigStore config, ILogger<CloudUsage> log) : BackgroundService
{
    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(20) };
    internal const long EveryMs = 600_000;
    private const long LookMs = 30_000;
    private volatile IReadOnlyList<CloudService> _snap = [];
    private string _lastKeys = "";
    private long _nextAt;

    public IReadOnlyList<CloudService> Snapshot() => _snap;

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try
            {
                var cfg = config.Get();
                var c = cfg.Cloud;
                // a token added, changed or removed is read at once; otherwise every ten minutes
                var keys = string.Join("|", QuotaMonitor.Fingerprint(c.CloudflareToken ?? ""), c.CloudflareAccountId, c.CloudflareDailyRequests,
                    QuotaMonitor.Fingerprint(c.NetlifyToken ?? ""), c.NetlifyAccount);
                var now = Environment.TickCount64;
                // plan v2: the settings page's Overview shows the same counters, so with the new look a saved token is read too
                if (!cfg.ShowCloudUsage() && !cfg.Feature("lookV2")) { _snap = []; _lastKeys = ""; }
                else if (keys != _lastKeys || now >= _nextAt)
                {
                    _lastKeys = keys;
                    _nextAt = now + EveryMs;
                    var list = new List<CloudService>();
                    if (!string.IsNullOrWhiteSpace(c.CloudflareToken)) list.Add(await CloudflareAsync(c, ct));
                    if (!string.IsNullOrWhiteSpace(c.NetlifyToken)) list.Add(await NetlifyAsync(c, ct));
                    _snap = list;
                }
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested) { break; }
            catch (Exception e) { log.LogWarning("Cloud usage: {Message}", e.Message); }
            try { await Task.Delay(TimeSpan.FromMilliseconds(LookMs), ct); } catch (OperationCanceledException) { break; }
        }
    }

    private static long NowMs() => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

    /// <summary>The next 00:00 UTC, when Cloudflare's daily request count starts over.</summary>
    internal static long NextUtcMidnight(DateTimeOffset now) => new DateTimeOffset(now.UtcDateTime.Date.AddDays(1), TimeSpan.Zero).ToUnixTimeMilliseconds();

    private static HttpRequestMessage Req(HttpMethod m, string url, string token)
    {
        var r = new HttpRequestMessage(m, url);
        r.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.Trim());
        r.Headers.UserAgent.ParseAdd("PhoneBox");
        return r;
    }

    private static string Failure(int status, string service) => status switch
    {
        401 or 403 => $"{service} did not accept the token",
        429 => $"{service} asked to wait (too many requests)",
        _ => $"{service} answered {status}",
    };

    // ---------------------------------------------------------------- Cloudflare
    internal const string CloudflareQuery =
        "query($a:String!,$d:Date!){viewer{accounts(filter:{accountTag:$a}){workersInvocationsAdaptive(limit:10000,filter:{date_geq:$d,date_leq:$d}){sum{requests}}}}}";

    private async Task<CloudService> CloudflareAsync(CloudUsageConfig c, CancellationToken ct)
    {
        try
        {
            var account = c.CloudflareAccountId?.Trim();
            string? accountName = null;
            if (string.IsNullOrEmpty(account))
            {
                using var ar = await Http.SendAsync(Req(HttpMethod.Get, "https://api.cloudflare.com/client/v4/accounts?per_page=5", c.CloudflareToken!), ct);
                if (!ar.IsSuccessStatusCode) return new("cloudflare", "Cloudflare", null, [], Failure((int)ar.StatusCode, "Cloudflare"), NowMs());
                using var adoc = JsonDocument.Parse(await ar.Content.ReadAsStringAsync(ct));
                var first = adoc.RootElement.TryGetProperty("result", out var res) && res.ValueKind == JsonValueKind.Array && res.GetArrayLength() > 0 ? res[0] : default;
                if (first.ValueKind != JsonValueKind.Object) return new("cloudflare", "Cloudflare", null, [], "The token reaches no Cloudflare account", NowMs());
                account = first.GetProperty("id").GetString();
                accountName = first.TryGetProperty("name", out var n) ? n.GetString() : null;
            }
            var today = DateTime.UtcNow.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
            var body = JsonSerializer.Serialize(new { query = CloudflareQuery, variables = new { a = account, d = today } });
            using var req = Req(HttpMethod.Post, "https://api.cloudflare.com/client/v4/graphql", c.CloudflareToken!);
            req.Content = new StringContent(body, Encoding.UTF8, "application/json");
            using var r = await Http.SendAsync(req, ct);
            if (!r.IsSuccessStatusCode) return new("cloudflare", "Cloudflare", accountName, [], Failure((int)r.StatusCode, "Cloudflare"), NowMs());
            var (requests, error) = CloudflareRequests(await r.Content.ReadAsStringAsync(ct));
            if (error is not null) return new("cloudflare", "Cloudflare", accountName, [], error, NowMs());
            var limit = Math.Max(1, c.CloudflareDailyRequests);
            return new("cloudflare", "Cloudflare", accountName,
                [new CloudMeter("workers-requests", requests, limit, NextUtcMidnight(DateTimeOffset.UtcNow))], null, NowMs());
        }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException or JsonException or InvalidOperationException or KeyNotFoundException)
        {
            if (ct.IsCancellationRequested) throw;
            return new("cloudflare", "Cloudflare", null, [], "Cloudflare did not answer", NowMs());
        }
    }

    /// <summary>The Workers requests summed over every script in a GraphQL answer, or the API's own error.</summary>
    internal static (double Requests, string? Error) CloudflareRequests(string json)
    {
        using var doc = JsonDocument.Parse(json);
        var root = doc.RootElement;
        if (root.TryGetProperty("errors", out var errs) && errs.ValueKind == JsonValueKind.Array && errs.GetArrayLength() > 0)
            return (0, "Cloudflare: " + (errs[0].TryGetProperty("message", out var m) ? m.GetString() : "query refused"));
        double total = 0;
        if (root.TryGetProperty("data", out var data) && data.TryGetProperty("viewer", out var viewer)
            && viewer.TryGetProperty("accounts", out var accounts) && accounts.ValueKind == JsonValueKind.Array)
        {
            foreach (var a in accounts.EnumerateArray())
                if (a.TryGetProperty("workersInvocationsAdaptive", out var rows) && rows.ValueKind == JsonValueKind.Array)
                    foreach (var row in rows.EnumerateArray())
                        if (row.TryGetProperty("sum", out var sum) && sum.TryGetProperty("requests", out var q) && q.TryGetDouble(out var v)) total += v;
        }
        return (total, null);
    }

    // ---------------------------------------------------------------- Netlify
    private async Task<CloudService> NetlifyAsync(CloudUsageConfig c, CancellationToken ct)
    {
        try
        {
            using var ar = await Http.SendAsync(Req(HttpMethod.Get, "https://api.netlify.com/api/v1/accounts", c.NetlifyToken!), ct);
            if (!ar.IsSuccessStatusCode) return new("netlify", "Netlify", null, [], Failure((int)ar.StatusCode, "Netlify"), NowMs());
            var accountsJson = await ar.Content.ReadAsStringAsync(ct);
            var picked = NetlifyAccount(accountsJson, c.NetlifyAccount);
            if (picked is not { } acc) return new("netlify", "Netlify", null, [], "The token reaches no Netlify team", NowMs());
            using var sr = await Http.SendAsync(Req(HttpMethod.Get, $"https://api.netlify.com/api/v1/{Uri.EscapeDataString(acc.Id)}/builds/status", c.NetlifyToken!), ct);
            var statusJson = sr.IsSuccessStatusCode ? await sr.Content.ReadAsStringAsync(ct) : null;
            var meters = NetlifyMeters(accountsJson, acc.Id, statusJson);
            return new("netlify", "Netlify", acc.Name, meters, meters.Count == 0 ? "Netlify gave no usage for this team" : null, NowMs());
        }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException or JsonException or InvalidOperationException or KeyNotFoundException)
        {
            if (ct.IsCancellationRequested) throw;
            return new("netlify", "Netlify", null, [], "Netlify did not answer", NowMs());
        }
    }

    /// <summary>The team to read: the one whose slug, name or id was set, else the first.</summary>
    internal static (string Id, string? Name)? NetlifyAccount(string json, string? wanted)
    {
        using var doc = JsonDocument.Parse(json);
        if (doc.RootElement.ValueKind != JsonValueKind.Array) return null;
        (string, string?)? first = null;
        foreach (var a in doc.RootElement.EnumerateArray())
        {
            var id = a.TryGetProperty("id", out var i) ? i.GetString() : null;
            if (string.IsNullOrEmpty(id)) continue;
            var name = a.TryGetProperty("name", out var n) ? n.GetString() : null;
            var slug = a.TryGetProperty("slug", out var s) ? s.GetString() : null;
            first ??= (id, name);
            if (!string.IsNullOrWhiteSpace(wanted) && new[] { id, name, slug }.Any(x => string.Equals(x, wanted.Trim(), StringComparison.OrdinalIgnoreCase)))
                return (id, name);
        }
        return string.IsNullOrWhiteSpace(wanted) ? first : null;
    }

    /// <summary>Build minutes this period (from the builds status) and sites (from the team's capabilities).</summary>
    internal static List<CloudMeter> NetlifyMeters(string accountsJson, string accountId, string? statusJson)
    {
        var meters = new List<CloudMeter>();
        if (statusJson is not null)
        {
            using var sdoc = JsonDocument.Parse(statusJson);
            var s = sdoc.RootElement.ValueKind == JsonValueKind.Array && sdoc.RootElement.GetArrayLength() > 0 ? sdoc.RootElement[0] : sdoc.RootElement;
            if (s.ValueKind == JsonValueKind.Object && s.TryGetProperty("minutes", out var min) && min.ValueKind == JsonValueKind.Object)
            {
                double used = min.TryGetProperty("current", out var cur) && cur.TryGetDouble(out var cu) ? cu : 0;
                var limit = Number(min, "included_minutes_with_packs") ?? Number(min, "included_minutes");
                long? resets = min.TryGetProperty("period_end_date", out var end) && end.ValueKind == JsonValueKind.String
                    && DateTimeOffset.TryParse(end.GetString(), CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out var e) ? e.ToUnixTimeMilliseconds() : null;
                if (limit is > 0) meters.Add(new CloudMeter("build-minutes", used, limit.Value, resets));
            }
        }
        using var adoc = JsonDocument.Parse(accountsJson);
        foreach (var a in adoc.RootElement.EnumerateArray())
        {
            if (!(a.TryGetProperty("id", out var i) && i.GetString() == accountId)) continue;
            if (a.TryGetProperty("capabilities", out var caps) && caps.TryGetProperty("sites", out var sites)
                && Number(sites, "included") is > 0 and var inc && Number(sites, "used") is { } u)
                meters.Add(new CloudMeter("sites", u, inc, null));
        }
        return meters;
    }

    /// <summary>A number Netlify may send as a number or as a string ("300").</summary>
    private static double? Number(JsonElement o, string name) =>
        !o.TryGetProperty(name, out var v) ? null
        : v.ValueKind == JsonValueKind.Number && v.TryGetDouble(out var d) ? d
        : v.ValueKind == JsonValueKind.String && double.TryParse(v.GetString(), NumberStyles.Float, CultureInfo.InvariantCulture, out var p) ? p
        : null;
}
