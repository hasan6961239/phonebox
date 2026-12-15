using System.Text.Json;
using PhoneBox.Agent;
using Xunit;

namespace PhoneBox.Agent.Tests;

// The fork's feature switches (docs/plan-v2): unknown ids are dropped, a missing id follows its default, and the phone
// gets every switch with its effective value.
public class FeatureSwitchesTests
{
    [Fact]
    public void UnknownIdsAreDroppedAndKnownOnesKept()
    {
        var clean = FeatureSwitches.Normalize(new Dictionary<string, bool> { ["bedside"] = false, ["nope"] = true });
        Assert.Equal(new Dictionary<string, bool> { ["bedside"] = false }, clean);
        Assert.Empty(FeatureSwitches.Normalize(null));
    }

    [Fact]
    public void AMissingSwitchFollowsItsDefault()
    {
        var saved = new Dictionary<string, bool> { ["wakeWord"] = true };
        Assert.True(FeatureSwitches.IsOn(saved, "wakeWord"));
        Assert.Equal(FeatureSwitches.Defaults["bedside"], FeatureSwitches.IsOn(saved, "bedside"));
        Assert.False(FeatureSwitches.IsOn(saved, "no-such-feature"));
    }

    [Fact]
    public void ThePhoneGetsEverySwitch()
    {
        var all = FeatureSwitches.Resolve(new Dictionary<string, bool> { ["lookV2"] = false });
        Assert.Equal(FeatureSwitches.Defaults.Count, all.Count);
        Assert.False(all["lookV2"]);
    }

    [Fact]
    public void TheSettingsFileRoundTripsAndIsCleaned()
    {
        var c = JsonSerializer.Deserialize<AgentConfig>("{\"features\":{\"sea\":true,\"old\":false}}", ConfigStore.ReadOpts)!;
        ConfigStore.Normalize(c);
        Assert.True(c.Feature("sea"));
        Assert.False(c.Features.ContainsKey("old"));
    }
}
