export type HabitType = "boolean" | "numeric" | "negative";
export type TimeOfDay = "anytime" | "morning" | "afternoon" | "evening";

export type Habit = {
  id: string;
  name: string;
  color: string;
  category?: string;
  habitType?: HabitType;
  targetValue?: number;
  unit?: string;
  costPerDay?: number;
  timeOfDay?: TimeOfDay;
  targetDays?: number;
  reminderTime?: string | null;
  notes?: string;
  isArchived?: boolean;
};

export type LogDetail = {
  completed: boolean;
  value?: number;
  note?: string;
  isFrozen?: boolean;
};

export type HabitLogMap = {
  [habitId: string]: Set<string>;
};

export type BoardMode = "today" | "week" | "month";

export const MAX_WEEKLY_SHIELDS = 2;

export const getLocalDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getToday = () => getLocalDateString(new Date());

export const addDays = (dateStr: string, days: number) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + days);
  return getLocalDateString(d);
};

export const getWeekDateRange = (dateStr: string) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  const dayOfWeek = d.getDay() || 7;
  d.setDate(d.getDate() - dayOfWeek + 1);
  const mondayStr = getLocalDateString(d);
  return Array.from({ length: 7 }).map((_, i) => addDays(mondayStr, i));
};

export const formatDate = (date: string) => {
  const d = new Date(date + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};

export const formatFullDay = (date: string) => {
  const d = new Date(date + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
};

export const getDayName = (date: string) => {
  const d = new Date(date + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short" });
};

export const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export function buildCalendarWeeks(endDate: string, numWeeks: number) {
  const endWeek = getWeekDateRange(endDate);
  const currentMonday = endWeek[0];
  const weeks: string[][] = [];
  for (let w = numWeeks - 1; w >= 0; w--) {
    const monday = addDays(currentMonday, -w * 7);
    weeks.push(Array.from({ length: 7 }).map((_, d) => addDays(monday, d)));
  }
  return weeks;
}

export function getMonthMatrix(year: number, monthIndex: number) {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingEmpty = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
  const cells: (string | null)[] = Array.from({ length: leadingEmpty }, () => null);
  const allDates: string[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = getLocalDateString(new Date(year, monthIndex, day));
    cells.push(dateStr);
    allDates.push(dateStr);
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const label = firstOfMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const shortLabel = firstOfMonth.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  return { label, shortLabel, cells, allDates };
}

export function countShieldsInWeek(frozenLogs: HabitLogMap, dateInWeek: string): number {
  const weekSet = new Set(getWeekDateRange(dateInWeek));
  let used = 0;
  Object.values(frozenLogs).forEach((dates) => {
    dates.forEach((d) => {
      if (weekSet.has(d)) used++;
    });
  });
  return used;
}
