export type NavGroupId = "practice" | "reflection" | "system";

export type NavItem = {
  href: string;
  label: string;
  shortLabel: string;
  description: string;
  group: NavGroupId;
  shortcut?: string;
};

export const NAV_GROUPS: { id: NavGroupId; label: string }[] = [
  { id: "practice", label: "Daily Practice" },
  { id: "reflection", label: "Growth & Reflection" },
  { id: "system", label: "System & Account" },
];

export const NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/dashboard",
    label: "Today Board",
    shortLabel: "Today",
    description: "Daily check-ins, week matrix, and month ledger",
    group: "practice",
    shortcut: "G D",
  },
  {
    href: "/focus",
    label: "Focus Timer",
    shortLabel: "Focus",
    description: "Pomodoro sprints tied to your active habits",
    group: "practice",
    shortcut: "G F",
  },
  {
    href: "/journal",
    label: "Codex Journal",
    shortLabel: "Journal",
    description: "Daily ruled notebook, prompts, and mood archive",
    group: "practice",
    shortcut: "G J",
  },
  {
    href: "/analytics",
    label: "Studio Telemetry",
    shortLabel: "Stats",
    description: "13 charts, 16-week heatmap, CSV and PDF export",
    group: "reflection",
    shortcut: "G A",
  },
  {
    href: "/goals",
    label: "Goals & Milestones",
    shortLabel: "Goals",
    description: "OKR targets with multi-step sub-checkpoints",
    group: "reflection",
    shortcut: "G G",
  },
  {
    href: "/badges",
    label: "Badge Vault",
    shortLabel: "Badges",
    description: "75 milestones across five rarity tiers",
    group: "reflection",
    shortcut: "G B",
  },
  {
    href: "/manifest",
    label: "Manifest Studio",
    shortLabel: "Manifest",
    description: "Vision board, affirmations, 3-6-9, and scripting",
    group: "reflection",
    shortcut: "G M",
  },
  {
    href: "/habits",
    label: "Manage Habits",
    shortLabel: "Habits",
    description: "Edit targets, schedules, categories, or archive habits",
    group: "system",
    shortcut: "G H",
  },
  {
    href: "/profile",
    label: "Profile Ledger",
    shortLabel: "Profile",
    description: "Identity settings, total streak record, and summary",
    group: "system",
    shortcut: "G P",
  },
  {
    href: "/settings",
    label: "Settings & Export",
    shortLabel: "Settings",
    description: "Theme mode, audio preferences, and JSON workspace backup",
    group: "system",
    shortcut: "G S",
  },
] as const;

export const MOBILE_PRIMARY_HREFS = [
  "/dashboard",
  "/focus",
  "/journal",
  "/analytics",
] as const;
