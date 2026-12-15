using PhoneBox.Agent;
using Xunit;

namespace PhoneBox.Agent.Tests;

/// <summary>The "the memory is nearly full" rule: memory in use as a share of the total, 90 % unless set.</summary>
public class RamRuleTests
{
    private static PcSnapshot Snap(double used, double total) => new(1, null, "cpu", used, total, null, 0, 0, [], 0);

    [Theory]
    [InlineData(14.6, 16, null, true)]   // 91 % against the 90 % default
    [InlineData(12.0, 16, null, false)]  // 75 %
    [InlineData(12.0, 16, 75.0, true)]   // at the limit counts
    [InlineData(11.9, 16, 75.0, false)]
    public void HoldsAtOrAboveTheLimit(double used, double total, double? limit, bool holds) =>
        Assert.Equal(holds, RuleEngine.RamAbove(Snap(used, total), limit).Holds);

    [Fact]
    public void NamesTheShareAndTheAmountInUse() =>
        Assert.Equal("RAM 93% (14.9 / 16 GB)", RuleEngine.RamAbove(Snap(14.9, 16), 90).Detail);

    [Fact]
    public void NoReadingNoTrigger()
    {
        Assert.False(RuleEngine.RamAbove(null, 50).Holds);
        Assert.False(RuleEngine.RamAbove(Snap(0, 0), 0).Holds);
    }
}
