# Design systems Hasan sent (summary, for the fork's redesign)

Original takes only: never copy the names, logos or paid code of the products these came from. Android 7 WebView:
give fallbacks for backdrop-filter and View Transitions, and honour prefers-reduced-motion.

## Teal studio
Teal-grey shell (#4F6C76) around a big white panel (radius 28, scrolls inside). Hero card with a teal→sand gradient
(#3F8597 → #6E9EA8 → #C9C6B4 → #E8D6C2), huge light number. 70 % white/grey, 20 % teal, 10 % peach/orange.
Shadows almost none; separation by background steps, not borders. Ink #1D2A2F, muted #8A979C, primary #3B8396,
peach #EDDBC6, orange #E9A063. Radii: panel 28, cards 24, inner 16–20, icons 10–12, buttons pill. Side rail 84–92 px on
the shell colour, active item a 40 px white circle; top bar 64 px with tabs and a 2 px sliding underline. 4 px spacing.
Motion: ease-out (.22,1,.36,1), in-out (.65,0,.35,1), spring (.34,1.56,.64,1); 180/320/560 ms; count-up 1400 ms.
Entry: fade, H1 mask reveal 560 ms, cards rise in (translateY 14 + blur 6) staggered 70 ms. Gauges by dashoffset
1200 ms, bars scaleY staggered 40 ms. Hover translateY(-2), press scale(.97). Toast: dark pill with Undo, 4 s.

## Calm (light and dark)
Warm light grey, white cards, one dark accent card. Top bar of separate white pills, the active one charcoal with white
text; no side rail. 80 % neutral, 10 % green (#3E8B5A), 7 % sand (#CDB47A), 3 % red (#E0574F, critical only).
Dark: bg #0E100F, surface #171918, green #6BCB8B. Radii: cards 20, inner 14, fields 12, pills. Rows 52–56 px without
lines, hover surface-2. Segmented control: surface-2 track, charcoal active. Motion 160/280/520 ms; top-bar items enter
staggered 35 ms; rows staggered 30 ms; theme switch with a growing circle where supported, instant elsewhere.

## Night glass
Deep teal satin background (radial + conic gradients), frosted panels (rgba(255,255,255,.06), blur 22, 1 px
rgba(255,255,255,.12) line, inset top highlight), candy cards (sky #74CDEB, mint #38C6A6, coral #F17463, paper #EEF3F6)
with navy text. Tinted fallback rgba(13,40,48,.85) without blur. Radii 24/18/14/pill. Motion 180/320/600 ms:
glass-in (translateY 16 + scale .985 + blur 10) staggered 70 ms; numbers count with a 2.5 px → 0 blur. Never white text
on the candy cards, never more than two glass layers.
