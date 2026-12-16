namespace PhoneBox.Agent;

/// <summary>
/// Daily settings backup (plan v2, Feature switches › Daily settings backup): once a day a copy of config.json goes to
/// the backups folder next to the log (backups/config-yyyy-MM-dd.json), and copies older than 14 days are deleted. The
/// copy holds what config.json holds, saved tokens included, and stays on this computer like the file itself.
/// </summary>
public sealed class DailyBackup(ConfigStore config, ILogger<DailyBackup> log) : BackgroundService
{
    internal const int KeepDays = 14;
    public static string Folder => Path.Combine(AppPaths.LocalDir, "backups");

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        try { await Task.Delay(TimeSpan.FromMinutes(2), ct); } catch (OperationCanceledException) { return; }
        while (!ct.IsCancellationRequested)
        {
            try { if (config.Get().Feature("dailyBackup")) Run(AppPaths.ConfigPath, Folder, DateTime.Now); }
            catch (Exception e) { log.LogWarning("Daily backup: {Message}", e.Message); }
            try { await Task.Delay(TimeSpan.FromHours(1), ct); } catch (OperationCanceledException) { break; }
        }
    }

    /// <summary>Copies the file for today if there is no copy yet, and deletes the copies older than 14 days. Returns the copy made, or null.</summary>
    internal static string? Run(string source, string folder, DateTime now)
    {
        if (!File.Exists(source)) return null;
        Directory.CreateDirectory(folder);
        string? made = null;
        var today = Path.Combine(folder, $"config-{now:yyyy-MM-dd}.json");
        if (!File.Exists(today)) { File.Copy(source, today); made = today; }
        foreach (var f in Directory.GetFiles(folder, "config-*.json"))
        {
            var stamp = Path.GetFileNameWithoutExtension(f)["config-".Length..];
            if (DateTime.TryParseExact(stamp, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None, out var d)
                && (now.Date - d).TotalDays >= KeepDays)
                try { File.Delete(f); } catch { }
        }
        return made;
    }
}
