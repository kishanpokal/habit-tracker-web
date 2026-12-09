export type HeroMetric = {
  value: string;
  label: string;
  tone: "vermilion" | "cobalt" | "amber";
};

export type SuiteTabItem = {
  id: "today" | "focus" | "journal" | "analytics";
  label: string;
  route: string;
  title: string;
  summary: string;
  telemetryLabel: string;
  highlights: readonly string[];
};

export type LoopStep = {
  step: string;
  title: string;
  detail: string;
  metric: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export const SITE_META = {
  name: "Ritualis",
  tagline: "Daily Habit Studio",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://ritualis.app",
  title: "Ritualis: Daily Habit Studio & Personal Routine Tracker",
  description:
    "A tactile daily habit studio with boolean, numeric, and abstinence tracking, two weekly Streak Shields, Pomodoro focus timer, 75 progression badges, and rich journaling.",
} as const;

export const HERO_CONTENT = {
  headlineLine1: "Keep the daily rhythm,",
  headlineAccent: "without the guilt.",
  lead: "Log morning check-ins in one tap, track numeric targets like water or pages, protect busy days with two weekly Streak Shields, and reflect in an integrated daily journal.",
  primaryCtaGuest: "Create account",
  primaryCtaAuthed: "Open Today board",
  secondaryCta: "Preview suite",
  trustStrip: [
    "3 habit engines: Boolean, Numeric, Abstinence",
    "2 Streak Shields every week",
    "20 curated templates and 75 badges",
  ] as const,
} as const;

export const SUITE_TABS: readonly SuiteTabItem[] = [
  {
    id: "today",
    label: "Today & Grids",
    route: "/dashboard",
    title: "Morning, afternoon, evening rhythm with 1-tap stamps.",
    summary:
      "Switch smoothly between Today checklist cards, a 7-day interactive matrix, and a full month ledger calendar without losing your place.",
    telemetryLabel: "Today / Week / Month views",
    highlights: [
      "Morning, afternoon, evening & anytime blocks",
      "Inline numeric +/- counters and abstinence day counters",
      "1-tap Streak Shield recovery when a busy day hits",
    ],
  },
  {
    id: "focus",
    label: "Focus Timer",
    route: "/focus",
    title: "Built-in Pomodoro studio linked directly to your habits.",
    summary:
      "Pick any active habit, launch a 25-minute deep block (or customize sprint and break intervals), and log progress directly to today upon completion.",
    telemetryLabel: "Deep / Short / Long modes",
    highlights: [
      "Synthesized chime cues on completion",
      "Optional ambient brown, pink, rain, or forest audio",
      "Direct habit attachment so completed sprints count automatically",
    ],
  },
  {
    id: "journal",
    label: "Codex Journal",
    route: "/journal",
    title: "Ruled paper sheets for daily reflection and prompt writing.",
    summary:
      "Write morning intentions or evening notes on paper, dot-grid, square-grid, or blank spreads with full search, tags, and Zen full-page reading.",
    telemetryLabel: "4 paper rules & prompt deck",
    highlights: [
      "Ruled, dot-grid, square-grid & blank studio spreads",
      "6-mood logging and searchable archive",
      "Distraction-free Zen folio view with wax-seal date stamp",
    ],
  },
  {
    id: "analytics",
    label: "Studio Telemetry",
    route: "/analytics",
    title: "13 charts covering consistency, momentum, and weekday patterns.",
    summary:
      "Inspect your 16-week activity matrix, day-of-week distribution, numeric output trajectories, and per-habit completion forecasts.",
    telemetryLabel: "13 chart cards & CSV/PDF export",
    highlights: [
      "16-week intensity heatmap and 30-day rolling rate",
      "Weekday vs weekend performance distribution",
      "Export CSV ledger or printable PDF summary report",
    ],
  },
] as const;

export const DAILY_LOOP_STEPS: readonly LoopStep[] = [
  {
    step: "01",
    title: "Pick what fits today",
    detail:
      "Start from zero or load any of the 20 curated starter habits across Health, Focus, Learning, and Calm.",
    metric: "20 templates",
  },
  {
    step: "02",
    title: "Stamp or step in under three seconds",
    detail:
      "Tap once for boolean rituals, use +/- buttons for counters like pages or water, or track consecutive clean days.",
    metric: "3 habit types",
  },
  {
    step: "03",
    title: "Guard streaks with Streak Shields",
    detail:
      "Every practitioner starts the week with 2 automatic Streak Shields to protect momentum during travel or rest days.",
    metric: "2/week cap",
  },
  {
    step: "04",
    title: "Compound insights & progression",
    detail:
      "Review weekly completion rate, inspect 13 telemetry charts, reflect in Codex, and unlock 75 progression badges.",
    metric: "75 badges",
  },
] as const;

export const CODEX_FEATURE_SPLIT = {
  title: "Daily log up front. Goals & cloud sync behind it.",
  lead: "Ritualis keeps quick daily execution apart from deeper reflection and goal planning, so checking a morning glass of water never feels cluttered, while deeper tools wait one keystroke away.",
  leftTitle: "Goals, Manifest & Milestones",
  leftSummary:
    "Set quarterly OKR milestones with step-by-step sub-targets, practice 3-6-9 scripting, gratitude logs, and track 75 progression badges across five rarity tiers.",
  rightTitle: "Private Cloud Sync",
  rightSummary:
    "Your habits, timestamps, journal pages, and focus logs stay synced to your personal Firebase workspace across desktop browsers and mobile PWA.",
} as const;

export const HONEST_FAQ: readonly FaqItem[] = [
  {
    question: "Can I test the habit board before creating an account?",
    answer:
      "Yes. Use the interactive workbench right on this page to check habits, increment numeric targets, toggle abstinence counters, or activate a Streak Shield. Anything you customize transfers when you register.",
  },
  {
    question: "How do the two weekly Streak Shields work?",
    answer:
      "You hold up to 2 Streak Shields per calendar week. If you miss yesterday or need an intentional recovery day, tap Shield directly on the missed slot to keep your streak intact without zeroing progress.",
  },
  {
    question: "What kind of habits can I track?",
    answer:
      "Boolean yes/no checkboxes, Numeric volume steppers with custom units (glasses, pages, minutes), and Negative abstinence counters that calculate consecutive clean days and estimated daily savings.",
  },
  {
    question: "Can I export my habit history and journal entries?",
    answer:
      "Yes. Visit Studio Telemetry (/analytics) to export raw CSV logs or generate a printable PDF report, or open Account Settings to export your complete JSON workspace backup.",
  },
] as const;

export const CTA_FOOTER_CONTENT = {
  headline: "Start a quieter, steadier daily ledger.",
  subcopy:
    "Free personal workspace with boolean, numeric, and abstinence habits, 2 weekly Streak Shields, Pomodoro focus timer, 75 progression badges, and full cloud sync.",
  ctaPrimaryGuest: "Create account",
  ctaPrimaryAuthed: "Go to Today board",
  ctaSecondary: "Sign in to workspace",
} as const;
