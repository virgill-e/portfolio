---
name: Virgile Bigaré — Portfolio
description: A living-blueprint developer portfolio — survey-map WebGL background, a grotesk that breathes on its width axis, and monospace annotations.
colors:
  light-bg-paper: "#ecebe6"
  light-bg-paper-2: "#e3e2dc"
  light-bg-paper-3: "#d9d8d1"
  light-ink: "#111110"
  light-ink-2: "#3d3d3a"
  light-ink-muted: "#64645e"
  light-signal-cobalt: "#2a44f0"
  light-hairline: "rgba(17,17,16,0.16)"
  dark-bg-night: "#0c0d0f"
  dark-bg-night-2: "#121316"
  dark-bg-night-3: "#1a1b1f"
  dark-ink: "#e9e9e4"
  dark-ink-2: "#b8b8b2"
  dark-ink-muted: "#8a8a85"
  dark-signal-cobalt: "#7088ff"
  dark-hairline: "rgba(233,233,228,0.14)"
typography:
  display:
    fontFamily: "Archivo (variable, wdth 62–125, wght 300–900)"
    fontWeight: 800
    textTransform: uppercase
    lineHeight: 0.8
    letterSpacing: "-0.045em"
    fontSize: "fit-to-width — e.g. min((100vw - 5rem) / 4.95, 31vh) for the hero name"
  section-title:
    fontFamily: "Archivo"
    fontWeight: 800
    fontSize: "clamp(3rem, 10vw, 9rem)"
    lineHeight: 0.82
  title:
    fontFamily: "Archivo"
    fontWeight: 800
    fontSize: "clamp(2rem, 5vw, 5rem)"
  statement:
    fontFamily: "Archivo"
    fontWeight: 400
    fontSize: "clamp(1.5rem, 2.7vw, 2.75rem)"
    lineHeight: 1.18
  body:
    fontFamily: "Archivo"
    fontSize: "1rem–1.125rem"
    lineHeight: 1.625
  annotation:
    fontFamily: "JetBrains Mono"
    fontSize: "11px"
    letterSpacing: "0.14em"
    textTransform: uppercase
rounded:
  none: "0"
  dot: "9999px (status dot only)"
spacing:
  gutter: "1.25rem mobile / 2.5rem desktop"
  section-y: "7rem mobile / 10rem desktop"
  grid: "12 columns"
---

# Design System: Virgile Bigaré — Portfolio

## 1. Overview

**Creative North Star: "The Living Blueprint"**

The site reads like a technical survey that is still running. A topographic map of the real relief of Liège (Copernicus DEM), rendered live in a hand-written WebGL2 shader, sits behind everything; the cursor acts as a scanner that lifts the terrain and lights nearby contours in the signal colour. Over it, a strict 12-column grid of hairline rules, monospace annotations (`[01]`, `fig. 04`, coordinates, local time) and one very large grotesk carry the content.

The "technical" feel comes from precision and instrumentation — readouts, registration marks, drawn rules, decoding text — not from effects layered on top. Inspiration was taken from studio sites such as goldfront.com (grid, scale contrast, mono annotations), but the system is built around its own idea: a survey map + a width-axis typeface.

**Key characteristics**
- One live WebGL background for the whole page; everything else is flat.
- Archivo's width axis (`wdth` 62→125) is the signature motion: type *expands* into place and *condenses* as it leaves.
- Monospace annotations do the labelling; the grotesk does the shouting. Nothing in between.
- Hairline rules draw themselves in (`scaleX 0→1`) — structure appears before content.
- Square corners everywhere. The only round thing is the status dot.
- One signal colour (cobalt), used for state: active nav index, hover sweeps, the cursor scan, the scroll progress line, live dots.

## 2. Colours

Two grades driven by the same roles (`--bg-*`, `--text-*`, `--accent-primary`, `--border-subtle`) in `app/assets/css/main.css`; the theme class on `<html>` switches them, the shader re-reads them on change.

- **Paper / Night** (`#ecebe6` / `#0c0d0f`): page background — the shader paints it.
- **Ink** (`#111110` / `#e9e9e4`) and **Ink 2 / Muted**: text hierarchy. Muted is tuned to ≥ 4.4:1 on the background.
- **Signal Cobalt** (`#2a44f0` / `#7088ff`): the only accent. ≥ 5.5:1 against the background in both grades.
- **Hairline** (16% / 14% ink): rules, frames, tag borders.

**The Signal Rule.** Cobalt marks *state or interaction* — never a large fill at rest. Hover sweeps may fill a button briefly; nothing sits filled in cobalt by default.

## 3. Typography

- **Archivo** (variable: `wdth` 62–125, `wght` 300–900), self-hosted via Fontsource (`@fontsource-variable/archivo/wdth.css`, listed in `nuxt.config.ts` `css`), exposed as `--font-sans`.
- **JetBrains Mono** (400/500, latin subset), self-hosted via `@fontsource/jetbrains-mono`, exposed as `--font-mono`.

