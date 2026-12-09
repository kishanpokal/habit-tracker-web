export type HabitType = "boolean" | "numeric" | "negative";
export type TimeOfDay = "anytime" | "morning" | "afternoon" | "evening";
export type DashboardViewMode = "today" | "week" | "month";

export interface Habit {
  id: string;
  name: string;
  habitType?: HabitType;
  targetValue?: number;
  unit?: string;
  costPerDay?: number;
  timeOfDay?: TimeOfDay;
  color: string;
  targetDays: number;
  category?: string;
  notes?: string;
  reminderTime?: string | null;
}

export type HabitLogMap = { [habitId: string]: Set<string> };

export type HabitLogDetailMap = {
  [key: string]: {
    completed?: boolean;
    value?: number;
    note?: string;
    isFrozen?: boolean;
  };
};

export const ROUTINE_BLOCKS: {
  id: TimeOfDay;
  label: string;
  description: string;
}[] = [
  { id: "morning", label: "Morning Anchor", description: "First hours after waking" },
  { id: "afternoon", label: "Midday Block", description: "Steady midday execution" },
  { id: "evening", label: "Evening Wind-Down", description: "Closing the day cleanly" },
  { id: "anytime", label: "Flexible Anytime", description: "All-day cumulative targets" },
];

export const QUOTES = [
  { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear" },
  { text: "Small disciplines repeated with consistency every day lead to durable results over time.", author: "John C. Maxwell" },
  { text: "Well-being is realized by small steps, yet is no small thing.", author: "Zeno of Citium" },
  { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Will Durant" },
  { text: "First forget inspiration. Habit is more dependable.", author: "Octavia E. Butler" },
  { text: "How we spend our days is, of course, how we spend our lives.", author: "Annie Dillard" },
  { text: "Consistency beats intensity whenever intensity cannot be sustained.", author: "Ritualis Studio" },
];

export const MAX_WEEKLY_SHIELDS = 2;

export const formatDate = (dateStr: string) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

export const getDayName = (dateStr: string) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short" });
};

export const addDays = (dateStr: string, delta: number) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + delta);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
};

export const getWeekDates = (anchorDateStr: string) => {
  const [y, m, d] = anchorDateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(y, m - 1, d + diffToMonday);
  return Array.from({ length: 7 }, (_, i) => {
    const cur = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const yy = cur.getFullYear();
    const mm = String(cur.getMonth() + 1).padStart(2, "0");
    const dd = String(cur.getDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  });
};

export const countShieldsInWeek = (frozenLogs: HabitLogMap, dateStr: string) => {
  const weekSet = new Set(getWeekDates(dateStr));
  let total = 0;
  Object.values(frozenLogs).forEach((dates) => {
    dates.forEach((d) => {
      if (weekSet.has(d)) total++;
    });
  });
  return total;
};
