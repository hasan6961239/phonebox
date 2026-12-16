using System.Text.Json;
using PhoneBox.Agent;
using Xunit;

namespace PhoneBox.Agent.Tests;

// The readings behind the fork's new widgets (V2Data.cs): the parsers and the file work, without the network.
public class V2DataTests
{
    private static JsonElement J(object o) => JsonSerializer.SerializeToElement(o);

    [Fact]
    public void GitStatusCountsChangesAndCommitsNotPushed()
    {
        var status = "# branch.oid abc\n# branch.head main\n# branch.upstream origin/main\n# branch.ab +2 -1\n1 .M N... 100644 100644 100644 a b src/x.cs\n? new.txt\n";
        var r = J(V2Data.ParseGitStatus("shop", status));
        Assert.Equal("main", r.GetProperty("branch").GetString());
        Assert.Equal(2, r.GetProperty("changed").GetInt32());
        Assert.Equal(2, r.GetProperty("ahead").GetInt32());
        Assert.Equal(1, r.GetProperty("behind").GetInt32());
    }

    [Fact]
    public void ArpTablesOfWindowsAndLinuxGiveTheDevicesWithoutBroadcast()
    {
        var windows = "Interface: 192.168.1.10 --- 0x5\n  192.168.1.1           aa-bb-cc-dd-ee-01     dynamic\n  192.168.1.255         ff-ff-ff-ff-ff-ff     static\n  224.0.0.22            01-00-5e-00-00-16     static\n";
        Assert.Equal([("192.168.1.1", "aa:bb:cc:dd:ee:01")], V2Data.ParseArp(windows));
        var linux = "192.168.1.7 dev wlan0 lladdr 11:22:33:44:55:66 REACHABLE\n192.168.1.9 dev wlan0 FAILED\n";
        Assert.Equal([("192.168.1.7", "11:22:33:44:55:66")], V2Data.ParseArp(linux));
    }

    [Theory]
    [InlineData("-home-user-my-app", "my-app")]
    [InlineData("C--Users-hasan-code-shop", "code-shop")]
    [InlineData("plain", "plain")]
    public void ProjectNamesComeFromClaudeCodesFolderNames(string folder, string name) => Assert.Equal(name, V2Data.ProjectName(folder));

    [Fact]
    public void ClaudeCostCountsEachMessageOnceAtApiPrices()
    {
        var dir = Directory.CreateTempSubdirectory("pb-cost").FullName;
        try
        {
            var proj = Directory.CreateDirectory(Path.Combine(dir, "-home-user-shop")).FullName;
            var now = DateTimeOffset.Now;
            string Line(string id, DateTimeOffset at) => JsonSerializer.Serialize(new
            {
                type = "assistant", requestId = "r" + id, timestamp = at.ToString("o"),
                message = new { id, model = "claude-sonnet-5-5", usage = new { input_tokens = 1_000_000, output_tokens = 100_000, cache_read_input_tokens = 0, cache_creation_input_tokens = 0 } },
            });
            // the same message twice (Claude Code writes a message once per content block) and one from 3 days ago
            File.WriteAllLines(Path.Combine(proj, "s.jsonl"), [Line("a", now), Line("a", now), Line("b", now.AddDays(-3)), "{\"type\":\"user\"}"]);
            var r = J(V2Data.ClaudeCost(dir, now));
            var (pin, pout) = AssistantSpend.Price("claude-sonnet-5-5");
            var one = pin + pout / 10;
            Assert.Equal(Math.Round(one, 2), r.GetProperty("today").GetDecimal());
            Assert.Equal(Math.Round(2 * one, 2), r.GetProperty("week").GetDecimal());
            Assert.Equal("shop", r.GetProperty("top").GetString());
        }
        finally { Directory.Delete(dir, true); }
    }

    [Fact]
    public void TheLatestTodoWriteGivesClaudesSteps()
    {
        var file = Path.GetTempFileName();
        try
        {
            string Todo(params (string, string)[] todos) => JsonSerializer.Serialize(new
            {
                message = new { content = new object[] { new { type = "tool_use", name = "TodoWrite", input = new { todos = todos.Select(t => new { content = t.Item1, status = t.Item2 }) } } } },
            });
            File.WriteAllLines(file, [Todo(("old", "pending")), Todo(("Read", "completed"), ("Fix", "in_progress"))]);
            var todos = J(V2Data.LatestTodos(file));
            Assert.Equal(2, todos.GetArrayLength());
            Assert.Equal("Fix", todos[1].GetProperty("text").GetString());
            Assert.Equal("in_progress", todos[1].GetProperty("status").GetString());
        }
        finally { File.Delete(file); }
    }

