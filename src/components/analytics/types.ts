export type Habit = {
  id: string;
  name: string;
  color?: string;
  category?: string;
  timeOfDay?: string;
  habitType?: "boolean" | "numeric" | "negative";
  costPerDay?: number;
  isArchived?: boolean;
  createdAt?: unknown;
};

export type HabitLog = {
  habitId: string;
  date: string;
  completed: boolean;
  isFrozen?: boolean;
  value?: number;
};

export type TimeRange = "7d" | "30d" | "90d" | "year" | "custom";

export const CHART_COLORS = [
  "#C53024",
  "#1E449E",
  "#B45309",
  "#0F766E",
  "#D97706",
  "#3B5BDB",
  "#991B1B",
  "#4A5568",
];

export function getRisoChartPalette(isDark: boolean) {
  return {
    vermilion: isDark ? "#F26457" : "#C53024",
    cobalt: isDark ? "#6B94FF" : "#1E449E",
    amber: isDark ? "#F5B942" : "#B45309",
    teal: isDark ? "#2DD4BF" : "#0F766E",
    mutedBar: isDark ? "#4A5568" : "#94A3B8",
    grid: isDark ? "rgba(243, 246, 250, 0.12)" : "rgba(17, 21, 36, 0.12)",
    tick: isDark ? "#98A4BE" : "#4A5568",
    cursorFill: isDark ? "rgba(107, 148, 255, 0.08)" : "rgba(30, 68, 158, 0.06)",
    cursorStroke: isDark ? "#6B94FF" : "#1E449E",
  };
}

export function getLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(dateStr: string, days: number) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return getLocalDateString(dt);
}

export function generateDateRange(days: number) {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    return getLocalDateString(d);
  });
}

export function generateCustomDateRange(start: string, end: string) {
  const dates: string[] = [];
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  const curr = new Date(sy, sm - 1, sd);
  const endD = new Date(ey, em - 1, ed);
  while (curr <= endD && dates.length <= 366) {
    dates.push(getLocalDateString(curr));
    curr.setDate(curr.getDate() + 1);
  }
  return dates;
}

export function calculateStreak(dates: string[]) {
  const set = new Set(dates);
  const todayStr = getLocalDateString(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);

  let startOffset = 0;
  if (!set.has(todayStr)) {
    if (set.has(yesterdayStr)) startOffset = 1;
    else return 0;
  }

  let streak = 0;
  for (let i = startOffset; ; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getLocalDateString(d);
    if (set.has(key)) streak++;
    else break;
  }
  return streak;
}

export function calculateBestStreak(dates: string[], rangeDays?: string[]) {
  const filtered = rangeDays ? dates.filter((d) => rangeDays.includes(d)) : dates;
  const sorted = Array.from(new Set(filtered)).sort();
  if (sorted.length === 0) return 0;
  let max = 1;
  let curr = 1;
  for (let i = 1; i < sorted.length; i++) {
    const [y1, m1, d1] = sorted[i - 1].split("-").map(Number);
    const [y2, m2, d2] = sorted[i].split("-").map(Number);
    const prev = new Date(y1, m1 - 1, d1);
    const cd = new Date(y2, m2 - 1, d2);
    const diff = Math.round((cd.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 1) {
      curr++;
      max = Math.max(max, curr);
    } else {
      curr = 1;
    }
  }
  return max;
}
