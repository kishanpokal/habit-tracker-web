---
world: "risograph-duotone-studio-log"
name: "Ritualis"
description: "Risograph Duotone Studio Log pairing Daylight Paper (#EEF3F8) and Dark Inkwell (#0E121E) with pressed carmine actions, blueprint cobalt structure, and amber Streak Shields across 1px ink rules."
colors:
  vermilion: "#C53024"
  vermilion-deep: "#A9271C"
  vermilion-tint: "#FDECEB"
  vermilion-dark: "#F26457"
  cobalt: "#1E449E"
  cobalt-tint: "#E9EFFC"
  cobalt-dark: "#6B94FF"
  amber: "#B45309"
  amber-tint: "#FEF3C7"
  amber-dark: "#F5B942"
  paper-canvas: "#EEF3F8"
  paper-surface: "#FFFFFF"
  paper-plate: "#F7FAFD"
  paper-subtle: "#E3EAF2"
  ink: "#111524"
  ink-muted: "#4A5568"
  inkwell-canvas: "#0E121E"
  inkwell-surface: "#161B2A"
  inkwell-plate: "#121726"
  inkwell-subtle: "#1D2437"
  chalk: "#F3F6FA"
  chalk-muted: "#98A4BE"
typography:
  display:
    fontFamily: "var(--font-display), var(--font-sans), sans-serif"
    fontSize: "4.75rem"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.036em"
  headline:
    fontFamily: "var(--font-display), var(--font-sans), sans-serif"
    fontSize: "2.2rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.024em"
  title:
    fontFamily: "var(--font-display), var(--font-sans), sans-serif"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.28
    letterSpacing: "-0.018em"
  body:
    fontFamily: "var(--font-sans), system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  mono:
    fontFamily: "var(--font-mono), ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.paper-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.vermilion-deep}"
    textColor: "{colors.paper-surface}"
    rounded: "{rounded.md}"
  button-secondary:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
    height: "44px"
  card-surface:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
  input-field:
    backgroundColor: "{colors.paper-plate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
    height: "44px"
  chip-shield:
    backgroundColor: "{colors.amber-tint}"
    textColor: "{colors.amber}"
    typography: "{typography.mono}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
---

# Design System: Ritualis

## Overview

**Creative North Star: "Risograph Duotone Studio Log"**

Ritualis treats daily self-tracking like a tactile two-pass studio log rather than a glossy software dashboard. Every surface pairs crisp uncoated paper stocks in Daylight Paper (`#EEF3F8`) or deep Dark Inkwell (`#0E121E`) with restrained duotone ink registers so completed habits, active focus blocks, and Streak Shields read immediately at a glance without visual noise.

This identity rejects ambient blur blobs, frosted glass panels, rainbow gradient text, hover card floating, and symmetrical SaaS feature grids. Depth comes from high-contrast paper value shifts, hairline ink rules (`1px`), disciplined whitespace, and crisp tabular telemetry across all 13 workspace surfaces (`/` landing, `/login`, `/register`, `/dashboard`, `/focus`, `/journal`, `/analytics`, `/goals`, `/badges`, `/manifest`, `/habits`, `/profile`, and `/settings`).

**Key Characteristics:**
- Tactile uncoated Daylight Paper (`#EEF3F8`) and Dark Inkwell (`#0E121E`) canvases with zero translucent blur
- Strict duotone ink hierarchy reserving Carmine Vermilion (`#C53024` light / `#F26457` dark) for active commits, Blueprint Cobalt (`#1E449E` / `#6B94FF`) for structure and focus, and Amber Ochre (`#B45309` / `#F5B942`) exclusively for Streak Shields and milestones
- Self-hosted type pairing uniting expressive `Bricolage Grotesque` headlines, crisp `Hanken Grotesk` reading copy, tabular `JetBrains Mono` telemetry, and dedicated `Source Serif 4` / `Courier Prime` / `Caveat` registers inside Codex Journal
- Hairline-ruled modular ledgers (`1px` ink borders and `divide-x` strips) with at most a restrained `2px` print-register ledge on focal interactive frames and pressed primary buttons
- Full `prefers-reduced-motion` compliance via `<MotionConfig reducedMotion="user">` and instant CSS state fallbacks

