namespace PhoneBox.Agent;

/// <summary>The theme pack palettes (theme-pack.css and PALETTES in main.js): Settings › Display › Theme accepts these
/// names as well as the built-in themes. Keep the three lists in step.</summary>
public static class ThemePack
{
    public static readonly IReadOnlySet<string> Names = new HashSet<string>(StringComparer.Ordinal)
    {
        "paper", "swiss", "night", "oasis", "blueprint", "nord", "dracula", "catppuccin", "latte", "tokyonight", "gruvbox", "rosepine", "solarized", "everforest", "kanagawa", "onedark", "studio", "clinical", "clinicaldark", "glass"
    };

    public static bool Contains(string name) => Names.Contains(name);
}
