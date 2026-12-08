import { Brain, Moon, Sun } from "lucide-react";

export const MOODS = [
  { key: "ignited", label: "Motivated", emoji: "🔥", color: "#E54837" },
  { key: "grounded", label: "Calm", emoji: "🌿", color: "#10B981" },
  { key: "triumphant", label: "Happy", emoji: "☀️", color: "#F5B942" },
  { key: "stoic", label: "Okay", emoji: "😐", color: "#71717A" },
  { key: "weathered", label: "Tired", emoji: "🥱", color: "#6366F1" },
  { key: "crucible", label: "Stressed", emoji: "🌧️", color: "#FB7185" },
] as const;

const MOOD_ALIASES: Record<string, string> = {
  happy: "triumphant",
  triumphant: "triumphant",
  ecstatic: "triumphant",
  amazing: "triumphant",
  great: "triumphant",
  awesome: "triumphant",
  motivated: "ignited",
  energized: "ignited",
  ignited: "ignited",
  good: "ignited",
  excited: "ignited",
  productive: "ignited",
  calm: "grounded",
  peaceful: "grounded",
  grounded: "grounded",
  relaxed: "grounded",
  content: "grounded",
  grateful: "grounded",
  okay: "stoic",
  neutral: "stoic",
  stoic: "stoic",
  fine: "stoic",
  tired: "weathered",
  weathered: "weathered",
  fatigued: "weathered",
  low: "weathered",
  exhausted: "weathered",
  stressed: "crucible",
  crucible: "crucible",
  rough: "crucible",
  anxious: "crucible",
  overwhelmed: "crucible",
};

const EMOJI_MOOD_MAP: Record<string, string> = {
  "🔥": "ignited",
  "⚡": "ignited",
  "🌿": "grounded",
  "😌": "grounded",
  "☀️": "triumphant",
  "😊": "triumphant",
  "😐": "stoic",
  "🥱": "weathered",
  "🌧️": "crucible",
};

export const normalizeMood = (rawMood?: string | null): string => {
  if (!rawMood) return "";
  const trimmed = rawMood.trim();
  if (EMOJI_MOOD_MAP[trimmed]) return EMOJI_MOOD_MAP[trimmed];
  const cleaned = trimmed.toLowerCase();
  if (MOODS.some((m) => m.key === cleaned)) return cleaned;
  if (MOOD_ALIASES[cleaned]) return MOOD_ALIASES[cleaned];
  const byLabel = MOODS.find((m) => m.label.toLowerCase() === cleaned);
  if (byLabel) return byLabel.key;
  return cleaned;
};

export const getMoodInfo = (rawMood?: string | null) => {
  if (!rawMood) return null;
  const canonical = normalizeMood(rawMood);
  const found = MOODS.find((m) => m.key === canonical);
  if (found) return found;
  return {
    key: canonical,
    label: rawMood,
    emoji: EMOJI_MOOD_MAP[rawMood.trim()] || "📝",
    color: "#E54837",
  };
};

export const WRITING_PROMPTS = [
  "What is one small win today that future-you will be grateful you noticed?",
  "What felt effortless today, and what drained your focus?",
  "If today had a single headline, what would it be and why?",
  "What is one thing you are overthinking right now that you can simplify?",
  "Who made today slightly better, or how did you show up for yourself?",
  "What is the #1 thing that will make tomorrow feel like a win?",
];

export const GUIDED_TEMPLATES = [
  {
    id: "morning",
    label: "Morning Reset",
    icon: Sun,
    body: "## Morning Intention\n- Today's #1 Priority: \n- Energy right now (1-10): \n- How I want to feel tonight: \n\n### Quick Thoughts\n",
  },
  {
    id: "evening",
    label: "Evening Review",
    icon: Moon,
    body: "## Evening Debrief\n- Best moment today: \n- One lesson I learned: \n- One thing I'm letting go of: \n\n### Reflection\n",
  },
  {
    id: "braindump",
    label: "Brain Dump",
    icon: Brain,
    body: "## Unfiltered Brain Dump\nEverything on my mind right now:\n- \n- \n- \n\n### Next tiny action\n",
  },
];

export type PaperMode = "ruled" | "dotgrid" | "grid" | "blank";
export type FontMode = "serif" | "typewriter" | "handwriting" | "mono";

export type JournalEntry = {
  id: string;
  date: string;
  mood: string;
  content: string;
  gratitude: string;
  tags?: string[];
  bookmarked?: boolean;
  paperMode?: PaperMode;
  fontMode?: FontMode;
  createdAt: unknown;
};

export const DAILY_WORD_GOAL = 150;

export const getToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const addDays = (dateStr: string, days: number) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
};

export const getFontClass = (mode: FontMode) => {
  switch (mode) {
    case "serif":
      return "font-serif text-[17px] sm:text-[18px] italic tracking-wide text-[#141416] dark:text-[#FAFAFA]";
    case "typewriter":
      return "font-typewriter text-[15px] tracking-tight text-[#141416] dark:text-[#FAFAFA]";
    case "handwriting":
      return "font-handwriting text-[22px] sm:text-[24px] font-medium tracking-wide text-[#141416] dark:text-[#FDE68A]";
    case "mono":
    default:
      return "font-mono text-[14px] text-[#141416] dark:text-[#FAFAFA]";
  }
};

export const getPaperClass = (mode: PaperMode) => {
  switch (mode) {
    case "dotgrid":
      return "paper-mode-dotgrid";
    case "grid":
      return "paper-mode-grid";
    case "blank":
      return "paper-mode-blank";
    case "ruled":
    default:
      return "paper-mode-ruled";
  }
};
