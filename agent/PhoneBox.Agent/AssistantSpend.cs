using System.Text.Json;

namespace PhoneBox.Agent;

/// <summary>
/// The assistant's API spending this month (hasan6961239 fork, plan v2): what the Anthropic API answers cost, worked out
/// from the tokens each answer reports, from this computer and from the phone (which reports its own calls when it is
/// back). The assistant refuses API calls once <see cref="AssistantConfig.MonthlyLimitUsd"/> is reached, until the next
/// month. Kept in assistant-spend.json next to the settings: the month and the total, nothing about the questions.
/// </summary>
public sealed class AssistantSpend(string? path = null)
{
    private readonly string _path = path ?? Path.Combine(AppPaths.ConfigDir, "assistant-spend.json");
    private readonly object _gate = new();
    private string? _month;
    private decimal _usd;
    private bool _loaded;

    /// <summary>Dollars per million input and output tokens (Anthropic first-party prices, November 2026).</summary>
    internal static (decimal In, decimal Out) Price(string? model) => (model ?? "") switch
    {
        var m when m.StartsWith("claude-haiku-5", StringComparison.Ordinal) => (0.10m, 0.50m),
        var m when m.StartsWith("claude-haiku", StringComparison.Ordinal) => (1m, 5m),
        var m when m.StartsWith("claude-sonnet-5", StringComparison.Ordinal) => (2m, 10m),
        var m when m.StartsWith("claude-sonnet", StringComparison.Ordinal) => (3m, 15m),
        var m when m.StartsWith("claude-opus-5-5", StringComparison.Ordinal) => (4m, 20m),
        var m when m.StartsWith("claude-opus", StringComparison.Ordinal) => (5m, 25m),
        var m when m.StartsWith("claude-fable-5-2", StringComparison.Ordinal) => (8m, 40m),
        var m when m.StartsWith("claude-fable", StringComparison.Ordinal) => (10m, 50m),
        _ => (5m, 25m), // an unknown model counts at the higher Opus price, so the limit errs on the safe side
    };

    /// <summary>What one answer cost, from the input and output tokens it reports.</summary>
    internal static decimal Cost(string? model, long inputTokens, long outputTokens)
    {
        var (pin, pout) = Price(model);
        return (Math.Max(0, inputTokens) * pin + Math.Max(0, outputTokens) * pout) / 1_000_000m;
    }

    internal static string MonthOf(DateTimeOffset now) => now.ToLocalTime().ToString("yyyy-MM", System.Globalization.CultureInfo.InvariantCulture);

    private void Load(DateTimeOffset now)
    {
        if (!_loaded)
        {
            _loaded = true;
            try
            {
                using var doc = JsonDocument.Parse(File.ReadAllText(_path));
                _month = doc.RootElement.GetProperty("month").GetString();
                _usd = doc.RootElement.GetProperty("usd").GetDecimal();
            }
            catch (Exception e) when (e is IOException or JsonException or KeyNotFoundException or InvalidOperationException or UnauthorizedAccessException or FormatException) { }
        }
        if (_month != MonthOf(now)) { _month = MonthOf(now); _usd = 0; }
    }

    /// <summary>This month's total in dollars.</summary>
    public decimal ThisMonth(DateTimeOffset? now = null)
    {
        lock (_gate) { Load(now ?? DateTimeOffset.Now); return _usd; }
    }

    /// <summary>Adds what an answer cost (or what the phone reports for its own calls) and saves the total.</summary>
    public decimal Add(decimal usd, DateTimeOffset? now = null)
    {
        if (usd <= 0 || usd > 100) return ThisMonth(now); // a report above $100 for one call is not believed
        lock (_gate)
        {
            Load(now ?? DateTimeOffset.Now);
            _usd += usd;
            try { AppPaths.WriteAllTextPrivate(_path, JsonSerializer.Serialize(new { month = _month, usd = _usd })); }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
            return _usd;
        }
    }

    /// <summary>Whether another API call may go out under the monthly limit.</summary>
    public bool Allowed(decimal limitUsd, DateTimeOffset? now = null) => ThisMonth(now) < limitUsd;
}