    [Fact]
    public void NotesAreAddedAndReadNewestFirst()
    {
        var file = Path.GetTempFileName();
        try
        {
            Assert.True(V2Data.AddNote(file, "first"));
            Assert.True(V2Data.AddNote(file, "second\nline"));
            Assert.False(V2Data.AddNote(file, "  "));
            var notes = J(V2Data.LastNotes(file, 5));
            Assert.Equal(2, notes.GetArrayLength());
            Assert.Equal("second line", notes[0].GetProperty("text").GetString());
        }
        finally { File.Delete(file); }
    }

    [Fact]
    public void CleanupLeavesFilesFromTheLastDay()
    {
        var dir = Directory.CreateTempSubdirectory("pb-temp").FullName;
        try
        {
            var old = Path.Combine(dir, "old.tmp");
            var fresh = Path.Combine(dir, "fresh.tmp");
            File.WriteAllBytes(old, new byte[100]);
            File.WriteAllBytes(fresh, new byte[50]);
            File.SetLastWriteTimeUtc(old, DateTime.UtcNow.AddDays(-3));
            Assert.Equal(150, V2Data.TempSize(dir));
            Assert.Equal(100, V2Data.CleanTemp(dir));
            Assert.False(File.Exists(old));
            Assert.True(File.Exists(fresh));
        }
        finally { Directory.Delete(dir, true); }
    }

    [Fact]
    public void EveryReadingHasAKnownFeatureSwitch()
    {
        foreach (var (kind, feature) in V2Data.Features)
            Assert.True(FeatureSwitches.Defaults.ContainsKey(feature), $"{kind}: {feature}");
    }
}

// Daily settings backup (plan v2): one copy a day, the ones older than 14 days deleted.
public class DailyBackupTests
{
    [Fact]
    public void OneCopyADayAndTwoWeeksKept()
    {
        var dir = Directory.CreateTempSubdirectory("pb-backup").FullName;
        try
        {
            var src = Path.Combine(dir, "config.json");
            File.WriteAllText(src, "{}");
            var folder = Path.Combine(dir, "backups");
            var day = new DateTime(2026, 12, 1);
            Assert.NotNull(DailyBackup.Run(src, folder, day));
            Assert.Null(DailyBackup.Run(src, folder, day.AddHours(5))); // the same day: no second copy
            for (var i = 1; i <= 20; i++) DailyBackup.Run(src, folder, day.AddDays(i));
            var names = Directory.GetFiles(folder).Select(Path.GetFileName).Order().ToList();
            Assert.Equal(DailyBackup.KeepDays, names.Count);
            Assert.Equal("config-2026-12-21.json", names[^1]);
            Assert.Equal("config-2026-12-08.json", names[0]);
        }
        finally { Directory.Delete(dir, true); }
    }
}

// Plan v2 additions on the agent: the new session proposal, the ntfy address and the new display settings.
public class V2AgentAdditionsTests
{
    private static readonly Dictionary<string, string> Projects = new(StringComparer.OrdinalIgnoreCase)
    { ["shop-site"] = "/p/shop-site", ["phonebox"] = "/p/phonebox" };

    [Fact]
    public void ASpokenProjectNameFindsItsFolder()
    {
        Assert.Equal("shop-site", Assistant.MatchProject("Shop Site", Projects));
        Assert.Equal("phonebox", Assistant.MatchProject("PHONEBOX", Projects));
        Assert.Null(Assistant.MatchProject("garden", Projects));
    }

    [Fact]
    public void ANewSessionLineIsTakenOutAndKeptForConfirmation()
    {
        var (text, start) = Assistant.TakeStart("OK, waiting for you. [[NEWSESSION shop | fix the cart total]]", Projects);
        Assert.Equal("OK, waiting for you.", text);
        Assert.Equal("shop-site", start!.Project);
        Assert.Equal("fix the cart total", start.Text);
        Assert.Null(Assistant.TakeStart("[[NEWSESSION nowhere | x]]", Projects).Start);
    }

    [Theory]
    [InlineData("https://ntfy.sh/my-secret-topic", "https://ntfy.sh/my-secret-topic")]
    [InlineData("https://ntfy.example.org/topic?x=1", "https://ntfy.example.org/topic")]
    [InlineData("http://ntfy.sh/topic", null)]
    [InlineData("https://ntfy.sh/", null)]
    [InlineData("https://ntfy.sh/a/b", null)]
    [InlineData("", null)]
    public void OnlyAnHttpsTopicAddressIsUsed(string url, string? expected) => Assert.Equal(expected, AwayNotifier.NtfyUrl(url));
}
