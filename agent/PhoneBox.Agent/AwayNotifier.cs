using System.Net.Http.Headers;
using System.Text;

namespace PhoneBox.Agent;

/// <summary>
/// Notifications away from home (plan v2, Feature switches › Notifications away from home, off by default): while no
/// paired phone has been in touch for a minute, a Claude Code session that finished, an approval waiting and a website
/// that went down are posted to the user's ntfy topic (Settings › Data for the new widgets), so the ntfy app on the phone
/// shows them wherever it is. Only the session's or site's name and the kind of event are sent, never a command or a
/// message; nothing is sent while the phone is connected (it shows them itself).
/// </summary>
public sealed class AwayNotifier(ConfigStore config, SessionMonitor sessions, ApprovalStore approvals, WebsiteMonitor sites, ILogger<AwayNotifier> log) : BackgroundService
{
    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(15) };
    private readonly Dictionary<string, string> _sessionState = [];
    private readonly HashSet<string> _approvals = [];
    private readonly Dictionary<string, string> _siteState = [];
    private long _phoneGoneSince;

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try { await TickAsync(ct); }
            catch (OperationCanceledException) when (ct.IsCancellationRequested) { break; }
            catch (Exception e) { log.LogDebug("Away notifications: {Message}", e.Message); }
            try { await Task.Delay(TimeSpan.FromSeconds(15), ct); } catch (OperationCanceledException) { break; }
        }
    }

    private async Task TickAsync(CancellationToken ct)
    {
        var cfg = config.Get();
        var url = NtfyUrl(cfg.Cloud.NtfyUrl);
        var now = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        if (ApprovalStore.PhoneConnected) _phoneGoneSince = 0; else if (_phoneGoneSince == 0) _phoneGoneSince = now;
        var away = _phoneGoneSince != 0 && now - _phoneGoneSince > 60_000;
        var events = new List<(string Title, string Body, string Tag)>();

        foreach (var s in sessions.Snapshot())
        {
            var before = _sessionState.GetValueOrDefault(s.Id);
            _sessionState[s.Id] = s.Status;
            if (before is "working" && s.Status is not "working") events.Add(("Claude", Name(s.Title ?? s.Name ?? s.Project) + " · finished", "white_check_mark"));
        }
        foreach (var a in approvals.Snapshot())
            if (_approvals.Add(a.Id)) events.Add(("Claude", Name(a.Project) + " · waiting for your approval", "warning"));
        foreach (var w in sites.Snapshot())
        {
            var before = _siteState.GetValueOrDefault(w.Id);
            _siteState[w.Id] = w.State;
            if (before is "up" && w.State == "down") events.Add(("Website", Name(w.Name) + " · down", "rotating_light"));
        }
        if (url is null || !cfg.Feature("awayNotify") || !away) return;
        foreach (var (title, body, tag) in events.Take(5)) await PostAsync(url, title, body, tag, ct);
    }

    private static string Name(string? s) => string.IsNullOrWhiteSpace(s) ? "PhoneBox" : (s.Length > 60 ? s[..60] : s);

    /// <summary>An https address of an ntfy topic (https://ntfy.sh/topic or a server of the user's own), else null.</summary>
    internal static string? NtfyUrl(string? url)
    {
        if (string.IsNullOrWhiteSpace(url) || !Uri.TryCreate(url.Trim(), UriKind.Absolute, out var u)) return null;
        if (u.Scheme != "https" || u.AbsolutePath.Trim('/').Length is 0 or > 64 || u.AbsolutePath.Trim('/').Contains('/')) return null;
        return u.GetLeftPart(UriPartial.Path);
    }

    private static async Task PostAsync(string url, string title, string body, string tag, CancellationToken ct)
    {
        using var req = new HttpRequestMessage(HttpMethod.Post, url) { Content = new StringContent(body, Encoding.UTF8, "text/plain") };
        req.Headers.Add("Title", title);
        req.Headers.Add("Tags", tag);
        req.Headers.UserAgent.Add(new ProductInfoHeaderValue("PhoneBox", null));
        using var res = await Http.SendAsync(req, ct);
    }
}
