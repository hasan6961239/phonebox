using System.Diagnostics;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace PhoneBox.Agent;

/// <summary>One line of the assistant conversation shown on the phone.</summary>
public sealed record AssistantMessage(long Id, string Role, string Text, long At, AssistantAlarm? Alarm = null, bool Error = false);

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
public sealed class Assistant(ConfigStore config, ILogger<Assistant> log)
{
    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromMinutes(3) };
    private readonly object _gate = new();
    private readonly List<AssistantMessage> _messages = [];
    private long _nextId = 1;
    private string? _claudeSession;
    private int _busy;

    internal const string AlarmInstruction =
        "You are the voice and chat assistant on the user's desk panel. Answer briefly and in the user's language " +
        "(often Libyan Arabic). When the user asks for an alarm or a reminder at a time, add one line at the very end: " +
        "[[ALARM HH:MM short label]] with a 24-hour time, and say in words that you set it.";

    private static readonly Regex AlarmLine = new(@"\[\[ALARM\s+(\d{1,2}):(\d{2})\s*([^\]]*)\]\]", RegexOptions.CultureInvariant);

    public object State()
    {
        var c = config.Get().Assistant;
        lock (_gate)
            return new
            {
                backend = c.Backend,
                apiKeySet = !string.IsNullOrWhiteSpace(c.ApiKey),
                busy = _busy > 0,
                messages = _messages.ToList(),
            };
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
                var reply = c.Backend == "api" ? await ApiAsync(c, CancellationToken.None) : await ClaudeCodeAsync(c, text);
                var (clean, alarm) = TakeAlarm(reply);
                Add("assistant", clean, alarm);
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

    private void Add(string role, string text, AssistantAlarm? alarm = null, bool error = false)
    {
        lock (_gate)
        {
            _messages.Add(new AssistantMessage(_nextId++, role, text, DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(), alarm, error));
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
        psi.ArgumentList.Add(AlarmInstruction);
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
        List<(string Role, string Text)> lines;
        lock (_gate) lines = _messages.Where(m => !m.Error).TakeLast(20).Select(m => (m.Role == "user" ? "user" : "assistant", m.Text)).ToList();
        var history = ApiHistory(lines);
        var body = JsonSerializer.Serialize(new { model = c.Model, max_tokens = 1024, system = AlarmInstruction, messages = history });
        using var req = new HttpRequestMessage(HttpMethod.Post, "https://api.anthropic.com/v1/messages")
        { Content = new StringContent(body, Encoding.UTF8, "application/json") };
        req.Headers.Add("x-api-key", c.ApiKey!.Trim());
        req.Headers.Add("anthropic-version", "2023-06-01");
        using var r = await Http.SendAsync(req, ct);
        var json = await r.Content.ReadAsStringAsync(ct);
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

    internal static string ParseApi(int status, string json)
    {
        using var doc = JsonDocument.Parse(string.IsNullOrWhiteSpace(json) ? "{}" : json);
        var root = doc.RootElement;
        if (status is < 200 or >= 300)
        {
            var msg = root.TryGetProperty("error", out var e) && e.TryGetProperty("message", out var m) ? m.GetString() : null;
            throw new AssistantException(status is 401 or 403 ? "The Anthropic API did not accept the key" : "Anthropic API: " + (msg ?? status.ToString()));
        }
        var sb = new StringBuilder();
        if (root.TryGetProperty("content", out var content) && content.ValueKind == JsonValueKind.Array)
            foreach (var block in content.EnumerateArray())
                if (block.TryGetProperty("type", out var t) && t.GetString() == "text" && block.TryGetProperty("text", out var tx)) sb.Append(tx.GetString());
        return sb.Length > 0 ? sb.ToString() : throw new AssistantException("The Anthropic API gave no text");
    }
}

/// <summary>A failure whose message is shown on the phone as the assistant's answer.</summary>
public sealed class AssistantException(string message) : Exception(message);
