# Ritualis Workspace Guide & Design Invariants

This repository powers **Ritualis**, a Next.js 16 + React 19 + Firebase habit and daily practice studio styled under the **Risograph Duotone Studio Log** design system (`seed:26e66c370a442331`).

See [DESIGN.md](./DESIGN.md) and [PRODUCT.md](./PRODUCT.md) for full system specifications.

## Non-Negotiable Visual & Interaction Rules

1. **Color & Surface Tokens** (`src/app/globals.css`)
   - Daylight Paper canvas `#EEF3F8`, cards `#FFFFFF`, recessed wells `#F7FAFD`, ink `#111524`, muted slate `#4A5568`.
   - Dark Inkwell canvas `#0E121E`, cards `#161B2A`, recessed wells `#121726`, chalk `#F3F6FA`, muted `#98A4BE`.
   - Primary Vermilion `#C53024` / `#F26457` for habit check-ins and primary CTAs; Blueprint Cobalt `#1E449E` / `#6B94FF` for focus, steppers, and active navigation; Amber Ochre `#B45309` / `#F5B942` strictly for Streak Shields and streaks.
   - **Never** add ambient blur blobs (`blur-2xl`/`blur-3xl`), glassmorphism (`backdrop-filter`), gradient clipped text, glow box-shadows, `>=3px` hard neobrutalist block shadows on secondary cards, or hover card float (`hover:-translate-y`).

2. **Typography & Editorial Discipline** (`src/app/layout.tsx`)
   - Display: `Bricolage Grotesque` (600–800); Body: `Hanken Grotesk` (400–700); Telemetry: `JetBrains Mono` (`tabular-nums`, strictly for numbers, counts, timers, dates, and short code pills); Codex Journal paper modes: `Source Serif 4`, `Courier Prime`, `Caveat`.
   - **Zero** U+2014 (`—`) em dashes or `&mdash;`, zero eyebrow kickers above section headlines, zero equal 3-column summary card grids, zero middle-dot (`·`) multi-item runs, and zero ungrounded marketing filler words (`effortless`, `100%`, `24/7`, fake testimonials/ratings).

3. **Hydration, Motion & Accessibility**
   - Always render theme toggle buttons unconditionally with `Sun` (`hidden dark:block`) and `Moon` (`dark:hidden`), toggling against `resolvedTheme` from `next-themes`.
   - Keep `<MotionConfig reducedMotion="user">` intact in `src/components/ThemeProvider.tsx`, wrap modals/drawers in `<AnimatePresence>` with `Escape` key dismissal and `role="dialog" aria-modal="true"`, preserve `G`-chord navigation (`TopNav.tsx`), enforce `>=44x44px` hit targets, and use `>=16px` (`text-base sm:text-sm`) on mobile form inputs.

4. **Product & Backend Preservation**
   - Preserve all 19 routes and Firebase Auth / Cloud Firestore schemas (`users/{uid}/habits`, `habitLogs`, `journal`, `goals`, `focusSessions`, `manifest_*`), `ritualis_demo_v1` carryover (`/register?from=demo`), `75` badges, `20` templates, `13` charts, and `2` weekly Streak Shields.

## Verification Commands
```powershell
cmd /c ".\node_modules\.bin\tsc.cmd --noEmit && .\node_modules\.bin\next.cmd build"
.\.agent\skills\impeccable\scripts\impeccable.cmd detect --json src
py -3 "C:\Users\kisha\.gemini\config\skills\genjutsu\_jutsu\design-audit\scripts\audit.py" .
```
