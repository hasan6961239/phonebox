namespace PhoneBox.Agent;

/// <summary>The fork's feature switches (docs/plan-v2, Settings › Feature switches): one on/off per feature, saved by id
/// in <see cref="AgentConfig.Features"/>. The list and the defaults are generated (FeatureSwitches.g.cs, from
/// tools/v2/features.py) so the agent, the panel and the settings page agree.</summary>
public static partial class FeatureSwitches
{
    /// <summary>The saved switches with unknown ids dropped. A missing id is not filled in: it keeps following its default,
    /// so a default that changes in a later version reaches people who never touched the switch.</summary>
    public static Dictionary<string, bool> Normalize(Dictionary<string, bool>? saved)
    {
        var clean = new Dictionary<string, bool>(StringComparer.Ordinal);
        if (saved is null) return clean;
        foreach (var (id, on) in saved)
            if (id is not null && Defaults.ContainsKey(id)) clean[id] = on;
        return clean;
    }

    /// <summary>Whether a feature is on: its saved switch, else its default. An unknown id is off.</summary>
    public static bool IsOn(IReadOnlyDictionary<string, bool>? saved, string id) =>
        saved is not null && saved.TryGetValue(id, out var on) ? on : Defaults.TryGetValue(id, out var def) && def;

    /// <summary>Every switch with its effective value, for the phone (nothing in it is a secret).</summary>
    public static Dictionary<string, bool> Resolve(IReadOnlyDictionary<string, bool>? saved) =>
        Defaults.Keys.ToDictionary(id => id, id => IsOn(saved, id), StringComparer.Ordinal);
}
