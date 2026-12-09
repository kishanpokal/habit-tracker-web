"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import TopNav from "@/components/TopNav";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { clearFirestorePermissionError, reportFirestoreError } from "@/lib/firestoreError";
import { useEffect, useMemo, useState, useCallback } from "react";
import AnalyticsHero from "@/components/analytics/AnalyticsHero";
import type { HabitBreakdownItem } from "@/components/analytics/HabitDeepDiveTab";
import type { CoachInsight } from "@/components/analytics/CoachForecastsTab";
import {
  CHART_COLORS,
  Habit,
  HabitLog,
  TimeRange,
  addDays,
  calculateBestStreak,
  calculateStreak,
  generateCustomDateRange,
  generateDateRange,
  getLocalDateString,
} from "@/components/analytics/types";

function SkeletonPlate({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 sm:p-6 min-h-[280px] flex flex-col justify-between ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#E3EAF2] dark:bg-[#1D2437]" />
        <div className="space-y-1.5 flex-1 max-w-[220px]">
          <div className="h-4 rounded bg-[#E3EAF2] dark:bg-[#1D2437]" />
          <div className="h-3 w-3/4 rounded bg-[#EEF3F8] dark:bg-[#121726]" />
        </div>
      </div>
      <div className="mt-4 flex-1 min-h-[200px] rounded-lg bg-[#F7FAFD] dark:bg-[#121726] border border-[#111524]/10 dark:border-[#F3F6FA]/10" />
    </div>
  );
}

function TabChartsSkeleton({ variant }: { variant: "overview" | "habits" | "insights" }) {
  if (variant === "overview") {
    return (
      <div className="space-y-5" aria-busy="true" aria-label="Loading overview charts">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SkeletonPlate className="lg:col-span-4 min-h-[360px]" />
          <SkeletonPlate className="lg:col-span-8 min-h-[360px]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
          <SkeletonPlate className="xl:col-span-4 min-h-[300px]" />
          <SkeletonPlate className="xl:col-span-5 min-h-[300px]" />
          <SkeletonPlate className="xl:col-span-3 min-h-[300px]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SkeletonPlate className="lg:col-span-6 min-h-[300px]" />
          <SkeletonPlate className="lg:col-span-6 min-h-[300px]" />
        </div>
      </div>
    );
  }

  if (variant === "habits") {
    return (
      <div className="space-y-5" aria-busy="true" aria-label="Loading habit charts">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SkeletonPlate className="lg:col-span-3 min-h-[340px]" />
          <SkeletonPlate className="lg:col-span-5 min-h-[340px]" />
          <SkeletonPlate className="lg:col-span-4 min-h-[340px]" />
        </div>
        <SkeletonPlate className="min-h-[340px]" />
        <SkeletonPlate className="min-h-[280px]" />
      </div>
    );
  }

  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading forecast charts">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <SkeletonPlate className="lg:col-span-8 min-h-[360px]" />
        <SkeletonPlate className="lg:col-span-4 min-h-[360px]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SkeletonPlate className="min-h-[280px]" />
        <SkeletonPlate className="min-h-[280px]" />
      </div>
    </div>
  );
}

const OverviewGraphsTab = dynamic(
  () => import("@/components/analytics/OverviewGraphsTab"),
  {
    ssr: false,
    loading: () => <TabChartsSkeleton variant="overview" />,
  }
);

const HabitDeepDiveTab = dynamic(
  () => import("@/components/analytics/HabitDeepDiveTab"),
  {
    ssr: false,
    loading: () => <TabChartsSkeleton variant="habits" />,
  }
);

const CoachForecastsTab = dynamic(
  () => import("@/components/analytics/CoachForecastsTab"),
  {
    ssr: false,
    loading: () => <TabChartsSkeleton variant="insights" />,
  }
);