Hierarchy
- **Display** (hero name, footer statement, error code): 800, uppercase, `wdth 125`, sized to fill the content width (`font-size` computed from the measured em-width of the longest line), capped by viewport height.
- **Section title**: 800, uppercase, `clamp(3rem, 10vw, 9rem)`.
- **Title** (projects, ledger rows): 800, uppercase, `clamp(2rem, 5vw, 5rem)`.
- **Statement** (About paragraph): 400, sentence case, large.
- **Body**: 400, sentence case, `text-text-secondary`.
- **Annotation**: mono, 11px, uppercase, `0.14em` tracking — every label, index, date, tag, caption and readout.

**The Two-Voice Rule.** Mono = metadata, grotesk = content. Don't set labels in the grotesk or headlines in mono.

## 4. Elevation & surfaces

Flat. No shadows except the 12px glow on the project scan line. Separation is by hairline rules and 1px frames. The navbar gains an 80% background + blur once scrolled.

## 5. Components & patterns

- **Navbar** (`layout/Navbar.vue`): fixed 12-col bar — `VB` mark, `[0x]` indexed links with a cobalt underline on the active section, Belgian local time + live dot (xl+), theme toggle, `Menu` on < lg. A 1px cobalt line on its bottom rule tracks page scroll progress. Mobile menu wipes down (`clip-path`) with large grotesk links.
- **Theme toggle** (`ui/ThemeToggle.vue`): inline mono control with a half-filled glyph; View Transitions circular wipe from the click point. The theme follows the OS/browser setting live until the visitor clicks; that choice is saved in `localStorage` (`theme`) and wins on later visits. A blocking `THEME_INIT` script in the `<head>` (`nuxt.config.ts`) applies it before first paint, and the label/glyph are driven by CSS from `<html class>`, so the server render never shows the wrong theme.
- **Background** (`layout/Background.vue` + `shaders/index.ts` + `composables/useShaderCanvas.ts` + `utils/terrain.ts`): contours of the real relief of Liège — 16 × 16 km heightmap from Copernicus DEM GLO-30 (`public/terrain/liege.png`, 12-bit height in R·256+G), 10 m interval, index contour every 50 m, sub-texel drift, 32px dot grid, cursor scanner, survey-wave intro. The hero readout shows the real lat/lon/elevation under the cursor (`geoAt()` mirrors the shader's mapping). Attribution in the footer is required by the data licence. Pauses off-screen / hidden tab, caps pixel count, static frame under reduced motion, CSS dot-grid fallback without WebGL2.
- **Hero** (`ui/HeroSection.vue`): registration marks on the frame corners, decoding role lines, live cursor X/Y readout, name expands `wdth 62→125` on load and condenses on scroll, bottom bar with CTA + scroll ruler.
- **Section header** (`ui/SectionHeader.vue`): `[index] label` + meta, drawn rule, masked title that expands from `wdth 62`.
- **Ledger rows** (Education, Experience; `.ledger-row` in `main.css`): index + date / title / detail on the 12-col grid; hover sweeps a cobalt line across the row's top rule and tints the title.
- **Project plates** (`ui/ProjectsSection.vue`): meta column (sticky on desktop) + framed media with crop marks and a `fig.` caption; layout alternates sides. Reveal = a cobalt scan line sweeping down while `clip-path` uncovers the frame; images dolly slightly on scroll. Portrait video keeps `9/16`. Unlinked projects show "Not public yet", never a fake CTA.
- **Buttons / CTAs**: square, 1px ink border (or bare), cobalt fill sweeps in from the left on hover/focus, arrow nudges.
- **Footer**: fit-to-width "LET'S BUILD / SOMETHING", large email link, `Elsewhere` list with mono codes and ↗ arrows.
- **Error page** (`error.vue`): giant code, mono message, Game of Life restyled as an instrument panel (square frame, mono readouts).

Shared primitives in `main.css`: `.bp-rule`, `.bp-link`, `.ledger-row`, `.live-dot`, focus outline. Decoding text: `utils/scramble.ts`.

## 6. Motion

- Ease vocabulary: `expo.out` for arrivals, `expo.inOut` for rules and width changes, `cubic-bezier(0.7, 0, 0.2, 1)` for CSS hovers.
- Order of appearance: structure (rules, marks) → labels (decode) → content (masked slide + width expansion).
- Scroll-linked effects are `scrub`bed and subtle: name condenses, About words light up, images dolly, progress line fills.
- Headlines move as whole lines inside a mask. **Never animate individual letters with transforms** (they clip on mobile); the decode effect only swaps characters.
- `prefers-reduced-motion`: GSAP timelines jump to their end state, the shader renders one static frame, CSS animations collapse.

## 7. Do / Don't

**Do**
- Fit display type to the container width instead of guessing a `vw` size.
- Put every label, date and tag in mono annotation style.
- Draw structure (rules) before revealing content.
- Keep media visible by default; decoration never hides content.

**Don't**
- Don't round corners, add shadows, gradients or blobs.
- Don't add a second accent colour.
- Don't introduce a font, token or class without a caller.
- Don't give an unlinked project a CTA.
- Don't run more than one WebGL context on a page.