## Colors

The palette runs two-pass risograph ink separation over cool Daylight Paper or Dark Inkwell ground, keeping neutral ink high-contrast while restricting saturated accents to purposeful semantic states.

### Primary
- **Pressed Vermilion** (`vermilion`, `{colors.vermilion}` light / `{colors.vermilion-dark}` dark): Used strictly for primary action buttons, checked habit stamps, stamp seals, and completion bars; paired with `--accent-hover` (`#A9271C` / `#FF786B`) on hover and subtle wash `{colors.vermilion-tint}` behind completed habit rows.

### Secondary
- **Blueprint Cobalt** (`cobalt`, `{colors.cobalt}` light / `{colors.cobalt-dark}` dark): Anchors navigation active states, numeric `+/-` steppers, Pomodoro dial accents, calendar indicators, and focal plate registration shadows, backed by soft tint `{colors.cobalt-tint}` for active informational tags.

### Tertiary
- **Amber Ochre** (`amber`, `{colors.amber}` light / `{colors.amber-dark}` dark): Dedicated exclusively to the two weekly Streak Shields (`2/week`), writing streaks, and high-tier milestone emphasis over soft pill background `{colors.amber-tint}`.

### Neutral
- **Daylight Paper Ground** (`paper-canvas`, `{colors.paper-canvas}` / `{colors.inkwell-canvas}`): Outer canvas background supporting crisp card separation.
- **Pure Coated Card Stock** (`paper-surface`, `{colors.paper-surface}` / `{colors.inkwell-surface}`): Elevated workspace panels, forms, and interactive sheets.
- **Studio Inset Plate** (`paper-plate`, `{colors.paper-plate}` / `{colors.inkwell-plate}`): Subtle recessed zones for inputs, specimen rows, and footer strips, alongside muted borders (`rgba(17, 21, 36, 0.14)` light / `rgba(243, 246, 250, 0.14)` dark).
- **Deep Indigo Ink & Muted Slate** (`ink`, `{colors.ink}` / `{colors.chalk}`; `ink-muted`, `{colors.ink-muted}` / `{colors.chalk-muted}`): Primary body/headline ink and accessible secondary descriptions (`>=4.5:1` contrast).

### Named Rules
**The Duotone Stamp Rule.** Never introduce unanchored rainbow hues outside chart series tokens; reserve Vermilion for human action and completion commits, Cobalt for system structure and focus, and Amber strictly for Streak Shields and streaks.

## Typography

**Display Font:** `Bricolage Grotesque` (weights 600–800, tight negative tracking `-0.025em` to `-0.036em`)
**Body Font:** `Hanken Grotesk` (weights 400–700, crisp UI & form readability)
**Label/Mono Font:** `JetBrains Mono` (`tabular-nums` forced on timers, streak counts, percentages, ratios, and dates)
**Journal Prose Font:** `Source Serif 4` (with `Courier Prime` typewriter and `Caveat` handwriting exclusively inside Codex Journal paper modes)

**Character:** Expressive neo-grotesque display character paired with calm modernist readability and ledger-grade monospace numeric columns that never shift width during live timers or counters.

### Hierarchy
- **Display** (800, clamp `2.5rem` to `4.75rem`, line-height `1.04`, tracking `-0.036em`): Landing hero headline on `/`.
- **Headline** (800, clamp `1.45rem` to `3.1rem`, line-height `1.08`–`1.15`): Page hero titles (`/dashboard`, `/focus`, `/journal`, `/analytics`, `/goals`, `/badges`, `/manifest`, `/habits`, `/profile`, `/settings`) and section statements.
- **Title** (700, `1.2rem` / `18px`–`20px`, line-height `1.28`): Workspace module cards, modal headers, and authentication headings.
- **Body** (400–500, `0.9375rem` / `15px`, line-height `1.6`): Descriptive prose, form hints, and journal paragraphs; `16px` (`text-base`) enforced on mobile form inputs to prevent Safari auto-zoom.
- **Mono Telemetry** (700, `11px`–`12px`, tabular lining numerals): Streak counts, Pomodoro countdowns, habit progress ratios, badge counts, and hairline specification captions.

