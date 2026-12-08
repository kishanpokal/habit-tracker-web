export type Affirmation = {
  id: string;
  text: string;
  category: "confidence" | "wealth" | "vitality" | "peace" | "mastery";
  lastPracticedDate?: string;
  practiceCount: number;
  streak: number;
  createdAt?: unknown;
};

export type ScriptEntry = {
  id: string;
  title: string;
  dateAnchor: string;
  sensoryAnchor: string;
  content: string;
  createdAt?: unknown;
};

export type VisionCard = {
  id: string;
  title: string;
  category:
    | "wealth"
    | "vitality"
    | "mastery"
    | "lifestyle"
    | "relationships"
    | "confidence"
    | "peace";
  description: string;
  imageUrl: string;
  linkedHabitText?: string;
  createdAt?: unknown;
};

export type GratitudeEntry = {
  id: string;
  date: string;
  type: "gratitude" | "evidence";
  items?: string[];
  evidenceNote?: string;
  evidenceCategory?: string;
  createdAt?: unknown;
};

export type ThreeSixNineData = {
  intention: string;
  startDate: string;
  currentDay: number;
  logs: Record<
    string,
    {
      morning: number;
      afternoon: number;
      evening: number;
      completed: boolean;
    }
  >;
};

export type ManifestTab = "affirmations" | "scripting" | "vision" | "gratitude" | "369";

export const AFFIRMATION_PRESETS = [
  {
    text: "I have the courage, focus, and grit to create extraordinary results.",
    category: "confidence" as const,
  },
  {
    text: "Financial abundance flows naturally into my life through service, value, and excellence.",
    category: "wealth" as const,
  },
  {
    text: "My body is strong, resilient, energized, and healing at peak vitality every single day.",
    category: "vitality" as const,
  },
  {
    text: "I am calm in the chaos, centered in my purpose, and unshakeable in my direction.",
    category: "peace" as const,
  },
  {
    text: "I show up consistently; discipline is my superpower and compound growth is my reality.",
    category: "mastery" as const,
  },
  {
    text: "Every obstacle I encounter is cognitive training designed to elevate my baseline.",
    category: "mastery" as const,
  },
  {
    text: "I attract high-integrity collaborators, deep friendships, and reciprocal respect.",
    category: "confidence" as const,
  },
  {
    text: "I execute effortlessly because my daily actions are completely aligned with my highest vision.",
    category: "wealth" as const,
  },
];

export const SCRIPTING_PROMPTS = [
  "A Day in My Dream Life 1 Year From Today: Walk through waking up, your environment, and your accomplishments.",
  "Looking Back on My Biggest Milestone: Write the journal entry the evening your most ambitious goal became reality.",
  "Unstoppable Baseline: Describe how your body feels, how your mind operates, and how you handle challenges with poise.",
  "The Letter from Future-Me: Write advice, gratitude, and reassurance from the person you are becoming 5 years out.",
];

export const VISION_PRESET_IMAGES = [
  {
    label: "Modern Sanctuary",
    url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "High Performance Workspace",
    url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Peak Mountain Horizon",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Calm Oceanic Freedom",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Athletic Vitality",
    url: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Quiet Library Wisdom",
    url: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80",
  },
];

export const CATEGORY_COLORS: Record<
  string,
  { label: string; accent: string; tag: string }
> = {
  confidence: {
    label: "Confidence",
    accent: "#E54837",
    tag: "bg-[#E54837]/12 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/25",
  },
  wealth: {
    label: "Abundance",
    accent: "#D99B26",
    tag: "bg-[#D99B26]/14 text-[#B45309] dark:text-[#F5B942] border border-[#D99B26]/30",
  },
  vitality: {
    label: "Vitality",
    accent: "#FB7185",
    tag: "bg-rose-500/12 text-rose-600 dark:text-rose-400 border border-rose-500/25",
  },
  peace: {
    label: "Peace & Flow",
    accent: "#38BDF8",
    tag: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border border-sky-500/25",
  },
  mastery: {
    label: "Mastery",
    accent: "#F59E0B",
    tag: "bg-amber-500/14 text-amber-700 dark:text-amber-300 border border-amber-500/30",
  },
  lifestyle: {
    label: "Lifestyle",
    accent: "#F97316",
    tag: "bg-orange-500/12 text-orange-600 dark:text-orange-400 border border-orange-500/25",
  },
  relationships: {
    label: "Connection",
    accent: "#A855F7",
    tag: "bg-purple-500/12 text-purple-600 dark:text-purple-400 border border-purple-500/25",
  },
};

export const getTodayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const isTodaySafe = (timestamp: unknown, targetDayStr: string): boolean => {
  if (!timestamp) return false;
  try {
    let date: Date | null = null;
    const ts = timestamp as { toDate?: () => Date; seconds?: number };
    if (typeof ts?.toDate === "function") {
      date = ts.toDate();
    } else if (typeof timestamp === "object" && typeof ts?.seconds === "number") {
      date = new Date(ts.seconds * 1000);
    } else if (typeof timestamp === "string" || typeof timestamp === "number") {
      date = new Date(timestamp);
    }
    if (!date || isNaN(date.getTime())) return false;
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}` === targetDayStr;
  } catch {
    return false;
  }
};
