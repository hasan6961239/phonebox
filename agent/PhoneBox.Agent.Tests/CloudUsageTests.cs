using PhoneBox.Agent;
using Xunit;

namespace PhoneBox.Agent.Tests;

/// <summary>The Cloud usage widget's readings: Cloudflare's GraphQL answer and Netlify's team and builds status.</summary>
public class CloudUsageTests
{
    [Fact]
    public void CloudflareSumsTheRequestsOfEveryScript()
    {
        var (n, err) = CloudUsage.CloudflareRequests("""
            {"data":{"viewer":{"accounts":[{"workersInvocationsAdaptive":[{"sum":{"requests":1200}},{"sum":{"requests":34}}]}]}},"errors":null}
            """);
        Assert.Null(err);
        Assert.Equal(1234, n);
    }

    [Fact]
    public void CloudflareWithoutRowsIsZero() =>
        Assert.Equal((0d, (string?)null), CloudUsage.CloudflareRequests("""{"data":{"viewer":{"accounts":[{"workersInvocationsAdaptive":[]}]}}}"""));

    [Fact]
    public void CloudflareErrorIsShown()
    {
        var (_, err) = CloudUsage.CloudflareRequests("""{"data":null,"errors":[{"message":"not authorized for that account"}]}""");
        Assert.Equal("Cloudflare: not authorized for that account", err);
    }

    [Fact]
    public void TheDailyCountStartsOverAtUtcMidnight() =>
        Assert.Equal(new DateTimeOffset(2026, 12, 16, 0, 0, 0, TimeSpan.Zero).ToUnixTimeMilliseconds(),
            CloudUsage.NextUtcMidnight(new DateTimeOffset(2026, 12, 15, 23, 59, 0, TimeSpan.FromHours(2))));

    private const string Accounts = """
        [{"id":"a1","name":"Hasan","slug":"hasan","capabilities":{"sites":{"included":500,"used":7}}},
         {"id":"a2","name":"Work","slug":"work-team","capabilities":{"sites":{"included":0,"used":0}}}]
        """;

    [Theory]
    [InlineData(null, "a1")]
    [InlineData("work-team", "a2")]
    [InlineData("WORK", "a2")]
    [InlineData("a1", "a1")]
    public void NetlifyPicksTheTeam(string? wanted, string id) => Assert.Equal(id, CloudUsage.NetlifyAccount(Accounts, wanted)?.Id);

    [Fact]
    public void NetlifyUnknownTeamIsNone() => Assert.Null(CloudUsage.NetlifyAccount(Accounts, "nobody"));

    [Fact]
    public void NetlifyBuildMinutesAndSites()
    {
        var meters = CloudUsage.NetlifyMeters(Accounts, "a1", """
            [{"active":0,"minutes":{"current":123,"included_minutes":"300","included_minutes_with_packs":"300","period_end_date":"2027-01-01T00:00:00Z"}}]
            """);
        Assert.Equal(2, meters.Count);
        Assert.Equal(new CloudMeter("build-minutes", 123, 300, new DateTimeOffset(2027, 1, 1, 0, 0, 0, TimeSpan.Zero).ToUnixTimeMilliseconds()), meters[0]);
        Assert.Equal(new CloudMeter("sites", 7, 500, null), meters[1]);
    }

    [Fact]
    public void NetlifyWithoutABuildsStatusStillShowsTheSites() =>
        Assert.Equal(["sites"], CloudUsage.NetlifyMeters(Accounts, "a1", null).Select(m => m.Kind));
}