### Named Rules
**The Tabular Telemetry Rule.** Keep prose clean and un-monoed; reserve `JetBrains Mono` strictly for numeric readouts, keyboard hints, short technical codes, and hairline specification metadata with `font-variant-numeric: tabular-nums`.

## Layout

Desktop workspace routes pin a fixed `256px` left studio rail (`#FFFFFF` light / `#161B2A` dark) grouping routes into three cadence tiers (`Daily Practice`, `Growth & Reflection`, `System & Account`) plus a `Cmd/Ctrl + K` command palette and two-key `G`-chord navigation, paired with centered `1152px` (`max-w-6xl`) workspace grids using asymmetric `12`-column spans (`6/6`, `7/5`, `8/4`, `3/5/4`).

On mobile viewports (`<1024px`), navigation switches cleanly to a fixed top header bar with `env(safe-area-inset-top)` padding and a persistent 5-slot thumb-zone bottom dock (`Today`, `Focus`, `Journal`, `Stats`, `More` overflow sheet), hiding automatically only during active text-entry focus (`<input type="text">` / `<textarea>`). Landing and authentication screens keep primary interactive proof (`TODAY DEMO` row 1 on `390x664` mobile, and complete auth submit + footer links above `720px` on `1280x720` desktop) visibly above the fold without horizontal overflow.

## Elevation & Depth

Surfaces communicate depth through paper stock tone shifts (`#EEF3F8` canvas -> `#FFFFFF` sheet -> `#F7FAFD` inset block) and crisp `1px` hairline ink borders (`rgba(17, 21, 36, 0.14)` light / `rgba(243, 246, 250, 0.14)` dark), keeping all cards unblurred and zero-glow.

### Shadow Vocabulary
- **Print Register Ledge** (`box-shadow: 2px 2px 0px 0px #1E449E` light / `2px 2px 0px 0px #6B94FF` dark): Reserved strictly for primary interactive hero specimen plates (`LiveHabitLab`, workspace hero headers, Focus timer plate, active Zen Book spread).
- **Pressed Stamp Ledge** (`box-shadow: 2px 2px 0px 0px #111524` light / `2px 2px 0px 0px #06080F` dark): Used exclusively on primary Vermilion stamp CTAs, settling to zero offset (`1px` press) on click/active states.
- **Modal Overlay Elevation** (`box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)`): Soft neutral separation strictly on modal dialogs (`CommandPalette`, habit CRUD modals, `BadgeDetails`, `BeginnerManifestWizard`, `ManifestationGuideModal`) behind an unblurred dark scrim.

### Named Rules
**The Hairline-First Rule.** Default every content card, table row, and chart container to a crisp `1px` solid border with flat hover border-color transition; never stack heavy `>=3px` hard offset block shadows onto secondary cards, lists, tooltips, or toggle buttons.

## Shapes

Containers use disciplined studio radii—rounded rectangular cards (`12px`), tactile buttons and inputs (`8px`), status badges (`4px`), and circular progress/completion discs (`9999px`)—avoiding pill-bloated buttons or inconsistent corner mixing. Divided multi-column strips (`divide-x`) sit cleanly inside one outer `12px` bordered ledger container rather than splitting metrics into separate equal-width boxes.

## Components

### Buttons
- **Shape:** Gently curved corners (`8px` radius), minimum interactive hit box `44px` height on all mobile and desktop controls.
- **Primary (`riso-stamp-btn`):** Solid Carmine Vermilion (`#C53024` / `#F26457`), inverted ink (`#FFFFFF` / `#0E121E`), crisp `2px` ink ledge, translating `1px` into press on active tap (`160ms cubic-bezier(0.22, 1, 0.36, 1)`).
- **Secondary & Utility:** Paper surface fill (`#FFFFFF` / `#161B2A`) with `1px` border transitioning cleanly to Cobalt ink on hover.

