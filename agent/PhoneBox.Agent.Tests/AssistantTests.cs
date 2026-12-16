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

/// <summary>Plan v2: timers, replies to sessions, the monthly spending and the API's token counts.</summary>
public class AssistantV2Tests
{
    [Fact]
    public void ATimerLineIsTakenOutOfTheReply()
    {
        var (text, timer) = Assistant.TakeTimer("تمام، نفكّرك بعد ساعة.\n[[TIMER 60 كلّم أحمد]]");
        Assert.Equal("تمام، نفكّرك بعد ساعة.", text);
        Assert.Equal(new AssistantTimer(60, "كلّم أحمد"), timer);
        Assert.Null(Assistant.TakeTimer("[[TIMER 0 never]]").Timer);
    }

    [Fact]
    public void AReplyNeedsASessionThisComputerHas()
    {
        var known = new Dictionary<string, string> { ["abc-123"] = "المتوسط" };
        var (text, reply) = Assistant.TakeReply("يستنى تأكيدك.\n[[REPLY abc-123 كمّل بس ما تبعتش الإيميل]]", known);
        Assert.Equal("يستنى تأكيدك.", text);
        Assert.Equal(new AssistantReply("abc-123", "المتوسط", "كمّل بس ما تبعتش الإيميل"), reply);
        Assert.Null(Assistant.TakeReply("[[REPLY other hi]]", known).Reply);
    }

    [Fact]
    public void TheMonthlySpendStopsAtTheLimitAndStartsAgainNextMonth()
    {
        var path = Path.Combine(Path.GetTempPath(), "pb-spend-" + Guid.NewGuid() + ".json");
        try
        {
            var dec = new DateTimeOffset(2026, 12, 20, 12, 0, 0, TimeSpan.Zero);
            var spend = new AssistantSpend(path);
            spend.Add(30m, dec);
            Assert.True(spend.Allowed(50m, dec));
            spend.Add(25m, dec);
            Assert.False(spend.Allowed(50m, dec));
            Assert.Equal(55m, new AssistantSpend(path).ThisMonth(dec)); // kept across restarts
            Assert.True(new AssistantSpend(path).Allowed(50m, dec.AddMonths(1)));
            Assert.Equal(55m, spend.Add(500m, dec)); // one report above $100 is not believed
        }
        finally { File.Delete(path); }
    }

    [Fact]
    public void TheCostFollowsTheModelsPrices()
    {
        Assert.Equal(0.012m, AssistantSpend.Cost("claude-sonnet-5-5", 1000, 1000));
        Assert.Equal(0.0006m, AssistantSpend.Cost("claude-haiku-5-5", 1000, 1000));
        Assert.Equal((1500L, 20L), Assistant.ParseUsage("{\"usage\":{\"input_tokens\":1000,\"cache_read_input_tokens\":500,\"output_tokens\":20}}"));
    }

    [Fact]
    public void ARefusalIsShownAsSuch() =>
        Assert.Throws<AssistantException>(() => Assistant.ParseApi(200, "{\"stop_reason\":\"refusal\",\"content\":[]}"));
}
