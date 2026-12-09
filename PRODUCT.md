# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Dual-audience web product serving two groups under one roof (confirmed at Gate 1):
1. **Newcomers evaluating the landing experience (`/`, `/landing`, `/login`, `/register`)**: people looking for a calm, dependable habit and routine system without paywalls or 40-screen onboarding quizzes, ready to test the mechanics live before signing up.
2. **Returning daily practitioners (`/dashboard` and workspace modules)**: individuals using Ritualis across desktop and mobile web/PWA for fast daily habit logging, deep-focus Pomodoro blocks, reflective journaling, milestone goal tracking, and analytics over time.

## Product Purpose

Ritualis turns daily habits, focus sessions, goals, and evening reflections into a connected personal practice. A visitor should understand and feel the core check-in loop within seconds on the landing page (and optionally carry starter habits across registration), while returning users complete daily check-ins in under 10 seconds, protect streaks on rough days without guilt, and review long-term patterns across analytics, journals, goals, and achievement milestones.

## Positioning

Unlike single-function habit checklists or punitive streak trackers that gate recovery behind subscriptions and scatter unrelated widgets, Ritualis unites:
- **Three habit tracking primitives**: boolean check-offs, numeric `+/-` steppers with custom targets and units, and negative/abstinence trackers with daily cost-savings calculation.
- **Built-in Streak Shields (`2` per week, resetting Monday)**: "Never Miss Twice" forgiveness built directly into daily and weekly workflows at zero cost.
- **Connected daily loop across 13 distinct surfaces**: time-of-day habit blocks (`morning`, `afternoon`, `evening`, `anytime`), customizable Pomodoro focus timer, editorial daily journal (`Codex Ritualis`) with mood tracking and writing sprints, milestone goals, 75 tiered achievement badges, 13 analytics charts with CSV/PDF export, and a 5-module Manifestation Sanctuary, all 100% free with cross-device Firebase sync.

## Operating Context

- **Stack (existing codebase)**: Next.js `16.1.3` (App Router, `src/`), React `19.2.3`, TypeScript `5`, Tailwind CSS `v4`, Firebase Auth (Email/Password + Google OAuth) & Cloud Firestore (`users/{uid}/habits`, `habitLogs`, `journal`, `goals`, `manifest_*`), Recharts `3.6.0`, Framer Motion `12.38.0`, GSAP `3.15.0`, Three.js / React Three Fiber, `next-themes`, `lucide-react`, `jspdf`.
- **Use environments**: desktop web browsers (daily planning, week/month matrices, analytics exports, long-form journaling) and mobile web / installable PWA (`manifest.json`, thumb-zone controls, safe-area support).
- **Routes (14 paths / 13 functional pages)**: `/` (`LandingPage`), `/landing`, `/login`, `/register`, `/dashboard`, `/habits`, `/focus`, `/analytics`, `/journal`, `/goals`, `/badges`, `/manifest`, `/profile`, `/settings`.

## Capabilities and Constraints

- **Confirmed features to preserve intact**:
  - Real-time Firestore persistence and offline-capable Firebase Auth (Email/Password, Google popup + redirect fallback, password reset, email verification, display name update, password re-auth/change, account deletion).
  - Dashboard modes (`today`, `week`, `month`), 2 weekly Streak Shields, 20 habit templates across 4 groups, per-habit daily notes, Weekly Review modal, Streak Share PNG generator, Web Audio sound effects (`soundEffects.ts`, `codexAudio.ts`), confetti celebration.
  - Focus Timer (`25/5/15` defaults, customizable durations, auto-cycling), Analytics (`7d`, `30d`, `90d`, `year`, `custom`, 3 tabs, 13 charts, CSV/PDF export), Journal (6 moods, 4 paper styles, 3 font registers, 3-min sprint timer, seal stamp, fullscreen `ZenBookModal`), Goals (6 categories, milestone checklists), Badges (75 definitions across 6 categories & 5 rarities), Manifestation (Affirmations, Future Scripting, Vision Board, Gratitude & Proofs, 3-6-9 Ritual, Quickstart Wizard, 101 Guide).
- **Technical constraints**:
  - Zero fabricated backend endpoints or paid billing tiers; everything runs client-side with Next.js App Router and Firebase.
  - Maintain all existing route URLs and Firestore document schemas so existing user accounts continue working seamlessly.
  - Fix existing metadata misstatements: accurate badge count (`75`), accurate template count (`20`), remove unverified `aggregateRating` from JSON-LD, prevent duplicate `/` vs `/landing` canonicals, and restrict `sitemap.ts` / `robots` appropriately.

## Brand Commitments

- **Name**: `Ritualis` (preserved by Gate 1 decision).
- **Full Redesign Mandate**: Gate 1 explicitly directs a full visual and UX redesign (new design system, layout architecture, navigation hierarchy, and motion language across all 13 pages); the incumbent visual styling, glass/blur blobs, and legacy purple-amber PNG icons (`public/icon-192.png`, `public/icon-512.png`) are anti-reference only, not constraints to preserve.

## Evidence on Hand

- **Harvested repository inventory**: `.bunshin/harvest/facts.md`, `.bunshin/harvest/sources.json`, `.bunshin/harvest/missing.md`, and competitive synthesis `.bunshin/research/synthesis.md`.
- **Current brand mark**: `src/app/icon.svg` and `public/icon.svg` (Obsidian Rhythm Seal SVG), plus self-hosted font files in `src/app/fonts/` (available for replacement or retention once the visual direction is chosen).
- **What must NEVER be invented (Absences)**:
  - No fabricated testimonials, user counts, app store star ratings (`4.9` / `1480` in old `layout.tsx` must be removed), customer logos, or press mentions.
  - No invented pricing tiers, trial banners, or paid upgrades.
  - No fake client photography or lifestyle imagery passed off as real customer photos.
  - Missing legal/support details (custom production domain, support email, privacy policy/terms URLs) stay flagged for the owner rather than invented.

## Product Principles

1. **Prove in the first viewport, never pitch with hype**: Newcomers experience real habit logging, numeric counters, and Streak Shields immediately; returning users jump straight into Today in one action.
2. **Respect daily cadence over feature clutter**: Elevate high-frequency daily actions (Today, Focus, Journal) while organizing deeper tools (Analytics, Goals, Manifest, Badges, Manage Habits) cleanly in tiered navigation and `Cmd/Ctrl + K`.
3. **Consistency without guilt**: Streak Shields (`2/week`), forgiving visual history, and gradual consistency grades support recovery rather than punishing missed days.
4. **Cohesive continuum from landing to workspace**: Marketing, authentication, and workspace surfaces share one coherent identity and interaction grammar rather than feeling like disconnected apps.
5. **Reflective depth on demand**: Keep daily check-ins fast (<10s) while preserving expressive depth inside Codex Ritualis, Focus Mode, and Manifestation Sanctuary.

## Accessibility & Inclusion

- Semantic HTML controls, keyboard navigation across all views (`Cmd/Ctrl + K`, view switching, `Esc` modal closure, focus restoration), explicit container heights for charts (`accessibilityLayer`), `>=4.5:1` body contrast and `>=3:1` UI boundary contrast, `>=48x48px` mobile touch targets within thumb reach, PWA safe-area (`viewportFit: "cover"`), and complete `prefers-reduced-motion` degradation across every motion sequence.
