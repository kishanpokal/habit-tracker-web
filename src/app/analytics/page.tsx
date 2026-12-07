"use client";

import { useAuth } from "@/context/AuthContext";
import TopNav from "@/components/TopNav";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useEffect, useMemo, useState, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ComposedChart,
  Line,
} from "recharts";
import jsPDF from "jspdf";
import {
  TrendingUp,
  Award,
  Zap,
  Calendar,
  FileSpreadsheet,
  FileText,
  Sparkles,
  PieChart as PieIcon,
  Layers,
  ShieldCheck,
  Flame,
  BarChart2,
  Activity,
  Target,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";

/* ─── Types ─── */
type Habit = { id: string; name: string; color?: string; category?: string; timeOfDay?: string };
type HabitLog = { habitId: string; date: string; completed: boolean; isFrozen?: boolean };
type TimeRange = "7d" | "30d" | "90d" | "year" | "custom";

/* ─── Utils ─── */
function getLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(dateStr: string, days: number) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return getLocalDateString(dt);
}

function generateDateRange(days: number) {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    return getLocalDateString(d);
  });
}

function generateCustomDateRange(start: string, end: string) {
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

function calculateStreak(dates: string[]) {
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

function calculateBestStreak(dates: string[], rangeDays?: string[]) {
  const filtered = rangeDays ? dates.filter((d) => rangeDays.includes(d)) : dates;
  const sorted = Array.from(new Set(filtered)).sort();
  if (sorted.length === 0) return 0;
  let max = 1,
    curr = 1;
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

const CHART_COLORS = [
  "#FF5C4A",
  "#F5B942",
  "#FB7185",
  "#F97316",
  "#A855F7",
  "#38BDF8",
  "#6366F1",
  "#A1A1AA",
];

/* ─── Custom Tooltip ─── */
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white/95 dark:bg-[#111114]/95 backdrop-blur-xl border border-[#E2DFD7] dark:border-[#24242A] rounded-xl p-3 shadow-xl text-xs">
        <p className="text-[#141416] dark:text-[#FAFAFA] font-bold mb-1.5 border-b border-[#E2DFD7] dark:border-[#24242A] pb-1">
          {label}
        </p>
        <div className="space-y-1">
          {payload.map((entry: any, i: number) => (
            <div key={i} className="flex items-center gap-3 justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
                <span className="text-[#52525B] dark:text-[#A1A1AA] font-medium">{entry.name}</span>
              </div>
              <span className="text-[#141416] dark:text-[#FAFAFA] font-black font-numeric">
                {entry.value}
                {entry.name?.includes("%") || entry.name?.includes("Rate") ? "%" : ""}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

/* ─── Zero-Scrollbar Responsive Chart Card ─── */
function ChartCard({
  title,
  icon,
  children,
  className = "",
  description,
  badge,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  description?: string;
  badge?: string;
}) {
  return (
    <div
      className={`bg-white dark:bg-[#111114] rounded-3xl p-5 sm:p-6 shadow-xs border border-[#E2DFD7] dark:border-[#24242A] flex flex-col overflow-hidden ${className}`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/20 flex items-center justify-center flex-shrink-0">
            {icon}
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#141416] dark:text-[#FAFAFA] truncate">{title}</h2>
            {description && (
              <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] font-normal truncate">{description}</p>
            )}
          </div>
        </div>
        {badge && (
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA] flex-shrink-0">
            {badge}
          </span>
        )}
      </div>

      <div className="w-full flex-1 flex flex-col justify-center min-w-0">{children}</div>
    </div>
  );
}

/* ─── Structured 7-Row Calendar Activity Heatmap ─── */
function ActivityCalendarMatrix({
  logs,
  habits,
}: {
  logs: HabitLog[];
  habits: Habit[];
}) {
  const today = useMemo(() => getLocalDateString(new Date()), []);

  const weeks = useMemo(() => {
    const dt = new Date(today + "T00:00:00");
    const dayOfWeek = dt.getDay() || 7;
    dt.setDate(dt.getDate() - dayOfWeek + 1);
    const currentMonday = getLocalDateString(dt);

    const cols: string[][] = [];
    for (let w = 15; w >= 0; w--) {
      const mon = addDays(currentMonday, -w * 7);
      cols.push(Array.from({ length: 7 }).map((_, d) => addDays(mon, d)));
    }
    return cols;
  }, [today]);

  const getIntensityClass = (intensity: number, frozenCount: number) => {
    if (intensity === 0 && frozenCount > 0) return "bg-[#F5B942]";
    if (intensity === 0) return "bg-[#ECEAE4] dark:bg-[#1B1B20] border border-[#E2DFD7]/70 dark:border-[#26262E]";
    if (intensity <= 0.33) return "bg-[#E54837]/30 dark:bg-[#FF5C4A]/30";
    if (intensity <= 0.66) return "bg-[#E54837]/65 dark:bg-[#FF5C4A]/65";
    return "bg-[#E54837] dark:bg-[#FF5C4A]";
  };

  return (
    <div className="w-full flex flex-col justify-between gap-3">
      <div className="w-full overflow-x-auto pb-1 custom-scrollbar">
        <div className="inline-flex flex-col gap-1.5 min-w-max">
          {/* Month Header Row */}
          <div className="flex items-center gap-1.5 pl-6">
            {weeks.map((week, wIdx) => {
              const firstDay = new Date(week[0] + "T00:00:00");
              const prevFirst = wIdx > 0 ? new Date(weeks[wIdx - 1][0] + "T00:00:00") : null;
              const showMonth = wIdx === 0 || (prevFirst && firstDay.getMonth() !== prevFirst.getMonth());
              return (
                <div key={wIdx} className="w-4 text-[10px] font-bold text-[#71717A]">
                  {showMonth ? firstDay.toLocaleDateString("en-US", { month: "short" }) : ""}
                </div>
              );
            })}
          </div>

          <div className="flex gap-1.5">
            <div className="flex flex-col justify-between py-0.5 pr-1 text-[9px] font-bold text-[#71717A] w-5">
              <span>M</span>
              <span>W</span>
              <span>F</span>
              <span>S</span>
            </div>

            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1.5">
                {week.map((dateStr) => {
                  const isFuture = dateStr > today;
                  if (isFuture) {
                    return <div key={dateStr} className="w-4 h-4 rounded-[4px] opacity-20 bg-[#ECEAE4] dark:bg-[#1B1B20]" />;
                  }
                  const dayDone = logs.filter((l) => l.date === dateStr && l.completed).length;
                  const dayFrozen = logs.filter((l) => l.date === dateStr && l.isFrozen).length;
                  const intensity = habits.length === 0 ? 0 : Math.min(1, dayDone / habits.length);

                  return (
                    <div
                      key={dateStr}
                      title={`${new Date(dateStr + "T00:00:00").toLocaleDateString()}: ${dayDone}/${habits.length} completed`}
                      className={`w-4 h-4 rounded-[4px] transition-transform hover:scale-125 ${getIntensityClass(
                        intensity,
                        dayFrozen
                      )} ${dateStr === today ? "ring-1 ring-[#141416] dark:ring-[#FAFAFA]" : ""}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-[#71717A] font-bold pt-2 border-t border-[#E2DFD7]/60 dark:border-[#24242A]">
        <span>16-Week Daily Density</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded-[3px] bg-[#ECEAE4] dark:bg-[#1B1B20] border border-[#E2DFD7] dark:border-[#26262E]" />
          <span className="w-3 h-3 rounded-[3px] bg-[#E54837]/30 dark:bg-[#FF5C4A]/30" />
          <span className="w-3 h-3 rounded-[3px] bg-[#E54837]/65 dark:bg-[#FF5C4A]/65" />
          <span className="w-3 h-3 rounded-[3px] bg-[#E54837] dark:bg-[#FF5C4A]" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Clean Zero-Overflow Consistency Score Ring ─── */
function ConsistencyScoreGauge({
  score,
  ratePart,
  streakPart,
  perfectPart,
}: {
  score: number;
  ratePart: number;
  streakPart: number;
  perfectPart: number;
}) {
  const circumference = 2 * Math.PI * 42;
  const offset = circumference - (score / 100) * circumference;

  const tier =
    score >= 80
      ? { stroke: "#FF5C4A", label: "Elite Momentum" }
      : score >= 60
      ? { stroke: "#E54837", label: "Strong Rhythm" }
      : score >= 35
      ? { stroke: "#F5B942", label: "Building Pace" }
      : { stroke: "#71717A", label: "Getting Started" };

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="relative w-32 h-32">
        <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-[#ECEAE4] dark:text-[#1D1D22]"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke={tier.stroke}
            strokeWidth="8"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black font-display font-numeric text-[#141416] dark:text-[#FAFAFA]">
            {score}
          </span>
          <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-widest">Score</span>
        </div>
      </div>

      <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#141416] dark:text-[#FAFAFA]">
        {tier.label}
      </span>

      {/* Score Weight Breakdown */}
      <div className="w-full grid grid-cols-3 gap-2 pt-3 border-t border-[#E2DFD7]/70 dark:border-[#24242A] text-center">
        <div>
          <p className="text-xs font-black font-numeric text-[#141416] dark:text-[#FAFAFA]">{ratePart}%</p>
          <p className="text-[10px] text-[#71717A]">Rate</p>
        </div>
        <div>
          <p className="text-xs font-black font-numeric text-[#E54837] dark:text-[#FF5C4A]">{streakPart}%</p>
          <p className="text-[10px] text-[#71717A]">Streak</p>
        </div>
        <div>
          <p className="text-xs font-black font-numeric text-[#D99B26] dark:text-[#F5B942]">{perfectPart}%</p>
          <p className="text-[10px] text-[#71717A]">Perfect</p>
        </div>
      </div>
    </div>
  );
}

export default function AdvancedAnalyticsPage() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [selectedHabitId, setSelectedHabitId] = useState("all");
  const [activeTab, setActiveTab] = useState<"overview" | "habits" | "insights">("overview");

  useEffect(() => {
    if (!user) return;
    const unH = onSnapshot(collection(db, "users", user.uid, "habits"), (s) => {
      setHabits(
        s.docs.map((d) => ({
          id: d.id,
          name: d.data().name,
          color: d.data().color,
          category: d.data().category,
          timeOfDay: d.data().timeOfDay,
        }))
      );
    });
    const unL = onSnapshot(collection(db, "users", user.uid, "habitLogs"), (s) => {
      setLogs(s.docs.map((d) => d.data() as HabitLog));
      setLoading(false);
    });
    return () => {
      unH();
      unL();
    };
  }, [user]);

  const rangeDays = useMemo(() => {
    if (timeRange === "custom" && customStart && customEnd) return generateCustomDateRange(customStart, customEnd);
    const map = { "7d": 7, "30d": 30, "90d": 90, year: 365, custom: 30 };
    return generateDateRange(map[timeRange]);
  }, [timeRange, customStart, customEnd]);

  const filteredHabits = useMemo(
    () => (selectedHabitId === "all" ? habits : habits.filter((h) => h.id === selectedHabitId)),
    [habits, selectedHabitId]
  );

  const filteredLogs = useMemo(
    () => (selectedHabitId === "all" ? logs : logs.filter((l) => l.habitId === selectedHabitId)),
    [logs, selectedHabitId]
  );

  const stats = useMemo(() => {
    const possible = filteredHabits.length * rangeDays.length;
    const completed = filteredLogs.filter((l) => l.completed && rangeDays.includes(l.date)).length;
    const shielded = filteredLogs.filter((l) => l.isFrozen && rangeDays.includes(l.date)).length;
    const rate = possible === 0 ? 0 : Math.round((completed / possible) * 100);
    const allDates = filteredLogs.filter((l) => l.completed || l.isFrozen).map((l) => l.date);

    let perfectDays = 0;
    if (selectedHabitId === "all" && habits.length > 0) {
      rangeDays.forEach((date) => {
        const completedHabitIds = new Set(logs.filter((l) => l.date === date && l.completed).map((l) => l.habitId));
        const habitsOnDate = habits.filter((h: any) => {
          if (!h.createdAt) return true;
          const createdDate = h.createdAt.toDate
            ? getLocalDateString(h.createdAt.toDate())
            : typeof h.createdAt === "string"
            ? h.createdAt.split("T")[0]
            : getLocalDateString(new Date(h.createdAt));
          return createdDate <= date;
        });
        const targetHabits = habitsOnDate.length > 0 ? habitsOnDate : habits;
        if (targetHabits.length > 0 && targetHabits.every((h: any) => completedHabitIds.has(h.id))) {
          perfectDays++;
        }
      });
    }

    const currentStreak = calculateStreak(allDates);
    const maxPossibleStreak = rangeDays.length;
    const streakScore = maxPossibleStreak > 0 ? Math.min(Math.round((currentStreak / maxPossibleStreak) * 100), 100) : 0;
    const perfectScore = rangeDays.length > 0 ? Math.round((perfectDays / rangeDays.length) * 100) : 0;
    const consistencyScore = Math.round(rate * 0.5 + streakScore * 0.3 + perfectScore * 0.2);

    return {
      completionRate: rate,
      currentStreak,
      bestStreak: calculateBestStreak(allDates, rangeDays),
      totalCompleted: completed,
      totalShielded: shielded,
      perfectDays,
      avgDaily: rangeDays.length > 0 ? (completed / rangeDays.length).toFixed(1) : "0.0",
      consistencyScore: Math.min(consistencyScore, 100),
      streakScore,
      perfectScore,
      totalPossible: possible,
    };
  }, [filteredHabits, filteredLogs, rangeDays, logs, habits, selectedHabitId]);

  /* Daily Trend + 7-Day Rolling Average */
  const trendData = useMemo(() => {
    const raw = rangeDays.map((d) => {
      const dateObj = new Date(d + "T00:00:00");
      const name =
        timeRange === "year"
          ? dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" })
          : dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const completed = filteredLogs.filter((l) => l.date === d && l.completed).length;
      const rateVal = filteredHabits.length > 0 ? Math.round((completed / filteredHabits.length) * 100) : 0;
      return { name, fullDate: d, completed, rate: rateVal, rollingAvg: 0 };
    });

    return raw.map((item, idx) => {
      const start = Math.max(0, idx - 6);
      const slice = raw.slice(start, idx + 1);
      const avg = slice.reduce((sum, s) => sum + s.completed, 0) / slice.length;
      return { ...item, rollingAvg: Math.round(avg * 10) / 10 };
    });
  }, [filteredLogs, rangeDays, timeRange, filteredHabits]);

  /* Weekly Rhythm (Mon - Sun) */
  const weeklyRhythmData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const rhythm = days.map((day) => ({ day, count: 0, avg: 0 }));
    const weeksCount = Math.max(1, Math.ceil(rangeDays.length / 7));
    filteredLogs.forEach((l) => {
      if (l.completed && rangeDays.includes(l.date)) {
        const jsDay = new Date(l.date + "T00:00:00").getDay();
        const monIdx = jsDay === 0 ? 6 : jsDay - 1;
        rhythm[monIdx].count += 1;
      }
    });
    rhythm.forEach((r) => (r.avg = Math.round((r.count / weeksCount) * 10) / 10));
    return rhythm;
  }, [filteredLogs, rangeDays]);

  /* Category Distribution */
  const categoryData = useMemo(() => {
    const map: Record<string, { name: string; completed: number; total: number; rate: number }> = {};
    habits.forEach((h) => {
      const cat = h.category || "General";
      if (!map[cat]) map[cat] = { name: cat, completed: 0, total: 0, rate: 0 };
      const done = logs.filter((l) => l.habitId === h.id && l.completed && rangeDays.includes(l.date)).length;
      map[cat].completed += done;
      map[cat].total += rangeDays.length;
    });
    return Object.values(map)
      .map((c) => ({ ...c, rate: c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0 }))
      .sort((a, b) => b.rate - a.rate);
  }, [habits, logs, rangeDays]);

  /* Time-of-Day Breakdown */
  const routineBlockData = useMemo(() => {
    const blocks = [
      { key: "morning", name: "Morning", count: 0 },
      { key: "afternoon", name: "Afternoon", count: 0 },
      { key: "evening", name: "Evening", count: 0 },
      { key: "anytime", name: "Anytime", count: 0 },
    ];
    filteredHabits.forEach((h) => {
      const key = h.timeOfDay || "anytime";
      const done = filteredLogs.filter((l) => l.habitId === h.id && l.completed && rangeDays.includes(l.date)).length;
      const target = blocks.find((b) => b.key === key) || blocks[3];
      target.count += done;
    });
    return blocks;
  }, [filteredHabits, filteredLogs, rangeDays]);

  /* Week-over-Week Comparison */
  const weekOverWeekData = useMemo(() => {
    const todayStr = getLocalDateString(new Date());
    const thisWeek = Array.from({ length: 7 }).map((_, i) => addDays(todayStr, i - 6));
    const lastWeek = Array.from({ length: 7 }).map((_, i) => addDays(todayStr, i - 13));

    return thisWeek.map((d, idx) => {
      const prevD = lastWeek[idx];
      const dayLabel = new Date(d + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" });
      return {
        day: dayLabel,
        thisWeek: filteredLogs.filter((l) => l.date === d && l.completed).length,
        lastWeek: filteredLogs.filter((l) => l.date === prevD && l.completed).length,
      };
    });
  }, [filteredLogs]);

  const habitBreakdown = useMemo(() => {
    return habits
      .map((h, idx) => {
        const hLogs = logs.filter((l) => l.habitId === h.id && rangeDays.includes(l.date));
        const done = hLogs.filter((l) => l.completed).length;
        return {
          id: h.id,
          name: h.name.length > 14 ? h.name.slice(0, 14) + "…" : h.name,
          fullName: h.name,
          category: h.category || "General",
          completed: done,
          percent: rangeDays.length > 0 ? Math.round((done / rangeDays.length) * 100) : 0,
          color: h.color || CHART_COLORS[idx % CHART_COLORS.length],
          streak: calculateStreak(logs.filter((l) => l.habitId === h.id && (l.completed || l.isFrozen)).map((l) => l.date)),
          bestStreak: calculateBestStreak(
            logs.filter((l) => l.habitId === h.id && (l.completed || l.isFrozen)).map((l) => l.date),
            rangeDays
          ),
        };
      })
      .sort((a, b) => b.percent - a.percent);
  }, [habits, logs, rangeDays]);

  const generatedInsights = useMemo(() => {
    const insights: { title: string; desc: string; type: "positive" | "warning" | "tip" }[] = [];

    const bestDay = [...weeklyRhythmData].sort((a, b) => b.count - a.count)[0];
    const lowestDay = [...weeklyRhythmData].sort((a, b) => a.count - b.count)[0];
    if (bestDay && bestDay.count > 0) {
      insights.push({
        title: `Strongest Day: ${bestDay.day}`,
        desc: `You average ${bestDay.avg} habit check-ins on ${bestDay.day}s—your highest-energy day of the week.`,
        type: "positive",
      });
    }
    if (lowestDay && bestDay && lowestDay.count < bestDay.count * 0.65) {
      insights.push({
        title: `Midweek / Weekend Dip: ${lowestDay.day}`,
        desc: `Check-ins drop on ${lowestDay.day}s. Keep a 2-minute version of your keystone habit ready or save a Streak Shield for ${lowestDay.day}.`,
        type: "warning",
      });
    }

    if (habitBreakdown.length > 0) {
      const topHabit = habitBreakdown[0];
      if (topHabit.percent >= 70) {
        insights.push({
          title: `Anchor Habit: "${topHabit.fullName}"`,
          desc: `At ${topHabit.percent}% consistency, this is your strongest anchor. Stack newer habits right after it.`,
          type: "positive",
        });
      }
      const lowestHabit = habitBreakdown[habitBreakdown.length - 1];
      if (lowestHabit && lowestHabit.percent < 40) {
        insights.push({
          title: `Make It Smaller: "${lowestHabit.fullName}"`,
          desc: `Currently at ${lowestHabit.percent}%. Shrinking the daily target to 2 minutes makes it easy to rebuild momentum.`,
          type: "tip",
        });
      }
    }

    if (stats.consistencyScore >= 75) {
      insights.push({
        title: "High-Consistency Rhythm",
        desc: `A score of ${stats.consistencyScore}/100 shows strong compounding momentum across your daily habits.`,
        type: "positive",
      });
    } else {
      insights.push({
        title: "1-Win-A-Day Strategy",
        desc: "Focus on checking off at least 1 morning habit before noon—morning momentum pulls the rest of your day forward.",
        type: "tip",
      });
    }

    return insights;
  }, [weeklyRhythmData, habitBreakdown, stats]);

  const exportCSV = useCallback(() => {
    const headers = ["Habit", "Date", "Completed", "Shielded"];
    const rows = logs.map((l) => {
      const habit = habits.find((h) => h.id === l.habitId);
      return `"${habit?.name || "Unknown"}","${l.date}","${l.completed}","${!!l.isFrozen}"`;
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ritualis-analytics-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [logs, habits]);

  const exportPDF = useCallback(() => {
    const pdf = new jsPDF("p", "mm", "a4");
    const w = pdf.internal.pageSize.getWidth();
    let y = 20;

    pdf.setFontSize(20);
    pdf.setFont("helvetica", "bold");
    pdf.text("Ritualis Habit Analytics Report", w / 2, y, { align: "center" });
    y += 8;
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(120);
    pdf.text(`Generated on ${new Date().toLocaleDateString("en-US", { dateStyle: "long" })}`, w / 2, y, {
      align: "center",
    });
    y += 14;

    pdf.setTextColor(0);
    pdf.setFontSize(13);
    pdf.setFont("helvetica", "bold");
    pdf.text("Executive Summary", 14, y);
    y += 8;
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");

    [
      `Completion Rate: ${stats.completionRate}%`,
      `Consistency Score: ${stats.consistencyScore}/100`,
      `Active Streak: ${stats.currentStreak} days (Best: ${stats.bestStreak} days)`,
      `Total Check-ins: ${stats.totalCompleted}`,
      `Perfect Days: ${stats.perfectDays}`,
    ].forEach((line) => {
      pdf.text(`• ${line}`, 16, y);
      y += 6;
    });

    y += 6;
    pdf.setFontSize(13);
    pdf.setFont("helvetica", "bold");
    pdf.text("Habit Breakdown", 14, y);
    y += 8;
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");

    habitBreakdown.slice(0, 15).forEach((h, i) => {
      if (y > 275) {
        pdf.addPage();
        y = 20;
      }
      pdf.text(`${i + 1}. ${h.fullName} — ${h.percent}% (${h.completed}d, streak ${h.streak}d)`, 16, y);
      y += 6;
    });

    pdf.save(`ritualis-report-${new Date().toISOString().split("T")[0]}.pdf`);
  }, [stats, habitBreakdown]);

  if (!user || loading) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] flex items-center justify-center">
        <div className="w-9 h-9 border-3 border-[#E54837]/20 border-t-[#E54837] dark:border-[#FF5C4A]/20 dark:border-t-[#FF5C4A] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] lg:pl-64 transition-colors">
      <TopNav />

      <main className="pt-18 lg:pt-8 pb-32 lg:pb-14 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto space-y-6">
        {/* ━━━━━ HEADER & CONTROLS ━━━━━ */}
        <header className="flex flex-col gap-4">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div>
              <span className="text-eyebrow text-[#E54837] dark:text-[#FF5C4A]">Habit Intelligence</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight mt-0.5 text-[#141416] dark:text-[#FAFAFA]">
                Analytics &amp; Rhythm
              </h1>
              <p className="text-[#52525B] dark:text-[#A1A1AA] text-xs sm:text-sm mt-0.5">
                Track rolling momentum, weekday dips, category balance, and long-term streaks.
              </p>
            </div>

            {/* Filter & Export Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-xl px-3 py-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#71717A]" />
                <select
                  className="bg-transparent text-xs font-bold outline-none cursor-pointer text-[#141416] dark:text-[#FAFAFA]"
                  value={selectedHabitId}
                  onChange={(e) => setSelectedHabitId(e.target.value)}
                >
                  <option value="all" className="dark:bg-[#111114]">All Habits ({habits.length})</option>
                  {habits.map((h) => (
                    <option key={h.id} value={h.id} className="dark:bg-[#111114]">
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex bg-white dark:bg-[#111114] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242A]">
                {[
                  { id: "7d", l: "7D" },
                  { id: "30d", l: "30D" },
                  { id: "90d", l: "90D" },
                  { id: "year", l: "1Y" },
                  { id: "custom", l: "Custom" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTimeRange(t.id as TimeRange)}
                    className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      timeRange === t.id
                        ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
                        : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                    }`}
                  >
                    {t.l}
                  </button>
                ))}
              </div>

              <button
                onClick={exportCSV}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#111114] hover:border-[#D99B26]/50 border border-[#E2DFD7] dark:border-[#24242A] text-[#141416] dark:text-[#FAFAFA] transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#D99B26] dark:text-[#F5B942]" />
                <span>CSV</span>
              </button>
              <button
                onClick={exportPDF}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#111114] hover:border-[#E54837]/50 border border-[#E2DFD7] dark:border-[#24242A] text-[#141416] dark:text-[#FAFAFA] transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A]" />
                <span>PDF</span>
              </button>
            </div>
          </div>

          {timeRange === "custom" && (
            <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-[#111114] p-3 rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] self-start">
              <span className="text-xs font-bold text-[#71717A]">Date Range:</span>
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-lg border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-2.5 py-1 text-xs font-semibold outline-none"
              />
              <span className="text-xs text-[#71717A]">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-lg border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-2.5 py-1 text-xs font-semibold outline-none"
              />
            </div>
          )}

          {/* Section Switcher Tabs */}
          <div className="flex bg-white dark:bg-[#111114] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242A] self-start">
            {[
              { id: "overview", label: "Charts & Rhythm" },
              { id: "habits", label: "Habit Deep-Dive" },
              { id: "insights", label: "Patterns & Coach" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
                    : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        {/* ━━━━━ 6 KPI TILES ━━━━━ */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: "Completion Rate", val: `${stats.completionRate}%`, accent: "text-[#E54837] dark:text-[#FF5C4A]", icon: <Target className="w-3.5 h-3.5" /> },
            { label: "Active Streak", val: `${stats.currentStreak}d`, accent: "text-[#D99B26] dark:text-[#F5B942]", icon: <Flame className="w-3.5 h-3.5" /> },
            { label: "Best Streak", val: `${stats.bestStreak}d`, accent: "text-[#141416] dark:text-[#FAFAFA]", icon: <Award className="w-3.5 h-3.5" /> },
            { label: "Daily Average", val: stats.avgDaily, accent: "text-[#E54837] dark:text-[#FF5C4A]", icon: <Activity className="w-3.5 h-3.5" /> },
            { label: "Total Check-Ins", val: String(stats.totalCompleted), accent: "text-[#141416] dark:text-[#FAFAFA]", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
            { label: "Perfect Days", val: `${stats.perfectDays}d`, accent: "text-[#D99B26] dark:text-[#F5B942]", icon: <Sparkles className="w-3.5 h-3.5" /> },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white dark:bg-[#111114] rounded-2xl p-4 border border-[#E2DFD7] dark:border-[#24242A] shadow-xs flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between text-[#71717A]">
                <span className="text-[10px] font-bold uppercase tracking-wider">{kpi.label}</span>
                {kpi.icon}
              </div>
              <div className={`text-2xl sm:text-3xl font-extrabold font-display font-numeric ${kpi.accent}`}>
                {kpi.val}
              </div>
            </div>
          ))}
        </section>

        {/* ━━━━━ TAB 1: OVERVIEW CHARTS & RHYTHM ━━━━━ */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            {/* Row 1: Consistency Gauge (4 cols) + Rolling Momentum Area/Line (8 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <ChartCard
                className="lg:col-span-4"
                title="Consistency Score"
                description="Weighted reliability index"
                icon={<ShieldCheck className="w-4 h-4" />}
              >
                <ConsistencyScoreGauge
                  score={stats.consistencyScore}
                  ratePart={stats.completionRate}
                  streakPart={stats.streakScore}
                  perfectPart={stats.perfectScore}
                />
              </ChartCard>

              <ChartCard
                className="lg:col-span-8"
                title="Daily Momentum & 7-Day Rolling Average"
                description="Completed habits per day with smoothed 7-day trend curve"
                badge="Area + Trend"
                icon={<TrendingUp className="w-4 h-4" />}
              >
                <div className="w-full h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={trendData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                      <defs>
                        <linearGradient id="vermilionArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#FF5C4A" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#FF5C4A" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#24242A" strokeOpacity={0.35} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} minTickGap={24} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} allowDecimals={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="completed"
                        name="Daily Done"
                        stroke="#FF5C4A"
                        strokeWidth={2}
                        fill="url(#vermilionArea)"
                      />
                      <Line
                        type="monotone"
                        dataKey="rollingAvg"
                        name="7d Avg"
                        stroke="#F5B942"
                        strokeWidth={2.5}
                        dot={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>

            {/* Row 2: Weekday Rhythm (4 cols) + Daily Rate % Curve (4 cols) + Routine Time Blocks (4 cols) */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              <ChartCard
                title="Weekday Rhythm"
                description="Total completions by day of week"
                icon={<Calendar className="w-4 h-4" />}
              >
                <div className="w-full h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyRhythmData} margin={{ top: 8, right: 8, left: -26, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#24242A" strokeOpacity={0.35} />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} allowDecimals={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="count" name="Completions" fill="#FF5C4A" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>

              <ChartCard
                title="Execution Rate Curve"
                description="Daily percentage of scheduled habits"
                icon={<Zap className="w-4 h-4" />}
              >
                <div className="w-full h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -26, bottom: 0 }}>
                      <defs>
                        <linearGradient id="champagneArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F5B942" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#F5B942" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#24242A" strokeOpacity={0.35} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} minTickGap={26} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} domain={[0, 100]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="rate"
                        name="Rate %"
                        stroke="#F5B942"
                        strokeWidth={2.5}
                        fill="url(#champagneArea)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>

              <ChartCard
                title="Routine Block Volume"
                description="Completions across Morning, Noon & Night"
                icon={<BarChart2 className="w-4 h-4" />}
              >
                <div className="w-full h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={routineBlockData} margin={{ top: 8, right: 8, left: -26, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#24242A" strokeOpacity={0.35} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} allowDecimals={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="count" name="Completed" radius={[6, 6, 0, 0]}>
                        {routineBlockData.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>

            {/* Row 3: 16-Week Calendar Heatmap (6 cols) + Week-over-Week Comparison (6 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <ChartCard
                className="lg:col-span-6"
                title="16-Week Activity Matrix"
                description="Structured 7-day calendar density across all habits"
                icon={<Layers className="w-4 h-4" />}
              >
                <ActivityCalendarMatrix logs={logs} habits={filteredHabits} />
              </ChartCard>

              <ChartCard
                className="lg:col-span-6"
                title="This Week vs Last Week"
                description="Direct 7-day momentum comparison"
                icon={<Activity className="w-4 h-4" />}
              >
                <div className="w-full h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weekOverWeekData} margin={{ top: 8, right: 8, left: -26, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#24242A" strokeOpacity={0.35} />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} allowDecimals={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="lastWeek" name="Last Week" fill="#52525B" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="thisWeek" name="This Week" fill="#FF5C4A" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>
          </div>
        )}

        {/* ━━━━━ TAB 2: HABIT DEEP-DIVE ━━━━━ */}
        {activeTab === "habits" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <ChartCard
                title="Completion Share"
                description="Proportion of check-ins by habit"
                icon={<PieIcon className="w-4 h-4" />}
              >
                <div className="w-full h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={habitBreakdown.filter((h) => h.completed > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={86}
                        paddingAngle={3}
                        dataKey="completed"
                        stroke="none"
                      >
                        {habitBreakdown
                          .filter((h) => h.completed > 0)
                          .map((e, i) => (
                            <Cell key={i} fill={e.color} />
                          ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>

              <ChartCard
                title="Category Consistency"
                description="Average completion rate per category"
                icon={<Target className="w-4 h-4" />}
              >
                <div className="w-full h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 16, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#24242A" strokeOpacity={0.35} />
                      <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "#71717A", fontSize: 10 }} />
                      <YAxis type="category" dataKey="name" width={78} axisLine={false} tickLine={false} tick={{ fill: "#A1A1AA", fontSize: 10 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="rate" name="Rate %" fill="#F5B942" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>

              <ChartCard
                title="Habit Balance Radar"
                description="Symmetry across top 6 habits"
                icon={<Award className="w-4 h-4" />}
              >
                <div className="w-full h-[240px]">
                  {habitBreakdown.length >= 3 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="68%" data={habitBreakdown.slice(0, 6)}>
                        <PolarGrid stroke="#24242A" />
                        <PolarAngleAxis dataKey="name" tick={{ fill: "#A1A1AA", fontSize: 10, fontWeight: 700 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar name="Rate %" dataKey="percent" stroke="#FF5C4A" strokeWidth={2} fill="#FF5C4A" fillOpacity={0.25} />
                        <Tooltip content={<CustomTooltip />} />
                      </RadarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-[#71717A] text-center px-4">
                      Add at least 3 habits to unlock the Habit Balance Radar chart.
                    </div>
                  )}
                </div>
              </ChartCard>
            </div>

            {/* Leaderboard Table */}
            <div className="bg-white dark:bg-[#111114] rounded-3xl border border-[#E2DFD7] dark:border-[#24242A] overflow-hidden shadow-xs">
              <div className="p-5 border-b border-[#E2DFD7] dark:border-[#24242A] flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#141416] dark:text-[#FAFAFA]">Habit Leaderboard</h3>
                <span className="text-xs text-[#71717A] font-semibold">{habitBreakdown.length} total habits</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-[#FAF9F6] dark:bg-[#151519] text-[10px] uppercase font-bold text-[#71717A] border-b border-[#E2DFD7] dark:border-[#24242A]">
                      <th className="px-5 py-3">Rank</th>
                      <th className="px-5 py-3">Habit</th>
                      <th className="px-5 py-3">Rate</th>
                      <th className="px-5 py-3">Check-Ins</th>
                      <th className="px-5 py-3">Current Streak</th>
                      <th className="px-5 py-3">Best Streak</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2DFD7]/60 dark:divide-[#24242A] text-xs">
                    {habitBreakdown.map((h, i) => (
                      <tr key={h.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#151519]/70 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-[#71717A] font-numeric">#{i + 1}</td>
                        <td className="px-5 py-3.5 font-bold text-[#141416] dark:text-[#FAFAFA]">
                          <div className="flex items-center gap-2.5">
                            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: h.color }} />
                            <span>{h.fullName}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold font-numeric w-9">{h.percent}%</span>
                            <div className="w-20 h-1.5 bg-[#ECEAE4] dark:bg-[#1A1A20] rounded-full overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${h.percent}%`, backgroundColor: h.color }} />
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-[#52525B] dark:text-[#A1A1AA] font-numeric">
                          {h.completed} / {rangeDays.length}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1 font-bold text-[#E54837] dark:text-[#FF5C4A] font-numeric">
                            <Flame className="w-3 h-3 fill-current" />
                            {h.streak}d
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-bold text-[#D99B26] dark:text-[#F5B942] font-numeric">
                          {h.bestStreak}d
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ━━━━━ TAB 3: PATTERNS & COACH ━━━━━ */}
        {activeTab === "insights" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {generatedInsights.map((item, idx) => (
              <div
                key={idx}
                className={`p-5 rounded-3xl border shadow-xs space-y-2 ${
                  item.type === "positive"
                    ? "bg-[#E54837]/[0.06] dark:bg-[#FF5C4A]/[0.08] border-[#E54837]/25 dark:border-[#FF5C4A]/25"
                    : item.type === "warning"
                    ? "bg-[#D99B26]/[0.07] dark:bg-[#F5B942]/[0.08] border-[#D99B26]/25 dark:border-[#F5B942]/25"
                    : "bg-white dark:bg-[#111114] border-[#E2DFD7] dark:border-[#24242A]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Sparkles
                    className={`w-4 h-4 ${
                      item.type === "positive"
                        ? "text-[#E54837] dark:text-[#FF5C4A]"
                        : item.type === "warning"
                        ? "text-[#D99B26] dark:text-[#F5B942]"
                        : "text-[#71717A]"
                    }`}
                  />
                  <h3 className="font-bold text-sm text-[#141416] dark:text-[#FAFAFA]">{item.title}</h3>
                </div>
                <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
