using PhoneBox.Agent;
using Xunit;

namespace PhoneBox.Agent.Tests;

/// <summary>The phone assistant's parsing: alarms in a reply, Claude Code's JSON, the API's answer and history.</summary>
public class AssistantTests
{
    [Fact]
    public void AnAlarmLineIsTakenOutOfTheReply()
    {
        var (text, alarm) = Assistant.TakeAlarm("تمام، حطيتلك منبه الساعة 5.\n[[ALARM 17:00 قوم للصلاة]]");
        Assert.Equal("تمام، حطيتلك منبه الساعة 5.", text);
        Assert.Equal(new AssistantAlarm(17, 0, "قوم للصلاة"), alarm);
    }

    [Theory]
    [InlineData("no alarm here")]
    [InlineData("[[ALARM 25:00 bad]]")]
    public void NoValidAlarmIsNone(string reply) => Assert.Null(Assistant.TakeAlarm(reply).Alarm);

    [Fact]
    public void ClaudeCodeJsonGivesTheReplyAndTheSession()
    {
        var (reply, sid, err) = Assistant.ParseClaudeJson("""
            {"type":"result","subtype":"success","is_error":false,"result":"The build passed.","session_id":"abc-123"}
            """);
        Assert.Equal(("The build passed.", "abc-123", (string?)null), (reply, sid, err));
    }

    [Fact]
    public void ClaudeCodeErrorIsShown() =>
        Assert.Equal("Claude Code: usage limit reached", Assistant.ParseClaudeJson("""{"is_error":true,"result":"usage limit reached","session_id":"s"}""").Error);

    [Fact]
    public void NoJsonIsNoReply() => Assert.Equal((null, null, null), Assistant.ParseClaudeJson("command not found"));

    [Fact]
    public void ApiTextBlocksAreJoined() =>
        Assert.Equal("Hello there", Assistant.ParseApi(200, """{"content":[{"type":"text","text":"Hello "},{"type":"tool_use"},{"type":"text","text":"there"}]}"""));

    [Fact]
    public void ApiRefusedKey() =>
        Assert.Equal("The Anthropic API did not accept the key",
            Assert.Throws<AssistantException>(() => Assistant.ParseApi(401, """{"error":{"message":"invalid x-api-key"}}""")).Message);

    [Fact]
    public void ApiHistoryStartsWithTheUserAndAlternates()
    {
        var h = Assistant.ApiHistory([("assistant", "hi"), ("user", "a"), ("user", "b"), ("assistant", "c")]);
        Assert.Equal(2, h.Count);
        Assert.Contains("a\n\nb", System.Text.Json.JsonSerializer.Serialize(h[0]).Replace("\\n", "\n"));
    }

    [Fact]
    public void ClaudeIsFoundInTheLocalBinFolder()
    {
        var home = Path.Combine(Path.GetTempPath(), "pb-home-" + Guid.NewGuid().ToString("N"));
        var bin = Path.Combine(home, ".local", "bin");
        Directory.CreateDirectory(bin);
        var exe = Path.Combine(bin, OperatingSystem.IsWindows() ? "claude.exe" : "claude");
        File.WriteAllText(exe, "");
        try { Assert.Equal(exe, Assistant.FindClaude(pathVar: "", home: home)); }
        finally { Directory.Delete(home, true); }
    }
}
