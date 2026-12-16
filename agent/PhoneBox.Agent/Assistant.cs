using System.Diagnostics;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace PhoneBox.Agent;

/// <summary>One line of the assistant conversation shown on the phone.</summary>
public sealed record AssistantMessage(long Id, string Role, string Text, long At, AssistantAlarm? Alarm = null, bool Error = false,
    AssistantTimer? Timer = null, AssistantReply? Reply = null, AssistantStart? Start = null);

/// <summary>A new Claude Code session the user asked for by voice (plan v2): it starts only once they confirm on the phone.</summary>
public sealed record AssistantStart(string Project, string Text);

/// <summary>A reminder in some minutes (plan v2): the phone starts a timer with this label in its Clock app.</summary>
public sealed record AssistantTimer(int Minutes, string Label);

/// <summary>A reply the user dictated for one Claude Code session (plan v2): sent only after the user confirms it on the phone.</summary>
public sealed record AssistantReply(string SessionId, string Session, string Text);

/// <summary>An alarm the assistant was asked to set; the phone puts it in its Clock app.</summary>
public sealed record AssistantAlarm(int Hour, int Minute, string Label);

/// <summary>
/// The phone's assistant (hasan6961239 fork): text typed or spoken on the panel goes to Claude, through one of two back
/// ends the user switches between, on the phone or in the settings:
///  - "claude-code": the Claude Code CLI on this computer (`claude -p … --output-format json`, the conversation kept with
///    --resume), signed in with the user's own plan. Its tools ask for permission through the PhoneBox hook as usual.
///  - "api": the Anthropic Messages API with the user's API key (pay per use). The key never leaves this computer except
///    to api.anthropic.com.
/// Answers are kept in memory only (the last 40 lines), never written to disk or the log.
/// </summary>
public sealed class Assistant(ConfigStore config, ILogger<Assistant> log, AssistantSpend? spend = null, SessionMonitor? sessions = null)
{
    private readonly AssistantSpend _spend = spend ?? new AssistantSpend();
    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromMinutes(3) };
    private readonly object _gate = new();
    private readonly List<AssistantMessage> _messages = [];
    private long _nextId = 1;
    private string? _claudeSession;
    private int _busy;

    internal const string AlarmInstruction =
        "You are the voice and chat assistant on the user's desk panel. Answer briefly and in the user's language " +
        "(often Libyan Arabic). When the user asks for an alarm or a reminder at a time, add one line at the very end: " +
        "[[ALARM HH:MM short label]] with a 24-hour time, and say in words that you set it. When the user asks to be " +
        "reminded in some minutes or hours, add instead: [[TIMER minutes short label]] (minutes as a whole number).";

    internal const string SessionsInstruction =
        "Below are the Claude Code sessions on the user's computer, each with an id, a name, its project, its state and its " +
        "last messages. When the user asks what happened in one (by its name or project, even roughly), answer from these " +
        "lines in two or three short sentences. When the user asks to tell a session something, do not claim it was sent: " +
        "add one line at the very end: [[REPLY session-id the text to send]], and say that it waits for their confirmation.";

    internal const string NotesInstruction =
        "When the user dictates a note or an idea to keep, add one line at the very end: [[NOTE the note]], and say it is saved.";
    internal const string LaptopInstruction =
        "When the user asks to lock the computer, mute it or turn its screens off, add one line at the very end: " +
        "[[LAPTOP lock]], [[LAPTOP mute]] or [[LAPTOP screen-off]].";
    internal const string NewSessionInstruction =
        "When the user asks to start a new Claude Code session in one of their projects, do not claim it started: add one " +
        "line at the very end: [[NEWSESSION project name | the first instruction for it]], and say it waits for their confirmation.";
    internal const string TranslateInstruction =
        "When the user asks for a translation, give only the translation, in the other language (Arabic and English).";

    private static readonly Regex NoteLine = new(@"\[\[NOTE\s+([^\]]{1,2000})\]\]", RegexOptions.CultureInvariant);
    private static readonly Regex LaptopLine = new(@"\[\[LAPTOP\s+(lock|mute|screen-off)\s*\]\]", RegexOptions.CultureInvariant);
    private static readonly Regex TimerLine = new(@"\[\[TIMER\s+(\d{1,4})\s*([^\]]*)\]\]", RegexOptions.CultureInvariant);
    private static readonly Regex StartLine = new(@"\[\[NEWSESSION\s+([^|\]]{1,80})\|\s*([^\]]{1,2000})\]\]", RegexOptions.CultureInvariant);
    private static readonly Regex ReplyLine = new(@"\[\[REPLY\s+([\w\-]{1,80})\s+([^\]]{1,2000})\]\]", RegexOptions.CultureInvariant);

    private static readonly Regex AlarmLine = new(@"\[\[ALARM\s+(\d{1,2}):(\d{2})\s*([^\]]*)\]\]", RegexOptions.CultureInvariant);

    public object State()
    {
        var c = config.Get().Assistant;
        lock (_gate)
        {
            // the voice command log (plan v2): what was said and answered is kept a day, in memory only; with that switch
            // off, only the last 15 minutes (enough for the conversation going on)
            var keep = config.Get().Feature("voiceLog") ? TimeSpan.FromDays(1) : TimeSpan.FromMinutes(15);
            var since = DateTimeOffset.UtcNow.Subtract(keep).ToUnixTimeMilliseconds();
            _messages.RemoveAll(m => m.At < since);
            return new
            {
                backend = c.Backend,
                apiKeySet = !string.IsNullOrWhiteSpace(c.ApiKey),
                limitUsd = c.MonthlyLimitUsd,
                spentUsd = Math.Round(_spend.ThisMonth(), 2),
                busy = _busy > 0,
                messages = _messages.ToList(),
            };
        }
    }

    public void Clear()
    {
        lock (_gate) { _messages.Clear(); _claudeSession = null; }
    }

    /// <summary>Starts an answer in the background; the phone polls <see cref="State"/>. False while one is running.</summary>
    public bool Ask(string text)
    {
        text = (text ?? "").Trim();
        if (text.Length == 0) return false;
        if (text.Length > 4000) text = text[..4000];
        if (Interlocked.CompareExchange(ref _busy, 1, 0) != 0) return false;
        Add("user", text);
        _ = Task.Run(async () =>
        {
            try
            {
                var c = config.Get().Assistant;
                // "auto": Claude Code when it is installed here, the API key otherwise (the phone uses its own key while
                // this computer is away)
                var useApi = c.Backend == "api" || (c.Backend == "auto" && FindClaude() is null);
                var reply = useApi ? await ApiAsync(c, CancellationToken.None) : await ClaudeCodeAsync(c, text);
                var (clean, alarm) = TakeAlarm(reply);
                (clean, var timer) = TakeTimer(clean);
                (clean, var sessionReply) = TakeReply(clean, KnownSessions());
                (clean, var start) = TakeStart(clean, ProjectFolders());
                clean = DoActions(clean);
                Add("assistant", clean, alarm, timer: timer, reply: sessionReply, start: start);
            }
            catch (Exception e)
            {
                log.LogWarning("Assistant: {Message}", e.Message);
                Add("assistant", e is AssistantException ? e.Message : "The assistant did not answer", error: true);
            }
            finally { Interlocked.Exchange(ref _busy, 0); }
        });
        return true;
    }

    private void Add(string role, string text, AssistantAlarm? alarm = null, bool error = false, AssistantTimer? timer = null, AssistantReply? reply = null, AssistantStart? start = null)
    {
        lock (_gate)
        {
            _messages.Add(new AssistantMessage(_nextId++, role, text, DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(), alarm, error, timer, reply, start));
            if (_messages.Count > 40) _messages.RemoveRange(0, _messages.Count - 40);
        }
    }

    /// <summary>The reply without its alarm line, and the alarm it asks for, if any.</summary>
    internal static (string Text, AssistantAlarm? Alarm) TakeAlarm(string reply)
    {
        var m = AlarmLine.Match(reply ?? "");
        if (!m.Success) return ((reply ?? "").Trim(), null);
        var hour = int.Parse(m.Groups[1].Value);
        var minute = int.Parse(m.Groups[2].Value);
        var text = AlarmLine.Replace(reply!, "").Trim();
        if (hour > 23 || minute > 59) return (text, null);
        var label = m.Groups[3].Value.Trim();
        return (text, new AssistantAlarm(hour, minute, label.Length > 60 ? label[..60] : label));
    }

    /// <summary>The reply without its timer line, and the reminder it asks for (1 minute to 3 days), if any.</summary>
    internal static (string Text, AssistantTimer? Timer) TakeTimer(string reply)
    {
        var m = TimerLine.Match(reply ?? "");
        if (!m.Success) return ((reply ?? "").Trim(), null);
        var text = TimerLine.Replace(reply!, "").Trim();
        if (!int.TryParse(m.Groups[1].Value, out var minutes) || minutes < 1 || minutes > 4320) return (text, null);
        var label = m.Groups[2].Value.Trim();
        return (text, new AssistantTimer(minutes, label.Length > 60 ? label[..60] : label));
    }

    /// <summary>The reply without its session-reply line, and that reply when it names a session this computer has.</summary>
    /// <summary>The project folders the user listed (Settings › Data for the new widgets), by their folder name.</summary>
    internal IReadOnlyDictionary<string, string> ProjectFolders()
    {
        var d = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (var p in config.Get().Cloud.Projects ?? [])
        {
            var full = Environment.ExpandEnvironmentVariables(p.Trim());
            var name = Path.GetFileName(full.TrimEnd('/', '\\'));
            if (name.Length > 0 && Directory.Exists(full)) d.TryAdd(name, full);
        }
        return d;
    }

    /// <summary>A [[NEWSESSION project | text]] line for a known project; the reply without the line.</summary>
    internal static (string Text, AssistantStart? Start) TakeStart(string reply, IReadOnlyDictionary<string, string> projects)
    {
        var m = StartLine.Match(reply ?? "");
        if (!m.Success) return (reply ?? "", null);
        var text = StartLine.Replace(reply!, "").Trim();
        var project = MatchProject(m.Groups[1].Value.Trim(), projects);
        return project is null ? (text, null) : (text, new AssistantStart(project, m.Groups[2].Value.Trim()));
    }

    /// <summary>The project a spoken name means: the same name, else the one whose name contains it (or the other way).</summary>
    internal static string? MatchProject(string said, IReadOnlyDictionary<string, string> projects)
    {
        if (projects.ContainsKey(said)) return projects.Keys.First(k => string.Equals(k, said, StringComparison.OrdinalIgnoreCase));
        var norm = (string x) => new string(x.ToLowerInvariant().Where(char.IsLetterOrDigit).ToArray());
        var s = norm(said);
        if (s.Length == 0) return null;
        return projects.Keys.FirstOrDefault(k => norm(k).Contains(s) || s.Contains(norm(k)));
    }

    /// <summary>Starts Claude Code in a new terminal window in the project's folder with the first instruction, once the
    /// user confirmed it on the phone (plan v2, Feature switches › New Claude Code session by voice).</summary>
    public bool StartSession(string project, string text)
    {
        text = (text ?? "").ReplaceLineEndings(" ").Replace("\"", "'").Trim();
        if (text.Length is 0 or > 2000 || !config.Get().Feature("voiceNewSession")) return false;
        var folders = ProjectFolders();
        var name = MatchProject(project ?? "", folders);
        var exe = FindClaude();
        if (name is null || exe is null) return false;
        var folder = folders[name];
        try
        {
            System.Diagnostics.ProcessStartInfo psi = OperatingSystem.IsWindows()
                ? new("cmd.exe", $"/c start \"Claude {name}\" /D \"{folder}\" \"{exe}\" \"{text}\"") { UseShellExecute = false, CreateNoWindow = true }
                : new("x-terminal-emulator", $"-e \"{exe}\" \"{text}\"") { WorkingDirectory = folder, UseShellExecute = false };
            System.Diagnostics.Process.Start(psi)?.Dispose();
            return true;
        }
        catch (Exception e) { log.LogWarning("Assistant new session: {Message}", e.Message); return false; }
    }

    internal static (string Text, AssistantReply? Reply) TakeReply(string reply, IReadOnlyDictionary<string, string> known)
    {
        var m = ReplyLine.Match(reply ?? "");
        if (!m.Success) return ((reply ?? "").Trim(), null);
        var text = ReplyLine.Replace(reply!, "").Trim();
        var id = m.Groups[1].Value;
        return known.TryGetValue(id, out var name) ? (text, new AssistantReply(id, name, m.Groups[2].Value.Trim())) : (text, null);
    }

    /// <summary>The Claude Code sessions the monitor sees now: id → name.</summary>
    private IReadOnlyDictionary<string, string> KnownSessions() =>
        (sessions?.Snapshot() ?? []).Where(x => x.Tool == "claude").GroupBy(x => x.Id).ToDictionary(g => g.Key, g => SessionName(g.First()));

    private static string SessionName(AgentSession x) =>
        !string.IsNullOrWhiteSpace(x.Title) ? x.Title! : !string.IsNullOrWhiteSpace(x.Name) ? x.Name : x.Project;

    /// <summary>The sessions block of the system prompt (Feature switches › Claude Code sessions by voice): each Claude Code
    /// session's id, name, project and state, and, with Settings › Claude Code › Show the conversation on the phone, its
    /// last three messages (shortened). Empty when the switch is off or there is no session.</summary>
    internal string SessionsContext()
    {
        var cfg = config.Get();
        if (sessions is null || !cfg.Feature("voiceSessions")) return "";
        var list = sessions.Snapshot().Where(x => x.Tool == "claude").Take(12).ToList();
        if (list.Count == 0) return "";
        var sb = new StringBuilder(SessionsInstruction).Append("\n\nSessions:\n");
        foreach (var x in list)
        {
            sb.Append("- id ").Append(x.Id).Append(" · ").Append(SessionName(x)).Append(" · project ").Append(x.Project)
              .Append(" · ").Append(x.Status).Append(x.WaitingFor is { Length: > 0 } w ? " (waiting for " + w + ")" : "").Append('\n');
            if (!cfg.Claude.ShareConversation) continue;
            try
            {
                var file = ClaudeTranscript.FindFile(x.Id);
                if (file is null) continue;
                foreach (var msg in ClaudeTranscript.Read(file).Messages.TakeLast(3))
                    sb.Append("    ").Append(msg.Role).Append(": ").Append(msg.Text.Length > 400 ? msg.Text[..400] + "…" : msg.Text).Append('\n');
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
        }
        return sb.ToString();
    }

    /// <summary>The system prompt: the alarm and timer rules, the rules of the features that are on (notes, the
    /// laptop, translation) and the sessions when that feature is on.</summary>
    private string SystemPrompt()
    {
        var cfg = config.Get();
        var sb = new StringBuilder(AlarmInstruction);
        if (cfg.Feature("voiceNotes")) sb.Append(' ').Append(NotesInstruction);
        if (cfg.Feature("voiceLaptop")) sb.Append(' ').Append(LaptopInstruction);
        if (cfg.Feature("translate")) sb.Append(' ').Append(TranslateInstruction);
        if (cfg.Feature("voiceNewSession") && ProjectFolders().Count > 0)
            sb.Append(' ').Append(NewSessionInstruction).Append(" The projects: ").Append(string.Join(", ", ProjectFolders().Keys)).Append('.');
        var sessionsBlock = SessionsContext();
        if (sessionsBlock.Length > 0) sb.Append("\n\n").Append(sessionsBlock);
        return sb.ToString();
    }

    /// <summary>The notes and laptop actions a reply asks for, each only with its feature switch on; returns the reply
    /// without those lines. A note goes at the end of "PhoneBox notes.md" in the user's Documents folder.</summary>
    internal string DoActions(string reply)
    {
        var cfg = config.Get();
        var note = NoteLine.Match(reply);
        if (note.Success)
        {
            reply = NoteLine.Replace(reply, "").Trim();
            if (cfg.Feature("voiceNotes"))
                try
                {
                    var file = NotesFile();
                    File.AppendAllText(file, $"- {DateTime.Now:yyyy-MM-dd HH:mm} {note.Groups[1].Value.Trim()}{Environment.NewLine}");
                }
                catch (Exception e) when (e is IOException or UnauthorizedAccessException) { log.LogWarning("Assistant note: {Message}", e.Message); }
        }
        var laptop = LaptopLine.Match(reply);
        if (laptop.Success)
        {
            reply = LaptopLine.Replace(reply, "").Trim();
            if (cfg.Feature("voiceLaptop"))
            {
                var cmd = laptop.Groups[1].Value switch { "lock" => "builtin:lock", "mute" => "builtin:mute", _ => "builtin:monitor-off" };
                try { Shortcuts.Execute(new Shortcut { Id = "assistant", Label = "assistant", Cmd = cmd }, log, cfg); }
                catch (Exception e) { log.LogWarning("Assistant laptop action: {Message}", e.Message); }
            }
        }
        return reply;
    }

    internal static string NotesFile() =>
        Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments) is { Length: > 0 } docs ? docs
            : Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "PhoneBox notes.md");

    /// <summary>Sends a reply the user confirmed on the phone to one Claude Code session, as if typed in its terminal:
    /// `claude -p "text" --resume id` in the session's own folder. The answer's first lines come back in the chat.</summary>
    public bool SendToSession(string sessionId, string text)
    {
        text = (text ?? "").Trim();
        if (text.Length == 0 || text.Length > 2000 || !config.Get().Feature("voiceSessions")) return false;
        var known = KnownSessions();
        if (!known.TryGetValue(sessionId ?? "", out var name)) return false;
        var exe = FindClaude();
        if (exe is null) return false;
        var cwd = SessionFolder(sessionId!);
        _ = Task.Run(async () =>
        {
            try
            {
                var psi = new ProcessStartInfo(exe)
                {
                    RedirectStandardOutput = true, RedirectStandardError = true, RedirectStandardInput = true,
                    UseShellExecute = false, CreateNoWindow = true, StandardOutputEncoding = Encoding.UTF8,
                    WorkingDirectory = cwd ?? Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),
                };
                foreach (var a in new[] { "-p", text, "--output-format", "json", "--resume", sessionId! }) psi.ArgumentList.Add(a);
                using var p = Process.Start(psi) ?? throw new AssistantException("Claude Code did not start");
                p.StandardInput.Close();
                var outTask = p.StandardOutput.ReadToEndAsync();
                using var cts = new CancellationTokenSource(TimeSpan.FromMinutes(30));
                try { await p.WaitForExitAsync(cts.Token); } catch (OperationCanceledException) { try { p.Kill(true); } catch { } }
                var (reply, _, error) = ParseClaudeJson(await outTask);
                var said = error ?? reply ?? "";
                Add("assistant", name + ": " + (said.Length > 600 ? said[..600] + "…" : said), error: error is not null);
            }
            catch (Exception e) { log.LogWarning("Assistant reply to a session: {Message}", e.Message); Add("assistant", name + ": did not answer", error: true); }
        });
        return true;
    }

    /// <summary>The folder a Claude Code session works in, from the "cwd" of its transcript (null when unknown).</summary>
    private static string? SessionFolder(string sessionId)
    {
        try
        {
            var file = ClaudeTranscript.FindFile(sessionId);
            if (file is null) return null;
            foreach (var line in File.ReadLines(file).Take(50))
            {
                if (!line.Contains("\"cwd\"", StringComparison.Ordinal)) continue;
                using var doc = JsonDocument.Parse(line);
                if (doc.RootElement.TryGetProperty("cwd", out var cwd) && cwd.GetString() is { } dir && Directory.Exists(dir)) return dir;
            }
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException or JsonException) { }
        return null;
    }

    /// <summary>The phone reports what its own API calls cost (it calls the API itself while this computer is away).</summary>
    public decimal AddPhoneSpend(decimal usd) => _spend.Add(usd);
    public decimal SpentThisMonth() => _spend.ThisMonth();

    // ---------------------------------------------------------------- Claude Code on this computer
    /// <summary>The Claude Code CLI: on PATH, else where its installer puts it (~/.local/bin).</summary>
    internal static string? FindClaude(string? pathVar = null, string? home = null)
    {
        var exe = OperatingSystem.IsWindows() ? "claude.exe" : "claude";
        foreach (var dir in (pathVar ?? Environment.GetEnvironmentVariable("PATH") ?? "").Split(Path.PathSeparator, StringSplitOptions.RemoveEmptyEntries))
        {
            try { var p = Path.Combine(dir.Trim('"'), exe); if (File.Exists(p)) return p; } catch (ArgumentException) { }
        }
        home ??= Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        var local = Path.Combine(home, ".local", "bin", exe);
        return File.Exists(local) ? local : null;
    }

    private async Task<string> ClaudeCodeAsync(AssistantConfig c, string text)
    {
        var exe = FindClaude() ?? throw new AssistantException("Claude Code is not installed on this computer (claude was not found)");
        var psi = new ProcessStartInfo(exe)
        {
            RedirectStandardOutput = true, RedirectStandardError = true, RedirectStandardInput = true,
            UseShellExecute = false, CreateNoWindow = true, StandardOutputEncoding = Encoding.UTF8,
            WorkingDirectory = Directory.Exists(c.WorkingDirectory) ? c.WorkingDirectory! : Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),
        };
        psi.ArgumentList.Add("-p");
        psi.ArgumentList.Add(text);
        psi.ArgumentList.Add("--output-format");
        psi.ArgumentList.Add("json");
        psi.ArgumentList.Add("--append-system-prompt");
        psi.ArgumentList.Add(SystemPrompt());
        string? session;
        lock (_gate) session = _claudeSession;
        if (session is not null) { psi.ArgumentList.Add("--resume"); psi.ArgumentList.Add(session); }
        using var p = Process.Start(psi) ?? throw new AssistantException("Claude Code did not start");
        p.StandardInput.Close();
        var outTask = p.StandardOutput.ReadToEndAsync();
        var errTask = p.StandardError.ReadToEndAsync();
        using var cts = new CancellationTokenSource(TimeSpan.FromMinutes(10));
        try { await p.WaitForExitAsync(cts.Token); }
        catch (OperationCanceledException) { try { p.Kill(true); } catch { } throw new AssistantException("Claude Code took too long (10 minutes)"); }
        var (reply, sid, error) = ParseClaudeJson(await outTask);
        if (sid is not null) lock (_gate) _claudeSession = sid;
        if (error is not null || reply is null)
        {
            var err = (await errTask).Trim();
            throw new AssistantException(error ?? (err.Length > 0 ? "Claude Code: " + (err.Length > 200 ? err[..200] : err) : "Claude Code gave no answer"));
        }
        return reply;
    }

    /// <summary>`claude -p --output-format json`: {"type":"result","result":"…","session_id":"…","is_error":false}.</summary>
    internal static (string? Reply, string? SessionId, string? Error) ParseClaudeJson(string output)
    {
        var line = output.Split('\n').Select(l => l.Trim()).LastOrDefault(l => l.StartsWith('{'));
        if (line is null) return (null, null, null);
        try
        {
            using var doc = JsonDocument.Parse(line);
            var r = doc.RootElement;
            var sid = r.TryGetProperty("session_id", out var s) ? s.GetString() : null;
            var text = r.TryGetProperty("result", out var res) && res.ValueKind == JsonValueKind.String ? res.GetString() : null;
            var isError = r.TryGetProperty("is_error", out var e) && e.ValueKind == JsonValueKind.True;
            return isError ? (null, sid, "Claude Code: " + (text ?? "error")) : (text, sid, null);
        }
        catch (JsonException) { return (null, null, null); }
    }

    // ---------------------------------------------------------------- Anthropic API with the user's key
    private async Task<string> ApiAsync(AssistantConfig c, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(c.ApiKey)) throw new AssistantException("Add an Anthropic API key in Settings › General › Assistant");
        if (!_spend.Allowed(c.MonthlyLimitUsd)) throw new AssistantException($"This month's API limit (${c.MonthlyLimitUsd}) is reached");
        List<(string Role, string Text)> lines;
        lock (_gate) lines = _messages.Where(m => !m.Error).TakeLast(20).Select(m => (m.Role == "user" ? "user" : "assistant", m.Text)).ToList();
        var history = ApiHistory(lines);
        var body = JsonSerializer.Serialize(new { model = c.Model, max_tokens = 1024, system = SystemPrompt(), messages = history });
        using var req = new HttpRequestMessage(HttpMethod.Post, "https://api.anthropic.com/v1/messages")
        { Content = new StringContent(body, Encoding.UTF8, "application/json") };
        req.Headers.Add("x-api-key", c.ApiKey!.Trim());
        req.Headers.Add("anthropic-version", "2023-06-01");
        using var r = await Http.SendAsync(req, ct);
        var json = await r.Content.ReadAsStringAsync(ct);
        var (inTok, outTok) = ParseUsage(json);
        _spend.Add(AssistantSpend.Cost(c.Model, inTok, outTok));
        return ParseApi((int)r.StatusCode, json);
    }

    /// <summary>The conversation as the API wants it: starting with the user, roles alternating (same-role lines joined).</summary>
    internal static List<object> ApiHistory(IEnumerable<(string Role, string Text)> lines)
    {
        var merged = new List<(string Role, string Text)>();
        foreach (var (role, text) in lines)
        {
            if (merged.Count == 0 && role != "user") continue;
            if (merged.Count > 0 && merged[^1].Role == role) merged[^1] = (role, merged[^1].Text + "\n\n" + text);
            else merged.Add((role, text));
        }
        return merged.Select(m => (object)new { role = m.Role, content = m.Text }).ToList();
    }

    /// <summary>The input and output tokens an API answer reports (cache reads and writes count as input).</summary>
    internal static (long In, long Out) ParseUsage(string json)
    {
        try
        {
            using var doc = JsonDocument.Parse(string.IsNullOrWhiteSpace(json) ? "{}" : json);
            if (!doc.RootElement.TryGetProperty("usage", out var u) || u.ValueKind != JsonValueKind.Object) return (0, 0);
            long N(string k) => u.TryGetProperty(k, out var v) && v.TryGetInt64(out var n) ? n : 0;
            return (N("input_tokens") + N("cache_read_input_tokens") + N("cache_creation_input_tokens"), N("output_tokens"));
        }
        catch (JsonException) { return (0, 0); }
    }

    internal static string ParseApi(int status, string json)
    {
        using var doc = JsonDocument.Parse(string.IsNullOrWhiteSpace(json) ? "{}" : json);
        var root = doc.RootElement;
        if (status is < 200 or >= 300)
        {
            var msg = root.TryGetProperty("error", out var e) && e.TryGetProperty("message", out var m) ? m.GetString() : null;
            throw new AssistantException(status is 401 or 403 ? "The Anthropic API did not accept the key" : "Anthropic API: " + (msg ?? status.ToString()));
        }
        if (root.TryGetProperty("stop_reason", out var stop) && stop.GetString() == "refusal")
            throw new AssistantException("Claude declined to answer that");
        var sb = new StringBuilder();
        if (root.TryGetProperty("content", out var content) && content.ValueKind == JsonValueKind.Array)
            foreach (var block in content.EnumerateArray())
                if (block.TryGetProperty("type", out var t) && t.GetString() == "text" && block.TryGetProperty("text", out var tx)) sb.Append(tx.GetString());
        return sb.Length > 0 ? sb.ToString() : throw new AssistantException("The Anthropic API gave no text");
    }
}

/// <summary>A failure whose message is shown on the phone as the assistant's answer.</summary>
public sealed class AssistantException(string message) : Exception(message);