### Chips
- **Style:** Square-cornered (`4px` radius) monospace status pills (`4px 10px` padding) with `1px` tinted border—Cobalt tint for system counts, Amber tint (`#FEF3C7` / `#B45309`) for Streak Shields, and subtle slate tint for neutral metadata.

### Cards / Containers
- **Corner Style:** `12px` (`rounded-xl`) outer container with subtle `1px` hairline border.
- **Background:** `#FFFFFF` (light) / `#161B2A` (dark), using `#F7FAFD` / `#0E121E` recessed wells inside.
- **Shadow Strategy:** Flat `1px` transition (`SpotlightCard`); strictly zero hover vertical translation (`-translate-y`).
- **Internal Padding:** `16px` on compact panels/forms, `20px–24px` on workspace hero plates.

### Inputs / Fields
- **Style:** Recessed surface fill (`#F7FAFD` light / `#0E121E` dark), `1px` border (`rgba(17, 21, 36, 0.2)` / `rgba(243, 246, 250, 0.2)`), `8px` radius, `min-height: 44px`, and `16px` font size on `<640px` mobile viewports.
- **Focus:** Direct `1px` border transition to Cobalt ink (`#1E449E` / `#6B94FF`) plus semantic ring on keyboard focus-visible.

### Navigation
- **Style:** Desktop `256px` left studio sidebar (`#FFFFFF` / `#161B2A`) with Cobalt/Vermilion active row accents, `⌘K` / `Ctrl K` search button, paired theme toggle button (`Sun hidden dark:block` / `Moon dark:hidden`), and animated `AnimatePresence` mobile overflow drawer with `Escape` key dismissal.

### Studio Log Habit Row (`LiveHabitLab` / `HabitCard`)
- Renders one of three engines cleanly per row: a tappable `44x44px` Carmine stamp button (`boolean`), inline Cobalt `+/-` steppers (`numeric`), or consecutive day counter with reclaimed-time pill (`negative`), plus an independent `44px`-tall Amber `Shield` control that transforms row tint and borders immediately in one beat.

## Do's and Don'ts

### Do:
- **Do** enforce minimum `44x44px` interactive targets across all mobile/desktop buttons, close icons, date steppers, and nav controls.
- **Do** render theme toggle buttons unconditionally on initial SSR HTML using CSS dark visibility (`Sun hidden dark:block` / `Moon dark:hidden`) synced via `resolvedTheme`.
- **Do** keep tabular monospace counters strictly numeric with explicit unit context (`1/4 done` beside the red bar, `2/2 shields` beside Amber Shield icon).
- **Do** wrap every modal, drawer, toast stack, and expandable FAQ block in `<AnimatePresence>` with keyboard `Escape` dismissal and `role="dialog" aria-modal="true"`.
- **Do** verify copy truthfulness against real features (`75` badges across `6` categories & `5` rarities, `20` templates, `13` charts, `6` journal moods, `2` weekly Streak Shields).

### Don't:
- **Don't** introduce blurred background orbs, glassmorphism (`backdrop-filter: blur`), gradient clipped headings, U+2014 (`—`) em dashes, floating eyebrow kickers above section headlines, or middle-dot label runs.
- **Don't** place equal-width 3-column summary cards anywhere; use single `1px`-divided asymmetric or multi-span editorial ledgers instead.
- **Don't** attach hover lift transforms (`hover:-translate-y`) or `>=3px` hard offset shadows to secondary cards, form panels, or list items.
- **Don't** gate virtual keyboard bottom-dock hiding on `<select>` or `<input type="range">` controls.
- **Don't** inherit the following residual non-canonized edge details observed in secondary screens: a `border-2` + `3px` offset shadow on the Step 4 completion icon in `BeginnerManifestWizard`, `10px` dense axis/matrix labels in secondary analytics/matrix subviews, and transient `animate-spin` loading indicators (disabled automatically when `prefers-reduced-motion: reduce` is active).
