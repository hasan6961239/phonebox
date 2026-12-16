using System.Collections.Concurrent;
using System.Diagnostics;
using System.Globalization;
using System.Net.Http.Headers;
using System.Net.Security;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace PhoneBox.Agent;

/// <summary>
/// The computer and work readings of the fork's new widgets (tools/v2/widgets.py), read when a widget asks and kept for a
/// while so a page of widgets costs one read each. Every reading is behind its feature switch: a switch that is off
/// answers 404 as if the endpoint were not there. Nothing here runs in the background except the Windows Update search,
/// which takes a minute and is started by the first request.
///  - battery: the charge and the real capacity against the design capacity (WMI on Windows, sysfs on Linux)
///  - disks: health, temperature and wear of each physical disk (Windows Storage reliability counters)
///  - updates: Windows updates waiting and a pending restart
///  - fans: every RPM sensor LibreHardwareMonitor's web server shows
///  - temp / temp/clean: the size of the temporary folder, and emptying it (files that are in use are skipped)
///  - git: branch, uncommitted changes and unpushed commits of each project folder (git on the PATH)
///  - today: the commits made today in each project folder
///  - certs: the days left on each domain's HTTPS certificate
///  - claude-cost: Claude Code usage today and this week at API prices, from ~/.claude/projects
///  - claude-steps: the latest task list (TodoWrite) of the newest Claude Code session
///  - apk: the latest GitHub Actions run of the repository in Settings (a token only for a private repository)
///  - deploys / deploys/redeploy: the latest Netlify deploys with the Cloud usage token, and a new build of a site
///  - lan: the devices in the computer's ARP table, the ones first seen in the last day marked new
///  - ping: a ping to 1.1.1.1 every request (at most once a minute), kept for the day; speed: a 10 MB download test
///  - traffic: bytes the computer's network adapters moved today and this month (counted while the agent runs)
///  - screenshot: the latest picture of the screen, taken on request (Windows); it stays on the computer
///  - kuma: the monitors of an Uptime Kuma status page
///  - football: matches from football-data.org with the key in Settings (the key stays on the computer)
/// </summary>
public sealed class V2Data(ConfigStore config, SessionMonitor sessions, ILogger<V2Data> log)
{
    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(20) };
    private readonly ConcurrentDictionary<string, (long At, object Value)> _cache = new();
    private readonly SemaphoreSlim _gate = new(4);
    private static readonly string Home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
    private static string StateDir => Path.Combine(AppPaths.LocalDir, "v2");

    /// <summary>The feature switch behind each reading.</summary>
    internal static readonly IReadOnlyDictionary<string, string> Features = new Dictionary<string, string>
    {
        ["battery"] = "laptopBattery", ["disks"] = "diskHealth", ["updates"] = "windowsUpdates", ["fans"] = "fanSpeed",
        ["temp"] = "cleanup", ["git"] = "gitStatus", ["today"] = "todaySummary", ["certs"] = "sslExpiry",
        ["claude-cost"] = "claudeCost", ["claude-steps"] = "claudeSteps", ["apk"] = "apkBuild", ["deploys"] = "deploys",
        ["lan"] = "lanDevices", ["ping"] = "netQuality", ["speed"] = "speedTest", ["traffic"] = "dataUsage",
        ["screenshot"] = "screenshot", ["kuma"] = "uptimeKuma", ["football"] = "football", ["find-laptop"] = "findPhone", ["notes"] = "voiceNotes", ["scrcpy"] = "scrcpy",
    };

    public bool Allowed(string kind) => Features.TryGetValue(kind, out var f) && config.Get().Feature(f);

    private async Task<object> Cached(string key, int seconds, Func<Task<object>> read)
    {
        var now = Environment.TickCount64;
        if (_cache.TryGetValue(key, out var hit) && now - hit.At < seconds * 1000L) return hit.Value;
        await _gate.WaitAsync();
        try
        {
            if (_cache.TryGetValue(key, out hit) && Environment.TickCount64 - hit.At < seconds * 1000L) return hit.Value;
            object value;
            try { value = await read(); }
            catch (Exception e) { log.LogDebug("v2 {Key}: {Message}", key, e.Message); value = new { error = e.Message }; }
            _cache[key] = (Environment.TickCount64, value);
            return value;
        }
        finally { _gate.Release(); }
    }

    public Task<object> Read(string kind, string? arg = null) => kind switch
    {
        "battery" => Cached(kind, 60, Battery),
        "disks" => Cached(kind, 600, Disks),
        "updates" => Updates(),
        "fans" => Cached(kind, 5, Fans),
        "temp" => Cached(kind, 300, () => Task.FromResult<object>(new { bytes = TempSize(), path = Path.GetTempPath() })),
        "git" => Cached(kind, 60, Git),
        "today" => Cached(kind, 300, Today),
        "certs" => Cached(kind, 3600, Certs),
        "claude-cost" => Cached(kind, 120, () => Task.FromResult(ClaudeCost(Path.Combine(Home, ".claude", "projects"), DateTimeOffset.Now))),
        "claude-steps" => Cached(kind, 10, () => Task.FromResult(ClaudeSteps())),
        "apk" => Cached(kind, 120, Apk),
        "deploys" => Cached(kind, 120, Deploys),
        "lan" => Cached(kind, 120, Lan),
        "ping" => Cached(kind, 60, Ping),
        "speed" => Task.FromResult<object>(new { last = LoadJson("speed.json") }),
        "traffic" => Task.FromResult(Traffic()),
        "screenshot" => Task.FromResult<object>(new { at = File.Exists(ShotPath) ? new DateTimeOffset(File.GetLastWriteTimeUtc(ShotPath)).ToUnixTimeMilliseconds() : (long?)null }),
        "kuma" => Cached(kind, 60, Kuma),
        "football" => Cached("football:" + arg, 600, () => Football(arg)),
        "notes" => Task.FromResult<object>(new { notes = LastNotes(Assistant.NotesFile(), 8) }),
        _ => Task.FromResult<object>(new { error = "unknown" }),
    };

    public async Task<object> Act(string kind, string action, string? arg = null)
    {
        switch (kind, action)
        {
            case ("temp", "clean"):
                _cache.TryRemove("temp", out _);
                return new { freed = CleanTemp(Path.GetTempPath()) };
            case ("speed", "run"):
                return await SpeedTest();
            case ("screenshot", "take"):
                return new { ok = await TakeScreenshot() };
            case ("deploys", "redeploy"):
                return await Redeploy();
            case ("scrcpy", "open"):
                return new { ok = OpenScrcpy() };
            case ("notes", "add"):
                return new { ok = AddNote(Assistant.NotesFile(), arg) };
            case ("find-laptop", "ring"):
                Ring();
                return new { ok = true };
            default:
                return new { error = "unknown" };
        }
    }

    // ---------------------------------------------------------------- helpers
    internal static async Task<string?> Run(string file, string args, int timeoutMs = 20_000, string? cwd = null)
    {
        try
        {
            var psi = new ProcessStartInfo(file, args)
            {
                RedirectStandardOutput = true, RedirectStandardError = true, UseShellExecute = false, CreateNoWindow = true,
                StandardOutputEncoding = Encoding.UTF8,
            };
            if (cwd is not null) psi.WorkingDirectory = cwd;
            using var p = Process.Start(psi);
            if (p is null) return null;
            var output = p.StandardOutput.ReadToEndAsync();
            _ = p.StandardError.ReadToEndAsync();
            using var cts = new CancellationTokenSource(timeoutMs);
            try { await p.WaitForExitAsync(cts.Token); }
            catch (OperationCanceledException) { try { p.Kill(true); } catch { } return null; }
            return p.ExitCode == 0 ? await output : null;
        }
        catch { return null; }
    }

    private static Task<string?> PowerShell(string script, int timeoutMs = 30_000) =>
        Run("powershell.exe", "-NoProfile -NonInteractive -ExecutionPolicy Bypass -Command \"" + script.Replace("\"", "\\\"") + "\"", timeoutMs);

    private static JsonNode? ParseJson(string? text)
    {
        if (string.IsNullOrWhiteSpace(text)) return null;
        try { return JsonNode.Parse(text); } catch { return null; }
    }

    private static JsonArray AsArray(JsonNode? n) => n switch
    {
        JsonArray a => a,
        JsonObject o => new JsonArray(o.DeepClone()),
        _ => [],
    };

    private static JsonNode? LoadJson(string name)
    {
        try { return JsonNode.Parse(File.ReadAllText(Path.Combine(StateDir, name))); } catch { return null; }
    }

    private static void SaveJson(string name, JsonNode value)
    {
        try
        {
            Directory.CreateDirectory(StateDir);
            var path = Path.Combine(StateDir, name);
            File.WriteAllText(path + ".tmp", value.ToJsonString());
            File.Move(path + ".tmp", path, true);
        }
        catch { }
    }

    private static long NowMs() => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

    /// <summary>The project folders in Settings, those that exist.</summary>
    private IEnumerable<string> Projects() => (config.Get().Cloud.Projects ?? [])
        .Select(p => Environment.ExpandEnvironmentVariables(p.Trim()))
        .Where(p => p.Length > 0 && Directory.Exists(p)).Take(20);

    // ---------------------------------------------------------------- battery
    private static async Task<object> Battery()
    {
        if (OperatingSystem.IsWindows())
        {
            var json = await PowerShell(
                "$b = Get-CimInstance Win32_Battery | Select-Object -First 1; " +
                "$f = (Get-CimInstance -Namespace root/wmi -ClassName BatteryFullChargedCapacity -ErrorAction SilentlyContinue | Select-Object -First 1).FullChargedCapacity; " +
                "$d = (Get-CimInstance -Namespace root/wmi -ClassName BatteryStaticData -ErrorAction SilentlyContinue | Select-Object -First 1).DesignedCapacity; " +
                "@{ present = [bool]$b; percent = $b.EstimatedChargeRemaining; status = $b.BatteryStatus; full = $f; design = $d } | ConvertTo-Json -Compress");
            var n = ParseJson(json);
            if (n is null || n["present"]?.GetValue<bool>() != true) return new { present = false };
            int? Int(string k) => n[k] is JsonValue v && v.TryGetValue<long>(out var x) ? (int)x : null;
            var status = Int("status");
            // Win32_Battery.BatteryStatus: 2 = on AC power, 6 to 9 = charging
            return new { present = true, percent = Int("percent"), plugged = status is 2 or >= 6 and <= 9, full = Int("full"), design = Int("design") };
        }
        var dir = Directory.Exists("/sys/class/power_supply") ? Directory.GetDirectories("/sys/class/power_supply", "BAT*").FirstOrDefault() : null;
        if (dir is null) return new { present = false };
        string? R(string f) { try { return File.ReadAllText(Path.Combine(dir, f)).Trim(); } catch { return null; } }
        long? L(string f) => long.TryParse(R(f), out var v) ? v : null;
        return new
        {
            present = true,
            percent = (int?)L("capacity"),
            plugged = R("status") is "Charging" or "Full" or "Not charging",
            full = L("energy_full") ?? L("charge_full"),
            design = L("energy_full_design") ?? L("charge_full_design"),
        };
    }

    // ---------------------------------------------------------------- disks
    private static async Task<object> Disks()
    {
        if (!OperatingSystem.IsWindows()) return new { supported = false, disks = Array.Empty<object>() };
        var json = await PowerShell(
            "Get-PhysicalDisk | ForEach-Object { $r = $_ | Get-StorageReliabilityCounter -ErrorAction SilentlyContinue; " +
            "[pscustomobject]@{ name = $_.FriendlyName; health = [string]$_.HealthStatus; media = [string]$_.MediaType; size = $_.Size; " +
            "temp = $r.Temperature; wear = $r.Wear; hours = $r.PowerOnHours } } | ConvertTo-Json -Compress", 45_000);
        return new { supported = true, disks = AsArray(ParseJson(json)) };
    }

    // ---------------------------------------------------------------- Windows updates
    private Task<object>? _updatesTask;
    private (long At, object Value)? _updates;

    private Task<object> Updates()
    {
        if (!OperatingSystem.IsWindows()) return Task.FromResult<object>(new { supported = false });
        if (_updates is { } u && Environment.TickCount64 - u.At < 6 * 3600_000L) return Task.FromResult(u.Value);
        _updatesTask ??= Task.Run(async () =>
        {
            var json = await PowerShell(
                "$s = (New-Object -ComObject Microsoft.Update.Session).CreateUpdateSearcher(); " +
                "$r = $s.Search('IsInstalled=0 and IsHidden=0'); " +
                "$t = @($r.Updates | ForEach-Object { $_.Title } | Select-Object -First 10); " +
                "$reboot = Test-Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Auto Update\\RebootRequired'; " +
                "@{ count = $r.Updates.Count; titles = $t; reboot = $reboot } | ConvertTo-Json -Compress", 300_000);
            object value = ParseJson(json) is JsonObject o ? new { supported = true, checking = false, count = o["count"]?.GetValue<int>() ?? 0, titles = o["titles"], reboot = o["reboot"]?.GetValue<bool>() ?? false, at = NowMs() }
                : new { supported = true, checking = false, error = "search failed" };
            _updates = (Environment.TickCount64, value);
            _updatesTask = null;
            return value;
        });
        return Task.FromResult<object>(_updates?.Value ?? new { supported = true, checking = true });
    }

    // ---------------------------------------------------------------- fans (LibreHardwareMonitor)
    private async Task<object> Fans()
    {
        var port = config.Get().LibreHardwareMonitorPort;
        try
        {
            using var doc = JsonDocument.Parse(await Http.GetStringAsync(SystemMonitor.LhmDataUrl(port)));
            var fans = new List<object>();
            void Walk(JsonElement n, string? group)
            {
                if (n.TryGetProperty("Children", out var kids) && kids.ValueKind == JsonValueKind.Array && kids.GetArrayLength() > 0)
                {
                    var g = n.TryGetProperty("Text", out var t) ? t.GetString() : group;
                    foreach (var k in kids.EnumerateArray()) Walk(k, g);
                    return;
                }
                if (!n.TryGetProperty("Text", out var text) || !n.TryGetProperty("Value", out var value) || value.ValueKind != JsonValueKind.String) return;
                if (Gpus.ParseLhmValue(value.GetString()!, n.TryGetProperty("Type", out var ty) ? ty.GetString() : group) is { Kind: "rpm" } p)
                    fans.Add(new { name = text.GetString(), rpm = Math.Round(p.Value) });
            }
            Walk(doc.RootElement, null);
            return new { available = true, fans };
        }
        catch { return new { available = false, fans = Array.Empty<object>() }; }
    }

    // ---------------------------------------------------------------- temporary folder
    internal static long TempSize(string? dir = null)
    {
        long total = 0;
        try
        {
            foreach (var f in new DirectoryInfo(dir ?? Path.GetTempPath()).EnumerateFiles("*", new EnumerationOptions { RecurseSubdirectories = true, IgnoreInaccessible = true }))
                try { total += f.Length; } catch { }
        }
        catch { }
        return total;
    }

    /// <summary>Deletes what it can under the temporary folder: files older than a day only, so running programs keep theirs.</summary>
    internal static long CleanTemp(string dir)
    {
        long freed = 0;
        var cutoff = DateTime.UtcNow.AddDays(-1);
        try
        {
            var root = new DirectoryInfo(dir);
            foreach (var f in root.EnumerateFiles("*", new EnumerationOptions { RecurseSubdirectories = true, IgnoreInaccessible = true }))
            {
                try
                {
                    if (f.LastWriteTimeUtc > cutoff) continue;
                    var len = f.Length;
                    f.Delete();
                    freed += len;
                }
                catch { }
            }
            foreach (var d in root.EnumerateDirectories("*", new EnumerationOptions { RecurseSubdirectories = true, IgnoreInaccessible = true }).OrderByDescending(d => d.FullName.Length))
                try { if (!d.EnumerateFileSystemInfos().Any()) d.Delete(); } catch { }
        }
        catch { }
        return freed;
    }

    // ---------------------------------------------------------------- git
    private async Task<object> Git()
    {
        var list = new List<object>();
        foreach (var dir in Projects())
        {
            var status = await Run("git", "status --porcelain=v2 --branch", 10_000, dir);
            if (status is null) continue;
            list.Add(ParseGitStatus(Path.GetFileName(dir.TrimEnd('/', '\\')), status));
        }
        return new { projects = list };
    }

    internal static object ParseGitStatus(string name, string status)
    {
        string? branch = null; int ahead = 0, behind = 0, changed = 0;
        bool upstream = false;
        foreach (var line in status.Split('\n'))
        {
            if (line.StartsWith("# branch.head ")) branch = line[14..].Trim();
            else if (line.StartsWith("# branch.upstream ")) upstream = true;
            else if (line.StartsWith("# branch.ab "))
            {
                var parts = line[12..].Split(' ', StringSplitOptions.RemoveEmptyEntries);
                if (parts.Length == 2) { int.TryParse(parts[0].TrimStart('+'), out ahead); int.TryParse(parts[1].TrimStart('-'), out behind); }
            }
            else if (line.Length > 1 && line[0] is '1' or '2' or 'u' or '?') changed++;
        }
        return new { name, branch, changed, ahead, behind, upstream };
    }

    private async Task<object> Today()
    {
        var list = new List<object>();
        foreach (var dir in Projects())
        {
            var log = await Run("git", "log --since=midnight --no-merges --pretty=format:%s", 10_000, dir);
            if (log is null) continue;
            var commits = log.Split('\n', StringSplitOptions.RemoveEmptyEntries).Take(8).ToArray();
            if (commits.Length > 0) list.Add(new { name = Path.GetFileName(dir.TrimEnd('/', '\\')), commits });
        }
        return new { projects = list };
    }

    // ---------------------------------------------------------------- certificates
    private async Task<object> Certs()
    {
        var domains = (config.Get().Cloud.Domains ?? []).Select(d => d.Trim().ToLowerInvariant()).Where(d => d.Length > 0).Take(20).ToList();
        var results = await Task.WhenAll(domains.Select(CertDays));
        return new { domains = results };
    }

    private static async Task<object> CertDays(string domain)
    {
        var host = domain.Replace("https://", "").Replace("http://", "").Split('/')[0];
        try
        {
            using var tcp = new TcpClient();
            using var cts = new CancellationTokenSource(8000);
            await tcp.ConnectAsync(host, 443, cts.Token);
            DateTime? until = null;
            using var ssl = new SslStream(tcp.GetStream(), false, (_, cert, _, _) =>
            {
                if (cert is not null) until = cert.GetExpirationDateString() is { } s && DateTime.TryParse(s, out var d) ? d : null;
                return true; // only read the date: an expired certificate is what this widget is for
            });
            await ssl.AuthenticateAsClientAsync(new SslClientAuthenticationOptions { TargetHost = host }, cts.Token);
            return new { domain = host, days = until is { } u ? (int)Math.Floor((u.ToUniversalTime() - DateTime.UtcNow).TotalDays) : (int?)null, error = (string?)null };
        }
        catch (Exception e) { return new { domain = host, days = (int?)null, error = e is OperationCanceledException ? "timeout" : "unreachable" }; }
    }

    // ---------------------------------------------------------------- Claude Code cost
    /// <summary>
    /// Claude Code usage today and over the last 7 days, priced at API rates (cache reads at a tenth of the input price,
    /// cache writes at 1.25 times), from the assistant messages in ~/.claude/projects/*/*.jsonl. A plan subscriber pays a
    /// flat price, so this is what the same work would cost through the API, which is what the widget says.
    /// </summary>
    internal static object ClaudeCost(string projectsDir, DateTimeOffset now)
    {
        decimal today = 0, week = 0;
        var perProject = new Dictionary<string, decimal>();
        var seen = new HashSet<string>();
        var dayStart = new DateTimeOffset(now.Date, now.Offset);
        var weekStart = dayStart.AddDays(-6);
        if (!Directory.Exists(projectsDir)) return new { today, week, top = (string?)null, topCost = 0m };
        foreach (var file in Directory.EnumerateFiles(projectsDir, "*.jsonl", SearchOption.AllDirectories))
        {
            try
            {
                if (File.GetLastWriteTimeUtc(file) < weekStart.UtcDateTime) continue;
                var project = ProjectName(Path.GetFileName(Path.GetDirectoryName(file)) ?? "");
                foreach (var line in File.ReadLines(file))
                {
                    if (!line.Contains("\"usage\"", StringComparison.Ordinal)) continue;
                    JsonNode? n;
                    try { n = JsonNode.Parse(line); } catch { continue; }
                    if (n?["type"]?.GetValue<string>() != "assistant" || n["message"] is not JsonObject msg || msg["usage"] is not JsonObject u) continue;
                    var id = (msg["id"]?.GetValue<string>() ?? "") + ":" + (n["requestId"]?.GetValue<string>() ?? "");
                    if (id != ":" && !seen.Add(id)) continue;
                    if (!DateTimeOffset.TryParse(n["timestamp"]?.GetValue<string>(), CultureInfo.InvariantCulture, DateTimeStyles.None, out var at) || at < weekStart) continue;
                    long T(string k) => u[k] is JsonValue v && v.TryGetValue<long>(out var x) ? x : 0;
                    var (pin, pout) = AssistantSpend.Price(msg["model"]?.GetValue<string>());
                    var cost = (pin * (T("input_tokens") + 1.25m * T("cache_creation_input_tokens") + 0.1m * T("cache_read_input_tokens")) + pout * T("output_tokens")) / 1_000_000m;
                    week += cost;
                    if (at >= dayStart) today += cost;
                    perProject[project] = perProject.GetValueOrDefault(project) + cost;
                }
            }
            catch { }
        }
        var top = perProject.OrderByDescending(p => p.Value).FirstOrDefault();
        return new { today = Math.Round(today, 2), week = Math.Round(week, 2), top = top.Key, topCost = Math.Round(top.Value, 2) };
    }

    /// <summary>"-home-user-my-app" or "C--Users-me-my-app" → "my-app" (the last part of the folder Claude Code named).</summary>
    internal static string ProjectName(string folder)
    {
        var parts = folder.Split('-', StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length == 0) return folder;
        // the folder name is the path with every separator turned into '-': keep the parts after the home folder's user
        var users = Array.FindLastIndex(parts, p => p is "home" or "Users" or "users");
        var rest = users >= 0 && parts.Length > users + 2 ? parts[(users + 2)..] : parts[^1..];
        return string.Join('-', rest);
    }

    // ---------------------------------------------------------------- Claude's steps
    private object ClaudeSteps()
    {
        var newest = sessions.Snapshot().Where(s => s.Tool is "claude" or "claude-code").OrderByDescending(s => s.Since).FirstOrDefault();
        if (newest is null) return new { session = (string?)null, todos = Array.Empty<object>() };
        var file = ClaudeTranscript.FindFile(newest.Id);
        return new { session = newest.Title ?? newest.Name, todos = file is null ? [] : LatestTodos(file) };
    }

    /// <summary>The todos of the last TodoWrite call in a transcript (its tail only).</summary>
    internal static IReadOnlyList<object> LatestTodos(string file)
    {
        try
        {
            using var fs = new FileStream(file, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
            fs.Seek(Math.Max(0, fs.Length - 2 * 1024 * 1024), SeekOrigin.Begin);
            using var reader = new StreamReader(fs);
            JsonArray? last = null;
            while (reader.ReadLine() is { } line)
            {
                if (!line.Contains("\"TodoWrite\"", StringComparison.Ordinal)) continue;
                try
                {
                    if (JsonNode.Parse(line)?["message"]?["content"] is not JsonArray content) continue;
                    foreach (var c in content)
                        if (c?["type"]?.GetValue<string>() == "tool_use" && c["name"]?.GetValue<string>() == "TodoWrite" && c["input"]?["todos"] is JsonArray todos) last = todos;
                }
                catch { }
            }
            return last is null ? [] : last.Take(20).Select(t => (object)new
            {
                text = t?["content"]?.GetValue<string>() ?? "",
                status = t?["status"]?.GetValue<string>() ?? "pending",
            }).ToList();
        }
        catch { return []; }
    }

    // ---------------------------------------------------------------- GitHub Actions
    private async Task<object> Apk()
    {
        var c = config.Get().Cloud;
        var repo = (c.GithubRepo ?? "").Trim().Trim('/');
        if (!System.Text.RegularExpressions.Regex.IsMatch(repo, @"^[\w.-]+/[\w.-]+$")) return new { configured = false };
        using var req = new HttpRequestMessage(HttpMethod.Get, $"https://api.github.com/repos/{repo}/actions/runs?per_page=1");
        req.Headers.UserAgent.ParseAdd("PhoneBox");
        req.Headers.Accept.ParseAdd("application/vnd.github+json");
        if (!string.IsNullOrWhiteSpace(c.GithubToken)) req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", c.GithubToken.Trim());
        using var res = await Http.SendAsync(req);
        if (!res.IsSuccessStatusCode) return new { configured = true, error = $"GitHub answered {(int)res.StatusCode}" };
        var run = JsonNode.Parse(await res.Content.ReadAsStringAsync())?["workflow_runs"]?[0];
        if (run is null) return new { configured = true, run = (object?)null };
        return new
        {
            configured = true,
            run = new
            {
                name = run["name"]?.GetValue<string>(),
                number = run["run_number"]?.GetValue<int>(),
                status = run["status"]?.GetValue<string>(),
                conclusion = run["conclusion"]?.GetValue<string>(),
                branch = run["head_branch"]?.GetValue<string>(),
                url = run["html_url"]?.GetValue<string>(),
                at = DateTimeOffset.TryParse(run["updated_at"]?.GetValue<string>(), out var at) ? at.ToUnixTimeMilliseconds() : (long?)null,
            },
        };
    }

    // ---------------------------------------------------------------- Netlify deploys
    private async Task<object> Deploys()
    {
        var token = config.Get().Cloud.NetlifyToken;
        if (string.IsNullOrWhiteSpace(token)) return new { configured = false };
        using var req = new HttpRequestMessage(HttpMethod.Get, "https://api.netlify.com/api/v1/sites?per_page=6&sort_by=updated_at");
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.Trim());
        req.Headers.UserAgent.ParseAdd("PhoneBox");
        using var res = await Http.SendAsync(req);
        if (!res.IsSuccessStatusCode) return new { configured = true, error = $"Netlify answered {(int)res.StatusCode}" };
        var sites = AsArray(JsonNode.Parse(await res.Content.ReadAsStringAsync())).Take(6).Select(s => new
        {
            id = s?["id"]?.GetValue<string>(),
            name = s?["name"]?.GetValue<string>(),
            state = s?["published_deploy"]?["state"]?.GetValue<string>() ?? s?["state"]?.GetValue<string>(),
            at = DateTimeOffset.TryParse(s?["published_deploy"]?["published_at"]?.GetValue<string>() ?? s?["updated_at"]?.GetValue<string>(), out var at) ? at.ToUnixTimeMilliseconds() : (long?)null,
        }).ToList();
        return new { configured = true, sites };
    }

    private string? _redeploySite;
    public void PickRedeploy(string? site) => _redeploySite = site;

    private async Task<object> Redeploy()
    {
        var token = config.Get().Cloud.NetlifyToken;
        var site = _redeploySite;
        if (string.IsNullOrWhiteSpace(token) || site is null || !System.Text.RegularExpressions.Regex.IsMatch(site, @"^[\w-]{6,64}$")) return new { ok = false };
        using var req = new HttpRequestMessage(HttpMethod.Post, $"https://api.netlify.com/api/v1/sites/{site}/builds");
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.Trim());
        req.Headers.UserAgent.ParseAdd("PhoneBox");
        using var res = await Http.SendAsync(req);
        _cache.TryRemove("deploys", out _);
        return new { ok = res.IsSuccessStatusCode };
    }

    // ---------------------------------------------------------------- devices on the network
    private async Task<object> Lan()
    {
        var text = OperatingSystem.IsWindows() ? await Run("arp", "-a", 10_000) : await Run("ip", "neigh", 10_000);
        var macs = ParseArp(text ?? "");
        var seen = LoadJson("lan.json") as JsonObject ?? new JsonObject();
        var now = NowMs();
        var list = new List<object>();
        foreach (var (ip, mac) in macs)
        {
            var first = seen[mac] is JsonValue v && v.TryGetValue<long>(out var f) ? f : now;
            seen[mac] = first;
            list.Add(new { ip, mac = mac[..8] + ":…", isNew = seen.Count > macs.Count && now - first < 86_400_000 });
        }
        SaveJson("lan.json", seen);
        return new { count = list.Count, devices = list };
    }

    /// <summary>The (IP, MAC) pairs of an "arp -a" (Windows) or "ip neigh" (Linux) answer, without broadcast and multicast.</summary>
    internal static List<(string Ip, string Mac)> ParseArp(string text)
    {
        var list = new List<(string, string)>();
        foreach (var line in text.Split('\n'))
        {
            var ip = System.Text.RegularExpressions.Regex.Match(line, @"\b(\d{1,3}(?:\.\d{1,3}){3})\b");
            var mac = System.Text.RegularExpressions.Regex.Match(line, @"\b([0-9a-fA-F]{2}(?:[-:][0-9a-fA-F]{2}){5})\b");
            if (!ip.Success || !mac.Success) continue;
            var m = mac.Groups[1].Value.Replace('-', ':').ToLowerInvariant();
            if (m == "ff:ff:ff:ff:ff:ff" || m.StartsWith("01:00:5e") || m.StartsWith("33:33")) continue;
            if (ip.Groups[1].Value.EndsWith(".255")) continue;
            if (!list.Exists(x => x.Item2 == m)) list.Add((ip.Groups[1].Value, m));
        }
        return list;
    }

    // ---------------------------------------------------------------- internet quality and speed
    private async Task<object> Ping()
    {
        var ms = new List<double>();
        var lost = 0;
        using var ping = new System.Net.NetworkInformation.Ping();
        for (var i = 0; i < 4; i++)
        {
            try
            {
                var r = await ping.SendPingAsync("1.1.1.1", 2000);
                if (r.Status == System.Net.NetworkInformation.IPStatus.Success) ms.Add(r.RoundtripTime); else lost++;
            }
            catch { lost++; }
        }
        var day = DateTime.Now.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var hist = LoadJson("ping.json") as JsonObject;
        if (hist?["day"]?.GetValue<string>() != day) hist = new JsonObject { ["day"] = day, ["points"] = new JsonArray() };
        var points = (JsonArray)hist["points"]!;
        points.Add(new JsonArray(NowMs(), ms.Count > 0 ? Math.Round(ms.Average()) : null, lost * 25));
        while (points.Count > 1440) points.RemoveAt(0);
        SaveJson("ping.json", hist);
        return new { now = ms.Count > 0 ? Math.Round(ms.Average()) : (double?)null, loss = lost * 25, points = points.DeepClone() };
    }

    private async Task<object> SpeedTest()
    {
        var sw = Stopwatch.StartNew();
        try
        {
            using var res = await Http.GetAsync("https://speed.cloudflare.com/__down?bytes=10000000", HttpCompletionOption.ResponseHeadersRead);
            await using var s = await res.Content.ReadAsStreamAsync();
            var buf = new byte[81920]; long total = 0; int n;
            while ((n = await s.ReadAsync(buf)) > 0) total += n;
            var mbps = Math.Round(total * 8 / sw.Elapsed.TotalSeconds / 1_000_000, 1);
            var result = new JsonObject { ["mbps"] = mbps, ["at"] = NowMs() };
            SaveJson("speed.json", result);
            return new { last = result };
        }
        catch (Exception e) { return new { error = e.Message }; }
    }

    // ---------------------------------------------------------------- data used
    /// <summary>Bytes the network adapters moved today and since the plan's renewal day, from their counters.</summary>
    private object Traffic()
    {
        long total = 0;
        try
        {
            foreach (var nic in System.Net.NetworkInformation.NetworkInterface.GetAllNetworkInterfaces())
            {
                if (nic.NetworkInterfaceType is System.Net.NetworkInformation.NetworkInterfaceType.Loopback or System.Net.NetworkInformation.NetworkInterfaceType.Tunnel) continue;
                if (nic.OperationalStatus != System.Net.NetworkInformation.OperationalStatus.Up) continue;
                var s = nic.GetIPStatistics();
                total += s.BytesReceived + s.BytesSent;
            }
        }
        catch { }
        var st = LoadJson("traffic.json") as JsonObject ?? new JsonObject();
        var day = DateTime.Now.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var month = DateTime.Now.ToString("yyyy-MM", CultureInfo.InvariantCulture);
        long Get(string k) => st[k] is JsonValue v && v.TryGetValue<long>(out var x) ? x : 0;
        var last = Get("last");
        // the counters start over at a restart: then count what was moved since
        var delta = total >= last ? total - last : total;
        if (st["day"]?.GetValue<string>() != day) { st["day"] = day; st["today"] = 0L; }
        var monthKey = st["month"]?.GetValue<string>();
        if (monthKey != month) { st["month"] = month; st["monthBytes"] = 0L; }
        if (last > 0) { st["today"] = Get("today") + delta; st["monthBytes"] = Get("monthBytes") + delta; }
        st["last"] = total;
        SaveJson("traffic.json", st);
        return new { today = Get("today"), month = Get("monthBytes") };
    }

    // ---------------------------------------------------------------- screenshot
    public static string ShotPath => Path.Combine(StateDir, "screen.jpg");

    private static async Task<bool> TakeScreenshot()
    {
        if (!OperatingSystem.IsWindows()) return false;
        Directory.CreateDirectory(StateDir);
        var path = ShotPath.Replace("'", "''");
        var ok = await PowerShell(
            "Add-Type -AssemblyName System.Windows.Forms,System.Drawing; " +
            "$b = [System.Windows.Forms.SystemInformation]::VirtualScreen; " +
            "$bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height; $g = [System.Drawing.Graphics]::FromImage($bmp); " +
            "$g.CopyFromScreen($b.Left, $b.Top, 0, 0, $bmp.Size); " +
            "$w = [Math]::Min(1280, $b.Width); $h = [int]($b.Height * $w / $b.Width); " +
            "$small = New-Object System.Drawing.Bitmap $bmp, $w, $h; $small.Save('" + path + "', [System.Drawing.Imaging.ImageFormat]::Jpeg); 'ok'", 20_000);
        return ok?.Trim() == "ok";
    }

    // ---------------------------------------------------------------- find the laptop
    private static void Ring()
    {
        if (OperatingSystem.IsWindows())
            _ = PowerShell("Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; " +
                "1..3 | ForEach-Object { [console]::beep(1200,400); [console]::beep(900,400) }; $s.Volume = 100; $s.Speak('PhoneBox')");
        else _ = Run("sh", "-c \"for i in 1 2 3; do printf '\\a'; sleep 0.5; done\"");
    }

    // ---------------------------------------------------------------- scrcpy
    /// <summary>Starts scrcpy (Genymobile, Apache-2.0) if it is installed: the phone's screen in a window, with the
    /// mouse and keyboard. PhoneBox does not ship it; the settings page says where to get it when it is not found.</summary>
    private static bool OpenScrcpy()
    {
        var exe = OperatingSystem.IsWindows() ? "scrcpy.exe" : "scrcpy";
        var found = (Environment.GetEnvironmentVariable("PATH") ?? "").Split(Path.PathSeparator, StringSplitOptions.RemoveEmptyEntries)
            .Select(d => Path.Combine(d.Trim(), exe)).FirstOrDefault(File.Exists);
        if (found is null) return false;
        try { Process.Start(new ProcessStartInfo(found, "--stay-awake") { UseShellExecute = false, CreateNoWindow = true })?.Dispose(); return true; }
        catch { return false; }
    }

    // ---------------------------------------------------------------- voice notes
    /// <summary>The newest notes of "PhoneBox notes.md" (the lines "- yyyy-MM-dd HH:mm text" the assistant writes), newest first.</summary>
    internal static IReadOnlyList<object> LastNotes(string file, int count)
    {
        try
        {
            return File.ReadLines(file).Where(l => l.StartsWith("- ")).TakeLast(count).Reverse().Select(l =>
            {
                var m = System.Text.RegularExpressions.Regex.Match(l, @"^- (\d{4}-\d{2}-\d{2} \d{2}:\d{2}) (.*)$");
                return (object)(m.Success ? new { at = m.Groups[1].Value, text = m.Groups[2].Value } : new { at = "", text = l[2..] });
            }).ToList();
        }
        catch { return []; }
    }

    internal static bool AddNote(string file, string? text)
    {
        text = (text ?? "").ReplaceLineEndings(" ").Trim();
        if (text.Length is 0 or > 2000) return false;
        try { File.AppendAllText(file, $"- {DateTime.Now:yyyy-MM-dd HH:mm} {text}{Environment.NewLine}"); return true; }
        catch { return false; }
    }

    // ---------------------------------------------------------------- Uptime Kuma
    private async Task<object> Kuma()
    {
        var url = (config.Get().Cloud.KumaUrl ?? "").Trim().TrimEnd('/');
        // a status page address: https://host/status/slug -> its API https://host/api/status-page/heartbeat/slug
        var m = System.Text.RegularExpressions.Regex.Match(url, @"^(https?://[^/]+)/status/([\w-]+)$");
        if (!m.Success) return new { configured = false };
        var root = m.Groups[1].Value; var slug = m.Groups[2].Value;
        var page = JsonNode.Parse(await Http.GetStringAsync($"{root}/api/status-page/{slug}"));
        var beats = JsonNode.Parse(await Http.GetStringAsync($"{root}/api/status-page/heartbeat/{slug}"));
        var list = new List<object>();
        foreach (var group in AsArray(page?["publicGroupList"]))
            foreach (var mon in AsArray(group?["monitorList"]))
            {
                var id = mon?["id"]?.ToString() ?? "";
                var last = beats?["heartbeatList"]?[id] is JsonArray hb && hb.Count > 0 ? hb[^1] : null;
                list.Add(new { name = mon?["name"]?.GetValue<string>(), up = last?["status"]?.GetValue<int>() == 1, ms = last?["ping"]?.GetValue<double?>() });
            }
        return new { configured = true, monitors = list };
    }

    // ---------------------------------------------------------------- football
    private async Task<object> Football(string? leagues)
    {
        var token = config.Get().Cloud.FootballToken;
        if (string.IsNullOrWhiteSpace(token)) return new { configured = false };
        var codes = string.Join(',', (leagues ?? "PL").Split(',').Select(x => x.Trim().ToUpperInvariant()).Where(x => System.Text.RegularExpressions.Regex.IsMatch(x, "^[A-Z0-9]{2,4}$")).Take(6));
        var from = DateTime.UtcNow.AddDays(-2).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var to = DateTime.UtcNow.AddDays(5).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        using var req = new HttpRequestMessage(HttpMethod.Get, $"https://api.football-data.org/v4/matches?competitions={codes}&dateFrom={from}&dateTo={to}");
        req.Headers.Add("X-Auth-Token", token.Trim());
        using var res = await Http.SendAsync(req);
        if (!res.IsSuccessStatusCode) return new { configured = true, error = $"football-data.org answered {(int)res.StatusCode}" };
        var matches = AsArray(JsonNode.Parse(await res.Content.ReadAsStringAsync())?["matches"]).Take(12).Select(x => new
        {
            league = x?["competition"]?["code"]?.GetValue<string>(),
            home = x?["homeTeam"]?["shortName"]?.GetValue<string>() ?? x?["homeTeam"]?["name"]?.GetValue<string>(),
            away = x?["awayTeam"]?["shortName"]?.GetValue<string>() ?? x?["awayTeam"]?["name"]?.GetValue<string>(),
            homeGoals = x?["score"]?["fullTime"]?["home"]?.GetValue<int?>(),
            awayGoals = x?["score"]?["fullTime"]?["away"]?.GetValue<int?>(),
            status = x?["status"]?.GetValue<string>(),
            at = DateTimeOffset.TryParse(x?["utcDate"]?.GetValue<string>(), out var at) ? at.ToUnixTimeMilliseconds() : (long?)null,
        }).ToList();
        return new { configured = true, matches };
    }
}
