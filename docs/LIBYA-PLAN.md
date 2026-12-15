# hasan6961239 fork: requested features and status

Every feature Hasan asked for in this fork, in one place, so none is forgotten between sessions. Each new feature
gets its own on/off switch in the settings. Target phone: Samsung Galaxy Grand Prime Pro, Android 7, landscape.
Laptop: HP Victus 15, Windows 11. Builds run on GitHub Actions in this fork (branch `libya/theme-pack`).

## Done (built and tested)
- [x] 16 extra panel themes (Paper, Swiss, Night, Oasis, Blueprint, Nord, Dracula, Catppuccin, Latte, Tokyo Night,
      Gruvbox, Rosé Pine, Solarized, Everforest, Kanagawa, One Dark): Settings › Display › Theme.
- [x] The same palettes for the settings page itself (header theme selector).
- [x] Four themes from the design systems Hasan sent: Teal studio, Calm (light), Calm (dark), Night glass (frosted
      cards where the WebView can blur, a tinted card where it cannot). Phone panel and settings page.
- [x] Permission prompts in two languages (Arabic + English), switch in Settings › Display.
- [x] Rule "the memory is nearly full" (RAM above %), with a ready-made notification example.
- [x] Updates come from this fork's releases, never upstream's.
- [x] Plan v2, stage 1 (part 1): Arabic letters in IBM Plex Sans Arabic on the phone and the settings page (switch in
      Settings › Display, on by default), and the worst Arabic widget names corrected ("AI sessions" was
      "Official Development Assistance courses").

## Already in PhoneBox (needs only setting up on Hasan's machine)
- [ ] CPU temperature alert (rule; needs LibreHardwareMonitor running as administrator).
- [ ] Claude usage alert at 80 % and 95 % (rule "an AI quota is above", added twice).
- [ ] Close an app from the phone (Processes widget).
- [ ] Shut down / restart / sleep / lock, app and project shortcuts (Shortcuts, Control Deck).
- [ ] Wake-on-LAN (Wake the PC button; Ethernet cable and BIOS setting needed).
- [ ] Laptop screen on the phone (Camera widget, "this computer's screen", needs ffmpeg).
- [ ] Clipboard (Clipboard widget PC → phone; Dictation widget text field phone → PC).
- [ ] Session-finished card with Claude's reply text (Claude Code reply-from-phone + show conversation).

## To build
- [ ] Fan speed on the panel, if LibreHardwareMonitor exposes the Victus fans (test first). Fan control: not possible.
- [x] Cloud usage widget: Cloudflare Workers requests today (of 100,000/day) and Netlify build minutes and sites, with
      percent and used / limit. Tokens in Settings › General › Cloud usage. Netlify has no credits API, so no credits.
- [ ] Full-screen permission card over any page, big Allow / Deny, Arabic + English (extend the current card).
- [ ] Assistant on the phone:
  - [x] Chat mode like Claude Code, with a microphone button (Assistant widget).
  - [ ] Voice call mode always on, answering only after the wake word "يا كلود" (local wake-word detection, no tokens
        before it), pausing by itself while the microphone is used by a call; replies by voice and as text.
  - [x] Two back ends with a switch on the widget (put it on the home page) and in the settings: Claude Code on the
        laptop (Hasan's Pro plan) or an Anthropic API key (pay per use, kept on the laptop only).
  - [x] Alarms set by voice ("set an alarm at 5"): the reply carries the time and the phone puts it in its Clock app.
  - [x] Answers read aloud (and shown as text); "<session> finished" said aloud when a Claude Code session ends.
- [x] More themes up to ~20 for phone and settings page (20 new + 9 built-in = 29).
- [ ] A new look for the settings page layout and tabs (beyond colours).
- [ ] A design in the spirit of the dashboard / SaaS templates Hasan likes (codeandchill.store/templates): an original
      design inspired by their style (spacing, cards, colours), never their paid code or artwork. Mockups on his current
      screens first, then the panel and the settings page.

Hasan wants an email when a stage is finished or when something is needed from him.

Plan v2 (full redesign, bedside mode, voice assistant), with mockups, waiting for Hasan's approval: [docs/plan-v2/](plan-v2/README.md).