export default function AdvancedAnalyticsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [selectedHabitId, setSelectedHabitId] = useState("all");
  const [activeTab, setActiveTab] = useState<"overview" | "habits" | "insights">("overview");

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    const unH = onSnapshot(
      collection(db, "users", user.uid, "habits"),
      (s) => {
        clearFirestorePermissionError();
        const items = s.docs
          .map((d) => ({
            id: d.id,
            name: d.data().name || "",
            color: d.data().color,
            category: d.data().category,
            timeOfDay: d.data().timeOfDay,
            habitType: d.data().habitType,
            costPerDay: d.data().costPerDay,
            isArchived: !!d.data().isArchived,
            createdAt: d.data().createdAt,
          }))
          .filter((h) => !h.isArchived);
        setHabits(items);
      },
      (err) => {
        reportFirestoreError("analytics habits listener", err);
        setLoading(false);
      }
    );
    const unL = onSnapshot(
      collection(db, "users", user.uid, "habitLogs"),
      (s) => {
        clearFirestorePermissionError();
        setLogs(s.docs.map((d) => d.data() as HabitLog));
        setLoading(false);
      },
      (err) => {
        reportFirestoreError("analytics habitLogs listener", err);
        setLoading(false);
      }
    );
    return () => {
      unH();
      unL();
    };
  }, [user]);

  const rangeDays = useMemo(() => {
    if (timeRange === "custom" && customStart && customEnd && customStart <= customEnd) {
      return generateCustomDateRange(customStart, customEnd);
    }
    const map: Record<TimeRange, number> = {
      "7d": 7,
      "30d": 30,
      "90d": 90,
      year: 365,
      custom: 30,
    };
    return generateDateRange(map[timeRange]);
  }, [timeRange, customStart, customEnd]);

  const rangeSet = useMemo(() => new Set(rangeDays), [rangeDays]);

  const rangeLabel = useMemo(() => {
    if (rangeDays.length === 0) return "";
    const fmt = (d: string) =>
      new Date(d + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    return `${fmt(rangeDays[0])} - ${fmt(rangeDays[rangeDays.length - 1])} (${rangeDays.length}d)`;
  }, [rangeDays]);

  const filteredHabits = useMemo(
    () => (selectedHabitId === "all" ? habits : habits.filter((h) => h.id === selectedHabitId)),
    [habits, selectedHabitId]
  );

  const filteredLogs = useMemo(
    () => (selectedHabitId === "all" ? logs : logs.filter((l) => l.habitId === selectedHabitId)),
    [logs, selectedHabitId]
  );

  /* Core KPI Stats + Prior-Period Delta */
  const stats = useMemo(() => {
    const possible = filteredHabits.length * rangeDays.length;
    const completed = filteredLogs.filter((l) => l.completed && rangeSet.has(l.date)).length;
    const shielded = filteredLogs.filter((l) => l.isFrozen && rangeSet.has(l.date)).length;
    const rate = possible === 0 ? 0 : Math.round((completed / possible) * 100);

    // Prior period comparison (same length immediately before rangeDays[0])
    const prevLen = rangeDays.length;
    const prevSet = new Set(
      rangeDays.length > 0
        ? Array.from({ length: prevLen }, (_, i) => addDays(rangeDays[0], -(prevLen - i)))
        : []
    );
    const prevCompleted = filteredLogs.filter((l) => l.completed && prevSet.has(l.date)).length;
    const prevRate = possible === 0 ? 0 : Math.round((prevCompleted / possible) * 100);
    const rateDelta = prevCompleted > 0 || completed > 0 ? rate - prevRate : 0;

    const allDates = filteredLogs.filter((l) => l.completed || l.isFrozen).map((l) => l.date);

    let perfectDays = 0;
    if (selectedHabitId === "all" && habits.length > 0) {
      rangeDays.forEach((date) => {
        const completedHabitIds = new Set(
          logs.filter((l) => l.date === date && l.completed).map((l) => l.habitId)
        );
        const habitsOnDate = habits.filter((h) => {
          if (!h.createdAt) return true;
          const createdObj = h.createdAt as { toDate?: () => Date };
          const createdDate = createdObj.toDate
            ? getLocalDateString(createdObj.toDate())
            : typeof h.createdAt === "string"
            ? h.createdAt.split("T")[0]
            : getLocalDateString(new Date(h.createdAt as string | number));
          return createdDate <= date;
        });
        const targetHabits = habitsOnDate.length > 0 ? habitsOnDate : habits;
        if (targetHabits.length > 0 && targetHabits.every((h) => completedHabitIds.has(h.id))) {
          perfectDays++;
        }
      });
    }

    const currentStreak = calculateStreak(allDates);
    const maxPossibleStreak = rangeDays.length;
    const streakScore =
      maxPossibleStreak > 0
        ? Math.min(Math.round((currentStreak / maxPossibleStreak) * 100), 100)
        : 0;
    const perfectScore =
      rangeDays.length > 0 ? Math.round((perfectDays / rangeDays.length) * 100) : 0;
    const consistencyScore = Math.round(rate * 0.5 + streakScore * 0.3 + perfectScore * 0.2);

    return {
      completionRate: rate,
      rateDelta,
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
  }, [filteredHabits, filteredLogs, rangeDays, rangeSet, logs, habits, selectedHabitId]);

  /* Daily Trend + 7-Day Rolling Average + Cumulative Curve */
  const trendData = useMemo(() => {
    const raw = rangeDays.map((d) => {
      const dateObj = new Date(d + "T00:00:00");
      const name = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const completed = filteredLogs.filter((l) => l.date === d && l.completed).length;
      const rateVal =
        filteredHabits.length > 0 ? Math.round((completed / filteredHabits.length) * 100) : 0;
      return { name, fullDate: d, completed, rate: rateVal, rollingAvg: 0, cumulative: 0 };
    });

    let running = 0;
    return raw.map((item, idx) => {
      running += item.completed;
      const start = Math.max(0, idx - 6);
      const slice = raw.slice(start, idx + 1);
      const avg = slice.reduce((sum, s) => sum + s.completed, 0) / slice.length;
      return {
        ...item,
        rollingAvg: Math.round(avg * 10) / 10,
        cumulative: running,
      };
    });
  }, [filteredLogs, rangeDays, filteredHabits]);

  /* Weekday Rhythm (Mon - Sun) */
  const weeklyRhythmData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const rhythm = days.map((day) => ({ day, count: 0, avg: 0 }));
    const weeksCount = Math.max(1, Math.ceil(rangeDays.length / 7));
    filteredLogs.forEach((l) => {
      if (l.completed && rangeSet.has(l.date)) {
        const jsDay = new Date(l.date + "T00:00:00").getDay();
        const monIdx = jsDay === 0 ? 6 : jsDay - 1;
        rhythm[monIdx].count += 1;
      }
    });
    rhythm.forEach((r) => (r.avg = Math.round((r.count / weeksCount) * 10) / 10));
    return rhythm;
  }, [filteredLogs, rangeDays.length, rangeSet]);

  /* Weekly Cohort Trajectory */
  const weeklyCohortData = useMemo(() => {
    const cohorts: { week: string; completed: number; rate: number }[] = [];
    for (let i = 0; i < rangeDays.length; i += 7) {
      const slice = rangeDays.slice(i, i + 7);
      const sliceSet = new Set(slice);
      const done = filteredLogs.filter((l) => l.completed && sliceSet.has(l.date)).length;
      const possible = filteredHabits.length * slice.length;
      const rate = possible > 0 ? Math.round((done / possible) * 100) : 0;
      const startDate = new Date(slice[0] + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      cohorts.push({
        week: rangeDays.length <= 14 ? startDate : `W${Math.floor(i / 7) + 1}`,
        completed: done,
        rate,
      });
    }
    return cohorts.slice(-12);
  }, [rangeDays, filteredLogs, filteredHabits.length]);

  /* 14-Day Routine Stack Flow */
  const routineStack14Data = useMemo(() => {
    const last14 = generateDateRange(14);
    const habitTimeMap = new Map<string, string>();
    filteredHabits.forEach((h) => habitTimeMap.set(h.id, h.timeOfDay || "anytime"));

    return last14.map((d) => {
      const counts = { morning: 0, afternoon: 0, evening: 0, anytime: 0 };
      filteredLogs.forEach((l) => {
        if (l.completed && l.date === d) {
          const t = habitTimeMap.get(l.habitId) || "anytime";
          if (t === "morning") counts.morning++;
          else if (t === "afternoon") counts.afternoon++;
          else if (t === "evening") counts.evening++;
          else counts.anytime++;
        }
      });
      const label = new Date(d + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      return { name: label, ...counts };
    });
  }, [filteredHabits, filteredLogs]);

  /* Category Distribution */
  const categoryData = useMemo(() => {
    const map: Record<string, { name: string; completed: number; total: number; rate: number }> = {};
    habits.forEach((h) => {
      const cat = h.category || "General";
      if (!map[cat]) map[cat] = { name: cat, completed: 0, total: 0, rate: 0 };
      const done = logs.filter(
        (l) => l.habitId === h.id && l.completed && rangeSet.has(l.date)
      ).length;
      map[cat].completed += done;
      map[cat].total += rangeDays.length;
    });
    return Object.values(map)
      .map((c) => ({ ...c, rate: c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0 }))
      .sort((a, b) => b.rate - a.rate);
  }, [habits, logs, rangeDays.length, rangeSet]);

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

  /* Habit Breakdown Leaderboard */
  const habitBreakdown: HabitBreakdownItem[] = useMemo(() => {
    return habits
      .map((h, idx) => {
        const hLogs = logs.filter((l) => l.habitId === h.id && rangeSet.has(l.date));
        const done = hLogs.filter((l) => l.completed).length;
        const satisfiedDates = logs
          .filter((l) => l.habitId === h.id && (l.completed || l.isFrozen))
          .map((l) => l.date);
        return {
          id: h.id,
          name: h.name.length > 14 ? h.name.slice(0, 14) + "..." : h.name,
          fullName: h.name,
          category: h.category || "General",
          timeOfDay: h.timeOfDay || "anytime",
          completed: done,
          percent: rangeDays.length > 0 ? Math.round((done / rangeDays.length) * 100) : 0,
          color: h.color || CHART_COLORS[idx % CHART_COLORS.length],
          streak: calculateStreak(satisfiedDates),
          bestStreak: calculateBestStreak(satisfiedDates, rangeDays),
        };
      })
      .sort((a, b) => b.percent - a.percent);
  }, [habits, logs, rangeDays, rangeSet]);

  /* Forecast & Coaching Calculations */
  const forecastInfo = useMemo(() => {
    const totalAllTimeCompleted = filteredLogs.filter((l) => l.completed).length;
    const dailyPace = rangeDays.length > 0 ? stats.totalCompleted / rangeDays.length : 0;

    // Build 14-day past cumulative + 30-day projection
    const past14 = generateDateRange(14);
    const pastCounts = past14.map((d) => filteredLogs.filter((l) => l.date === d && l.completed).length);
    const pastSum = pastCounts.reduce((a, b) => a + b, 0);
    let running = Math.max(0, totalAllTimeCompleted - pastSum);

    const points: {
      label: string;
      actual?: number;
      steady?: number;
      stretch?: number;
    }[] = [];

    past14.forEach((d, idx) => {
      running += pastCounts[idx];
      const lbl = new Date(d + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const isLastActual = idx === past14.length - 1;
      points.push({
        label: lbl,
        actual: running,
        ...(isLastActual ? { steady: running, stretch: running } : {}),
      });
    });

    const baseVal = running;
    const todayStr = getLocalDateString(new Date());
    const effectivePace = Math.max(dailyPace, filteredHabits.length > 0 ? 0.5 : 0);

    for (let f = 3; f <= 30; f += 3) {
      const fDate = addDays(todayStr, f);
      const lbl = new Date(fDate + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      points.push({
        label: lbl,
        steady: Math.round(baseVal + effectivePace * f),
        stretch: Math.round(baseVal + effectivePace * 1.2 * f),
      });
    }

    const milestones = [25, 50, 100, 250, 500, 1000, 2500, 5000];
    const nextMilestone =
      milestones.find((m) => m > totalAllTimeCompleted) || totalAllTimeCompleted + 500;
    const projectedTotal30d = Math.round(baseVal + effectivePace * 30);

    // Weekday vs Weekend average per day
    const wdDays = weeklyRhythmData.slice(0, 5);
    const weDays = weeklyRhythmData.slice(5);
    const wdSum = wdDays.reduce((s, d) => s + d.avg, 0);
    const weSum = weDays.reduce((s, d) => s + d.avg, 0);
    const wdAvg = Math.round((wdSum / 5) * 10) / 10;
    const weAvg = Math.round((weSum / 2) * 10) / 10;
    const totalW = wdAvg + weAvg || 1;
    const weekdayVsWeekend = [
      { group: "Weekdays (Mon-Fri)", avgPerDay: wdAvg, sharePct: Math.round((wdAvg / totalW) * 100) },
      { group: "Weekends (Sat-Sun)", avgPerDay: weAvg, sharePct: Math.round((weAvg / totalW) * 100) },
    ];

    // Time-block consistency efficiency
    const blockMeta = [
      { key: "morning", label: "Morning", color: "#C53024" },
      { key: "afternoon", label: "Afternoon", color: "#B45309" },
      { key: "evening", label: "Evening", color: "#1E449E" },
      { key: "anytime", label: "Anytime", color: "#0F766E" },
    ];
    const routineEfficiency = blockMeta
      .map((b) => {
        const blockHabits = filteredHabits.filter((h) => (h.timeOfDay || "anytime") === b.key);
        if (blockHabits.length === 0) return null;
        const done = blockHabits.reduce(
          (sum, h) =>
            sum +
            filteredLogs.filter((l) => l.habitId === h.id && l.completed && rangeSet.has(l.date))
              .length,
          0
        );
        const possible = blockHabits.length * rangeDays.length;
        return {
          block: b.label,
          completed: done,
          ratePct: possible > 0 ? Math.round((done / possible) * 100) : 0,
          color: b.color,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return {
      forecastData: points,
      nextMilestone,
      projectedTotal30d,
      dailyPace,
      weekdayVsWeekend,
      routineEfficiency,
    };
  }, [filteredLogs, filteredHabits, rangeDays.length, rangeSet, stats.totalCompleted, weeklyRhythmData]);

  /* Coaching Insights */
  const generatedInsights: CoachInsight[] = useMemo(() => {
    const insights: CoachInsight[] = [];

    const bestDay = [...weeklyRhythmData].sort((a, b) => b.count - a.count)[0];
    const lowestDay = [...weeklyRhythmData].sort((a, b) => a.count - b.count)[0];
    if (bestDay && bestDay.count > 0) {
      insights.push({
        title: `Strongest Day: ${bestDay.day}`,
        desc: `You average ${bestDay.avg} habit check-ins on ${bestDay.day}s, your highest-energy rhythm day.`,
        type: "positive",
      });
    }
    if (lowestDay && bestDay && lowestDay.count < bestDay.count * 0.65) {
      insights.push({
        title: `Friction Dip on ${lowestDay.day}s`,
        desc: `Check-ins drop on ${lowestDay.day}s. Keep a 2-minute version of your keystone habit ready or reserve a Streak Shield.`,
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
      if (lowestHabit && lowestHabit.percent < 45) {
        insights.push({
          title: `Shrink Target: "${lowestHabit.fullName}"`,
          desc: `Currently at ${lowestHabit.percent}%. Lowering friction to a smaller daily threshold makes rebuilding the streak sustainable.`,
          type: "tip",
        });
      }
    }

    if (stats.consistencyScore >= 75) {
      insights.push({
        title: "Compounding Momentum Locked",
        desc: `An index of ${stats.consistencyScore}/100 reflects durable daily discipline across your active routine.`,
        type: "positive",
      });
    } else {
      insights.push({
        title: "1-Win-A-Day Strategy",
        desc: "Focus on checking off at least 1 morning habit before noon: morning momentum pulls the rest of your day forward.",
        type: "tip",
      });
    }

    return insights;
  }, [weeklyRhythmData, habitBreakdown, stats.consistencyScore]);

  /* Exports */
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

  const exportPDF = useCallback(async () => {
    const { default: jsPDF } = await import("jspdf");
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
    pdf.text(
      `Generated on ${new Date().toLocaleDateString("en-US", { dateStyle: "long" })}`,
      w / 2,
      y,
      { align: "center" }
    );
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
      pdf.text(`- ${line}`, 16, y);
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
      pdf.text(
        `${i + 1}. ${h.fullName}: ${h.percent}% (${h.completed}d, streak ${h.streak}d)`,
        16,
        y
      );
      y += 6;
    });

    pdf.save(`ritualis-report-${new Date().toISOString().split("T")[0]}.pdf`);
  }, [stats, habitBreakdown]);

  if (authLoading || (!user && typeof window !== "undefined") || loading) {
    return (
      <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-[#1E449E] dark:border-[#6B94FF] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] lg:pl-64">
      <TopNav />

      <main className="pt-20 lg:pt-8 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6 overflow-x-hidden">
        <AnalyticsHero
          habits={habits}
          selectedHabitId={selectedHabitId}
          onSelectHabitId={setSelectedHabitId}
          timeRange={timeRange}
          onSelectTimeRange={setTimeRange}
          customStart={customStart}
          customEnd={customEnd}
          onChangeCustomStart={setCustomStart}
          onChangeCustomEnd={setCustomEnd}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          rangeLabel={rangeLabel}
          stats={stats}
          onExportCSV={exportCSV}
          onExportPDF={exportPDF}
        />

        {activeTab === "overview" && (
          <OverviewGraphsTab
            habits={filteredHabits}
            logs={filteredLogs}
            stats={stats}
            trendData={trendData}
            weeklyRhythmData={weeklyRhythmData}
            weeklyCohortData={weeklyCohortData}
            weekOverWeekData={weekOverWeekData}
            routineStack14Data={routineStack14Data}
          />
        )}

        {activeTab === "habits" && (
          <HabitDeepDiveTab
            habitBreakdown={habitBreakdown}
            categoryData={categoryData}
            rangeLength={rangeDays.length}
            selectedHabitId={selectedHabitId}
            onSelectHabit={setSelectedHabitId}
          />
        )}

        {activeTab === "insights" && (
          <CoachForecastsTab
            forecastData={forecastInfo.forecastData}
            nextMilestone={forecastInfo.nextMilestone}
            projectedTotal30d={forecastInfo.projectedTotal30d}
            dailyPace={forecastInfo.dailyPace}
            weekdayVsWeekend={forecastInfo.weekdayVsWeekend}
            routineEfficiency={forecastInfo.routineEfficiency}
            insights={generatedInsights}
          />
        )}
      </main>
    </div>
  );
}
