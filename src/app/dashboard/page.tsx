"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import TopNav from "@/components/TopNav";
import AddHabitModal from "@/components/AddHabitModal";
import HabitTemplateModal from "@/components/HabitTemplateModal";
import HabitNoteModal from "@/components/HabitNoteModal";
import StreakShareModal from "@/components/StreakShareModal";
import WeeklyReviewModal from "@/components/WeeklyReviewModal";
import { useToast } from "@/components/Toast";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { soundFX } from "@/lib/soundEffects";
import { triggerConfetti } from "@/lib/confetti";
import Link from "next/link";
import {
  Plus,
  Flame,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Layers,
  SlidersHorizontal,
  Sun,
  Sunset,
  Moon,
  Clock,
  Shield,
  FileText,
  Share2,
  Trophy,
  Minus,
  CheckCheck,
  Timer,
  BookOpen,
  CalendarDays,
  LayoutList,
  Grid3X3,
} from "lucide-react";

/* ------------------ Types ------------------ */
type HabitType = "boolean" | "numeric" | "negative";
type TimeOfDay = "anytime" | "morning" | "afternoon" | "evening";

type Habit = {
  id: string;
  name: string;
  color: string;
  category?: string;
  habitType?: HabitType;
  targetValue?: number;
  unit?: string;
  costPerDay?: number;
  timeOfDay?: TimeOfDay;
};

type LogDetail = {
  completed: boolean;
  value?: number;
  note?: string;
  isFrozen?: boolean;
};

type HabitLogMap = {
  [habitId: string]: Set<string>;
};

type BoardMode = "board" | "week" | "heatmap";

/* ------------------ Helpers ------------------ */
const getLocalDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getToday = () => getLocalDateString(new Date());

const addDays = (dateStr: string, days: number) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + days);
  return getLocalDateString(d);
};

const getWeekDateRange = (dateStr: string) => {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  const dayOfWeek = d.getDay() || 7;
  d.setDate(d.getDate() - dayOfWeek + 1);
  const mondayStr = getLocalDateString(d);
  return Array.from({ length: 7 }).map((_, i) => addDays(mondayStr, i));
};

const formatDate = (date: string) => {
  const d = new Date(date + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};

const formatFullDay = (date: string) => {
  const d = new Date(date + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
};

const getDayName = (date: string) => {
  const d = new Date(date + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short" });
};

const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

// Build a clean 7-row (Mon–Sun) x N-week matrix ending on endDate
function buildCalendarWeeks(endDate: string, numWeeks: number) {
  const endWeek = getWeekDateRange(endDate);
  const currentMonday = endWeek[0];
  const weeks: string[][] = [];
  for (let w = numWeeks - 1; w >= 0; w--) {
    const monday = addDays(currentMonday, -w * 7);
    weeks.push(Array.from({ length: 7 }).map((_, d) => addDays(monday, d)));
  }
  return weeks;
}

/* ------------------ Component ------------------ */
export default function DashboardPage() {
  const { user, loading } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  // Modals
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showWeeklyReview, setShowWeeklyReview] = useState(false);
  const [activeNoteHabit, setActiveNoteHabit] = useState<{ id: string; name: string; note?: string } | null>(null);
  const [activeShareHabit, setActiveShareHabit] = useState<{ name: string; streak: number } | null>(null);

  // Data
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completedLogs, setCompletedLogs] = useState<HabitLogMap>({});
  const [frozenLogs, setFrozenLogs] = useState<HabitLogMap>({});
  const [logDetails, setLogDetails] = useState<{ [key: string]: LogDetail }>({});

  // UI State
  const [boardMode, setBoardMode] = useState<BoardMode>("board");
  const [activeRoutine, setActiveRoutine] = useState<"all" | TimeOfDay>("all");
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [weekAnchor, setWeekAnchor] = useState(getToday());

  const today = useMemo(getToday, []);
  const [availableShields, setAvailableShields] = useState(2);

  /* ------------------ Date Ranges ------------------ */
  const weekDates = useMemo(() => getWeekDateRange(weekAnchor), [weekAnchor]);

  // 14-day aligned timeline ending on selectedDate
  const chain14Days = useMemo(
    () => Array.from({ length: 14 }).map((_, i) => addDays(selectedDate, i - 13)),
    [selectedDate]
  );

  // 13-week (91-day) structured calendar matrix ending today
  const calendarWeeks13 = useMemo(() => buildCalendarWeeks(today, 13), [today]);

  /* ------------------ Auth & Firestore Sync ------------------ */
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      query(collection(db, "users", user.uid, "habits"), orderBy("createdAt", "asc")),
      (snap) =>
        setHabits(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Habit, "id">) })))
    );
  }, [user]);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(collection(db, "users", user.uid, "habitLogs"), (snap) => {
      const cMap: HabitLogMap = {};
      const fMap: HabitLogMap = {};
      const dMap: { [key: string]: LogDetail } = {};

      const currentWeekSet = new Set(getWeekDateRange(getToday()));
      let usedFreezesThisWeek = 0;

      snap.docs.forEach((d) => {
        const data = d.data();
        const key = `${data.habitId}_${data.date}`;
        dMap[key] = {
          completed: !!data.completed,
          value: data.value,
          note: data.note,
          isFrozen: !!data.isFrozen,
        };

        if (data.completed) {
          if (!cMap[data.habitId]) cMap[data.habitId] = new Set();
          cMap[data.habitId].add(data.date);
        }

        if (data.isFrozen) {
          if (!fMap[data.habitId]) fMap[data.habitId] = new Set();
          fMap[data.habitId].add(data.date);
          if (currentWeekSet.has(data.date)) {
            usedFreezesThisWeek++;
          }
        }
      });

      setCompletedLogs(cMap);
      setFrozenLogs(fMap);
      setLogDetails(dMap);
      setAvailableShields(Math.max(0, 2 - usedFreezesThisWeek));
    });
  }, [user]);

  /* ------------------ Actions ------------------ */
  const toggleHabit = async (habitId: string, date: string, checked: boolean) => {
    if (!user) return;

    if (checked) soundFX.playHabitComplete();
    else soundFX.playHabitUndo();

    const key = `${habitId}_${date}`;
    const prev = logDetails[key] || {};

    await setDoc(
      doc(db, "users", user.uid, "habitLogs", key),
      {
        habitId,
        date,
        completed: checked,
        isFrozen: false,
        value: checked ? (habits.find((h) => h.id === habitId)?.targetValue || 1) : 0,
        note: prev.note || "",
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );

    if (checked) {
      const willBeAllDone = habits.every((h) => {
        if (h.id === habitId) return true;
        return completedLogs[h.id]?.has(date);
      });
      if (willBeAllDone && habits.length > 0) {
        soundFX.playVictoryFanfare();
        triggerConfetti();
      }
    }
  };

  const adjustCounter = async (habit: Habit, date: string, delta: number) => {
    if (!user) return;
    const target = habit.targetValue || 1;
    const key = `${habit.id}_${date}`;
    const prev = logDetails[key] || {};
    const currentValue = prev.value !== undefined ? prev.value : prev.completed ? target : 0;
    const newValue = Math.max(0, currentValue + delta);
    const isNowCompleted = newValue >= target;

    if (delta > 0) {
      soundFX.playCounterTick(true);
      if (isNowCompleted && !prev.completed) {
        soundFX.playHabitComplete();
      }
    } else {
      soundFX.playCounterTick(false);
    }

    await setDoc(
      doc(db, "users", user.uid, "habitLogs", key),
      {
        habitId: habit.id,
        date,
        value: newValue,
        completed: isNowCompleted,
        isFrozen: false,
        note: prev.note || "",
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );

    if (isNowCompleted && !prev.completed) {
      const willBeAllDone = habits.every((h) => {
        if (h.id === habit.id) return true;
        return completedLogs[h.id]?.has(date);
      });
      if (willBeAllDone) {
        soundFX.playVictoryFanfare();
        triggerConfetti();
      }
    }
  };

  const toggleStreakFreeze = async (habitId: string, date: string) => {
    if (!user) return;
    const key = `${habitId}_${date}`;
    const prev = logDetails[key] || {};
    const willFreeze = !prev.isFrozen;

    if (willFreeze) {
      const weekSet = new Set(getWeekDateRange(date));
      let usedInWeek = 0;
      Object.values(frozenLogs).forEach((dates) => {
        dates.forEach((d) => {
          if (weekSet.has(d)) usedInWeek++;
        });
      });

      if (usedInWeek >= 2) {
        addToast(
          "warning",
          "Weekly shield limit reached! You get 2 streak shields per week (resets Monday)."
        );
        return;
      }

      soundFX.playStreakShield();
      addToast("info", "Streak shield activated! Your streak is protected.");
    } else {
      soundFX.playClick();
      addToast("info", "Streak shield removed.");
    }

    await setDoc(
      doc(db, "users", user.uid, "habitLogs", key),
      {
        habitId,
        date,
        isFrozen: willFreeze,
        completed: false,
        note: prev.note || "",
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  const completeCurrentRoutine = async () => {
    if (!user) return;
    const habitsToComplete = filteredHabits.filter(
      (h) => !completedLogs[h.id]?.has(selectedDate)
    );

    if (habitsToComplete.length === 0) return;

    soundFX.playVictoryFanfare();
    triggerConfetti();

    for (const h of habitsToComplete) {
      const key = `${h.id}_${selectedDate}`;
      const prev = logDetails[key] || {};
      await setDoc(
        doc(db, "users", user.uid, "habitLogs", key),
        {
          habitId: h.id,
          date: selectedDate,
          completed: true,
          isFrozen: false,
          value: h.targetValue || 1,
          note: prev.note || "",
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  };

  const getStreak = (habitId: string, asOfDate: string) => {
    const cSet = completedLogs[habitId];
    const fSet = frozenLogs[habitId];
    if (!cSet && !fSet) return 0;

    let streak = 0;
    let cursor = asOfDate;
    const isSatisfied = (d: string) => cSet?.has(d) || fSet?.has(d);

    if (!isSatisfied(cursor)) {
      const yesterday = addDays(cursor, -1);
      if (isSatisfied(yesterday)) {
        cursor = yesterday;
      } else {
        return 0;
      }
    }

    while (isSatisfied(cursor)) {
      streak++;
      cursor = addDays(cursor, -1);
    }
    return streak;
  };

  /* ------------------ Computations ------------------ */
  const filteredHabits = useMemo(() => {
    if (activeRoutine === "all") return habits;
    return habits.filter(
      (h) => h.timeOfDay === activeRoutine || (!h.timeOfDay && activeRoutine === "anytime")
    );
  }, [habits, activeRoutine]);

  const totalWeekPossible = habits.length * 7;
  const totalWeekCompleted = Object.values(completedLogs).reduce(
    (sum, s) => sum + [...s].filter((d) => weekDates.includes(d)).length,
    0
  );
  const weekPercent = totalWeekPossible === 0 ? 0 : Math.round((totalWeekCompleted / totalWeekPossible) * 100);

  const selectedCompletedCount = habits.filter((h) => completedLogs[h.id]?.has(selectedDate)).length;
  const selectedProgressRate = habits.length === 0 ? 0 : selectedCompletedCount / habits.length;
  const remainingCount = Math.max(0, habits.length - selectedCompletedCount);

  const bestActiveStreak = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.max(...habits.map((h) => getStreak(h.id, today)));
  }, [habits, completedLogs, frozenLogs, today]);

  if (loading || !user) return null;

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] font-sans overflow-x-hidden lg:pl-64 transition-colors">
      <TopNav />

      <main className="pt-18 lg:pt-8 pb-32 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto space-y-6">
        {/* ━━━━━ TOP WORKSPACE HEADER ━━━━━ */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#E54837] dark:text-[#FF5C4A]">
              <span>{getTimeGreeting()}, {user.displayName || user.email?.split("@")[0]}</span>
              <span className="text-[#D4D4D8] dark:text-[#3F3F46]">•</span>
              <span className="text-[#52525B] dark:text-[#A1A1AA] font-medium">
                {formatFullDay(selectedDate)}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight mt-1 text-[#141416] dark:text-[#FAFAFA]">
              Daily Habit Studio
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowTemplates(true)}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-xs font-bold text-[#141416] dark:text-[#FAFAFA] hover:border-[#E54837]/50 dark:hover:border-[#FF5C4A]/50 transition-all shadow-xs"
            >
              <Layers className="w-3.5 h-3.5 text-[#D99B26] dark:text-[#F5B942]" />
              <span>Templates</span>
            </button>

            <Link
              href="/habits"
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-xs font-bold text-[#141416] dark:text-[#FAFAFA] hover:border-[#E54837]/50 dark:hover:border-[#FF5C4A]/50 transition-all shadow-xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#52525B] dark:text-[#A1A1AA]" />
              <span>Manage</span>
            </Link>

            <button
              onClick={() => setShowAddHabit(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] text-xs font-bold shadow-sm hover:opacity-90 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4 text-[#FF5C4A] dark:text-[#E54837]" />
              <span>New Habit</span>
            </button>
          </div>
        </header>

        {/* ━━━━━ SLEEK 7-DAY CALENDAR RIBBON ━━━━━ */}
        <section className="bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-2xl p-3 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3 px-1">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />
              <span className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA]">
                {formatDate(weekDates[0])} – {formatDate(weekDates[6])}
              </span>
              {selectedDate !== today && (
                <button
                  onClick={() => {
                    setSelectedDate(today);
                    setWeekAnchor(today);
                  }}
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] hover:underline"
                >
                  Back to Today
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setWeekAnchor(addDays(weekAnchor, -7))}
                className="p-1.5 rounded-lg hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA] transition-colors"
                title="Previous week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setWeekAnchor(addDays(weekAnchor, 7))}
                className="p-1.5 rounded-lg hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA] transition-colors"
                title="Next week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
            {weekDates.map((d) => {
              const isSelected = d === selectedDate;
              const isToday = d === today;
              const doneForDay = habits.filter((h) => completedLogs[h.id]?.has(d)).length;
              const total = habits.length;
              const allDone = total > 0 && doneForDay >= total;

              return (
                <button
                  key={d}
                  onClick={() => setSelectedDate(d)}
                  className={`relative py-2.5 px-1 sm:px-3 rounded-xl border transition-all flex flex-col items-center gap-1 ${
                    isSelected
                      ? "bg-[#141416] dark:bg-[#FAFAFA] border-[#141416] dark:border-[#FAFAFA] shadow-md"
                      : isToday
                      ? "bg-[#E54837]/[0.06] dark:bg-[#FF5C4A]/[0.09] border-[#E54837]/40 dark:border-[#FF5C4A]/40 hover:border-[#E54837]"
                      : "bg-[#FAF9F6] dark:bg-[#151519] border-[#E2DFD7] dark:border-[#24242A] hover:border-[#71717A]/50"
                  }`}
                >
                  {isToday && (
                    <span
                      className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                        isSelected ? "bg-[#FF5C4A]" : "bg-[#E54837] dark:bg-[#FF5C4A]"
                      }`}
                    />
                  )}
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      isSelected
                        ? "text-[#A1A1AA] dark:text-[#52525B]"
                        : "text-[#71717A] dark:text-[#71717A]"
                    }`}
                  >
                    {getDayName(d)}
                  </span>
                  <span
                    className={`text-sm sm:text-base font-extrabold font-display font-numeric leading-none ${
                      isSelected
                        ? "text-[#FAFAFA] dark:text-[#09090B]"
                        : "text-[#141416] dark:text-[#FAFAFA]"
                    }`}
                  >
                    {new Date(d + "T00:00:00").getDate()}
                  </span>
                  <span
                    className={`text-[10px] font-bold font-numeric mt-0.5 ${
                      isSelected
                        ? allDone
                          ? "text-[#FF5C4A] dark:text-[#E54837]"
                          : "text-[#D4D4D8] dark:text-[#52525B]"
                        : allDone
                        ? "text-[#E54837] dark:text-[#FF5C4A]"
                        : doneForDay > 0
                        ? "text-[#D99B26] dark:text-[#F5B942]"
                        : "text-[#A1A1AA] dark:text-[#52525B]"
                    }`}
                  >
                    {total > 0 ? `${doneForDay}/${total}` : "—"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ━━━━━ MAIN WORKSPACE: HABIT BOARD + COMPANION RAIL ━━━━━ */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* CENTER WORKSPACE (8 cols) */}
          <div className="xl:col-span-8 space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {[
                  { id: "all", label: "All", icon: Clock },
                  { id: "morning", label: "Morning", icon: Sun },
                  { id: "afternoon", label: "Noon", icon: Sunset },
                  { id: "evening", label: "Night", icon: Moon },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeRoutine === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveRoutine(tab.id as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap border ${
                        active
                          ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] border-transparent shadow-xs"
                          : "bg-white dark:bg-[#111114] text-[#52525B] dark:text-[#A1A1AA] border-[#E2DFD7] dark:border-[#24242A] hover:border-[#71717A]/50"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}

                {filteredHabits.some((h) => !completedLogs[h.id]?.has(selectedDate)) && (
                  <button
                    onClick={completeCurrentRoutine}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 border border-[#E54837]/25 hover:bg-[#E54837]/15 flex items-center gap-1 whitespace-nowrap"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Check All</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 bg-white dark:bg-[#111114] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242A] self-start sm:self-auto">
                {[
                  { id: "board", label: "14-Day Grid", icon: LayoutList },
                  { id: "week", label: "Week Matrix", icon: Grid3X3 },
                  { id: "heatmap", label: "90-Day Matrix", icon: Sparkles },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = boardMode === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setBoardMode(m.id as BoardMode)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                        active
                          ? "bg-[#ECEAE4] dark:bg-[#1F1F26] text-[#141416] dark:text-[#FAFAFA]"
                          : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${active ? "text-[#E54837] dark:text-[#FF5C4A]" : ""}`} />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* EMPTY STATE */}
            {habits.length === 0 ? (
              <div className="bg-white dark:bg-[#111114] rounded-3xl p-8 sm:p-14 text-center border border-[#E2DFD7] dark:border-[#24242A] shadow-xs">
                <div className="w-16 h-16 rounded-2xl bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] flex items-center justify-center mx-auto mb-4 border border-[#E54837]/20">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black font-heading mb-2">Build your daily habit board</h3>
                <p className="text-[#52525B] dark:text-[#A1A1AA] text-sm max-w-sm mx-auto mb-6">
                  Start with 2 or 3 tiny daily wins. Every checked habit builds your 14-day and 90-day streak grid.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setShowAddHabit(true)}
                    className="px-6 py-3 bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] rounded-xl font-bold text-sm shadow-md hover:opacity-90 transition-all"
                  >
                    Create First Habit
                  </button>
                  <button
                    onClick={() => setShowTemplates(true)}
                    className="px-5 py-3 bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#141416] dark:text-[#FAFAFA] rounded-xl font-bold text-sm border border-[#E2DFD7] dark:border-[#24242A]"
                  >
                    Browse Templates
                  </button>
                </div>
              </div>
            ) : filteredHabits.length === 0 ? (
              <div className="bg-white dark:bg-[#111114] rounded-2xl p-8 text-center border border-dashed border-[#E2DFD7] dark:border-[#24242A]">
                <p className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-2">
                  No habits in this time block yet.
                </p>
                <button
                  onClick={() => setShowAddHabit(true)}
                  className="text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] hover:underline"
                >
                  + Add a habit
                </button>
              </div>
            ) : boardMode === "board" ? (
              /* ━━━━━ MODE 1: PRECISION 14-DAY ALIGNED HABIT GRID ━━━━━ */
              <div className="bg-white dark:bg-[#111114] border border-[#E2DFD3] dark:border-[#24242A] rounded-3xl shadow-xs overflow-hidden">
                {/* Shared 14-Day Column Header (Desktop) */}
                <div className="hidden md:flex items-center justify-between px-5 py-3 border-b border-[#E2DFD7] dark:border-[#24242A] bg-[#FAF9F6] dark:bg-[#151519]">
                  <span className="text-eyebrow text-[#71717A]">Habits &amp; Streaks</span>
                  <div className="flex items-center gap-4">
                    <div className="grid grid-cols-14 gap-1.5">
                      {chain14Days.map((dayStr) => {
                        const isCur = dayStr === selectedDate;
                        const dObj = new Date(dayStr + "T00:00:00");
                        const letter = dObj.toLocaleDateString("en-US", { weekday: "narrow" });
                        const num = dObj.getDate();
                        return (
                          <button
                            key={dayStr}
                            onClick={() => setSelectedDate(dayStr)}
                            className={`w-6 flex flex-col items-center py-0.5 rounded-md transition-colors ${
                              isCur
                                ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
                                : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                            }`}
                            title={formatDate(dayStr)}
                          >
                            <span className="text-[9px] font-bold leading-none">{letter}</span>
                            <span className="text-[10px] font-extrabold font-numeric mt-0.5 leading-none">{num}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="w-[74px] text-right text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                      Tools
                    </div>
                  </div>
                </div>

                {/* Habit Rows */}
                <div className="divide-y divide-[#E2DFD7]/70 dark:divide-[#24242A]">
                  {filteredHabits.map((h) => {
                    const key = `${h.id}_${selectedDate}`;
                    const detail = logDetails[key] || {};
                    const done = completedLogs[h.id]?.has(selectedDate);
                    const isFrozen = frozenLogs[h.id]?.has(selectedDate);
                    const streak = getStreak(h.id, selectedDate);
                    const isNumeric = h.habitType === "numeric";
                    const isNegative = h.habitType === "negative";
                    const target = h.targetValue || 1;
                    const currentVal = detail.value !== undefined ? detail.value : done ? target : 0;
                    const hasNote = !!detail.note;
                    const habitColor = h.color || "#FF5C4A";

                    return (
                      <div
                        key={h.id}
                        className="px-4 sm:px-5 py-3.5 hover:bg-[#FAF9F6] dark:hover:bg-[#151519]/80 transition-colors"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          {/* Left: Check / Counter + Habit Info */}
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {!isNumeric ? (
                              <button
                                onClick={() => toggleHabit(h.id, selectedDate, !done)}
                                className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all active:scale-90 ${
                                  done
                                    ? "text-white shadow-xs animate-check-pop"
                                    : "bg-[#F5F4F0] dark:bg-[#1A1A20] border-2 border-[#D4D4D8] dark:border-[#32323A] hover:border-[#E54837] dark:hover:border-[#FF5C4A]"
                                }`}
                                style={done ? { backgroundColor: habitColor } : {}}
                                title={done ? "Completed — click to undo" : "Mark completed"}
                              >
                                <Check className={`w-4 h-4 stroke-[3] transition-transform ${done ? "scale-100" : "scale-0"}`} />
                              </button>
                            ) : (
                              <div className="flex items-center gap-1 bg-[#F5F4F0] dark:bg-[#1A1A20] rounded-xl p-1 border border-[#E2DFD7] dark:border-[#24242A] flex-shrink-0">
                                <button
                                  onClick={() => adjustCounter(h, selectedDate, -1)}
                                  className="w-6 h-6 rounded-lg hover:bg-white dark:hover:bg-[#24242A] flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA]"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-[11px] font-black min-w-[34px] text-center text-[#141416] dark:text-[#FAFAFA] font-numeric">
                                  {currentVal}/{target}
                                </span>
                                <button
                                  onClick={() => adjustCounter(h, selectedDate, 1)}
                                  className="w-6 h-6 rounded-lg text-white flex items-center justify-center hover:brightness-110"
                                  style={{ backgroundColor: habitColor }}
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  onClick={() => !isNumeric && toggleHabit(h.id, selectedDate, !done)}
                                  className={`font-bold text-sm truncate ${
                                    !isNumeric ? "cursor-pointer" : ""
                                  } text-[#141416] dark:text-[#FAFAFA]`}
                                >
                                  {h.name}
                                </span>
                                {h.timeOfDay && h.timeOfDay !== "anytime" && (
                                  <span className="text-[10px] font-bold capitalize px-1.5 py-0.5 rounded bg-[#ECEAE4] dark:bg-[#1E1E24] text-[#52525B] dark:text-[#A1A1AA]">
                                    {h.timeOfDay}
                                  </span>
                                )}
                                {isNegative && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D99B26]/15 text-[#D99B26] dark:text-[#F5B942]">
                                    Quit
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2.5 mt-0.5 text-[11px]">
                                {streak > 0 ? (
                                  <span className="inline-flex items-center gap-1 font-bold text-[#E54837] dark:text-[#FF5C4A] font-numeric">
                                    <Flame className="w-3 h-3 fill-current" />
                                    {streak}d streak
                                  </span>
                                ) : (
                                  <span className="text-[#71717A] font-medium">No active streak</span>
                                )}
                                {isFrozen && (
                                  <span className="inline-flex items-center gap-1 font-bold text-[#D99B26] dark:text-[#F5B942]">
                                    <Shield className="w-3 h-3" />
                                    Shielded
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right: Aligned 14-Day Grid Cells + Micro Actions */}
                          <div className="flex items-center justify-between md:justify-end gap-4 flex-shrink-0">
                            <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
                              {chain14Days.map((dayStr) => {
                                const dDone = completedLogs[h.id]?.has(dayStr);
                                const dFrozen = frozenLogs[h.id]?.has(dayStr);
                                const isCurrent = dayStr === selectedDate;
                                return (
                                  <button
                                    key={dayStr}
                                    onClick={() => toggleHabit(h.id, dayStr, !dDone)}
                                    title={`${formatDate(dayStr)}${dDone ? " • Done" : dFrozen ? " • Shielded" : ""}`}
                                    className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all hover:scale-110 ${
                                      dDone
                                        ? "text-white shadow-xs"
                                        : dFrozen
                                        ? "bg-[#F5B942]/20 border border-[#F5B942] text-[#D99B26] dark:text-[#F5B942]"
                                        : "bg-[#ECEAE4] dark:bg-[#1B1B20] border border-[#E2DFD7] dark:border-[#27272E] hover:border-[#71717A]"
                                    } ${
                                      isCurrent
                                        ? "ring-2 ring-offset-1 ring-[#141416] dark:ring-[#FAFAFA] dark:ring-offset-[#111114]"
                                        : ""
                                    }`}
                                    style={dDone ? { backgroundColor: habitColor, borderColor: habitColor } : {}}
                                  >
                                    {dDone && <Check className="w-3 h-3 stroke-[3]" />}
                                    {dFrozen && <Shield className="w-2.5 h-2.5" />}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex items-center justify-end gap-1 w-[74px]">
                              <button
                                onClick={() => setActiveNoteHabit({ id: h.id, name: h.name, note: detail.note })}
                                className={`p-1.5 rounded-lg transition-colors ${
                                  hasNote
                                    ? "text-[#D99B26] dark:text-[#F5B942] bg-[#D99B26]/12"
                                    : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26]"
                                }`}
                                title={hasNote ? `Note: "${detail.note}"` : "Add note"}
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>

                              {!done && (
                                <button
                                  onClick={() => toggleStreakFreeze(h.id, selectedDate)}
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    isFrozen
                                      ? "text-[#D99B26] dark:text-[#F5B942] bg-[#F5B942]/15"
                                      : "text-[#71717A] hover:text-[#D99B26] dark:hover:text-[#F5B942] hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26]"
                                  }`}
                                  title={isFrozen ? "Remove streak shield" : "Use Streak Shield"}
                                >
                                  <Shield className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {streak > 0 && (
                                <button
                                  onClick={() => setActiveShareHabit({ name: h.name, streak })}
                                  className="p-1.5 rounded-lg text-[#71717A] hover:text-[#E54837] dark:hover:text-[#FF5C4A] hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26] transition-colors"
                                  title="Share streak"
                                >
                                  <Share2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {isNumeric && (
                          <div className="mt-2.5 w-full bg-[#ECEAE4] dark:bg-[#1A1A20] h-1.5 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(100, (currentVal / target) * 100)}%`,
                                backgroundColor: habitColor,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : boardMode === "week" ? (
              /* ━━━━━ MODE 2: COMPACT WEEKLY MATRIX ━━━━━ */
              <div className="bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-3xl p-4 sm:p-6 shadow-xs overflow-x-auto">
                <div className="min-w-[520px]">
                  <div className="flex gap-2 mb-3">
                    <div className="w-44 flex-shrink-0 text-eyebrow text-[#71717A] flex items-center">Habit</div>
                    {weekDates.map((d) => (
                      <div key={d} className="flex-1 text-center">
                        <span
                          className={`text-[10px] font-bold uppercase block ${
                            d === today ? "text-[#E54837] dark:text-[#FF5C4A]" : "text-[#71717A]"
                          }`}
                        >
                          {getDayName(d)}
                        </span>
                        <span className="text-xs font-extrabold font-numeric">
                          {new Date(d + "T00:00:00").getDate()}
                        </span>
                      </div>
                    ))}
                    <div className="w-12 text-center text-[10px] font-bold uppercase text-[#71717A]">Rate</div>
                  </div>

                  <div className="space-y-2">
                    {filteredHabits.map((h) => {
                      const cnt = weekDates.filter((d) => completedLogs[h.id]?.has(d)).length;
                      const rate = Math.round((cnt / 7) * 100);
                      const habitColor = h.color || "#FF5C4A";
                      return (
                        <div
                          key={h.id}
                          className="flex items-center gap-2 p-2.5 rounded-2xl bg-[#FAF9F6] dark:bg-[#151519] border border-[#E2DFD7] dark:border-[#24242A]"
                        >
                          <div className="w-44 flex-shrink-0 flex items-center gap-2 pr-2">
                            <span className="w-2 h-5 rounded-full flex-shrink-0" style={{ backgroundColor: habitColor }} />
                            <span className="text-xs font-bold truncate">{h.name}</span>
                          </div>
                          <div className="flex-1 grid grid-cols-7 gap-1.5">
                            {weekDates.map((d) => {
                              const dDone = completedLogs[h.id]?.has(d);
                              const dFrozen = frozenLogs[h.id]?.has(d);
                              return (
                                <button
                                  key={d}
                                  onClick={() => toggleHabit(h.id, d, !dDone)}
                                  className={`aspect-square rounded-xl flex items-center justify-center transition-all ${
                                    dDone
                                      ? "text-white"
                                      : dFrozen
                                      ? "bg-[#F5B942]/20 border border-[#F5B942] text-[#D99B26] dark:text-[#F5B942]"
                                      : "bg-white dark:bg-[#1B1B20] border border-[#E2DFD7] dark:border-[#27272E]"
                                  }`}
                                  style={dDone ? { backgroundColor: habitColor } : {}}
                                >
                                  {dDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                  {dFrozen && <Shield className="w-3.5 h-3.5" />}
                                </button>
                              );
                            })}
                          </div>
                          <div className="w-12 text-center text-xs font-black font-numeric text-[#141416] dark:text-[#FAFAFA]">
                            {rate}%
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* ━━━━━ MODE 3: STRUCTURED 90-DAY (7×13) CALENDAR CONTRIBUTION MATRIX ━━━━━ */
              <div className="space-y-4">
                {filteredHabits.map((h) => {
                  const allMatrixDays = calendarWeeks13.flat().filter((d) => d <= today);
                  const cnt = allMatrixDays.filter((d) => completedLogs[h.id]?.has(d)).length;
                  const rate = allMatrixDays.length === 0 ? 0 : Math.round((cnt / allMatrixDays.length) * 100);
                  const currentStreak = getStreak(h.id, today);
                  const habitColor = h.color || "#FF5C4A";

                  return (
                    <div
                      key={h.id}
                      className="bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-3xl p-5 sm:p-6 shadow-xs"
                    >
                      {/* Matrix Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: habitColor }} />
                          <h3 className="font-bold text-sm sm:text-base truncate text-[#141416] dark:text-[#FAFAFA]">
                            {h.name}
                          </h3>
                        </div>

                        <div className="flex items-center gap-3 text-xs font-bold font-numeric">
                          <span className="inline-flex items-center gap-1 text-[#E54837] dark:text-[#FF5C4A]">
                            <Flame className="w-3.5 h-3.5 fill-current" />
                            {currentStreak}d streak
                          </span>
                          <span className="text-[#71717A]">•</span>
                          <span className="text-[#52525B] dark:text-[#A1A1AA]">
                            {cnt} / {allMatrixDays.length} days ({rate}%)
                          </span>
                        </div>
                      </div>

                      {/* 7-Row x 13-Column Calendar Matrix */}
                      <div className="overflow-x-auto pb-2 custom-scrollbar">
                        <div className="inline-flex flex-col gap-1.5 min-w-max">
                          {/* Month Header Row */}
                          <div className="flex items-center gap-1.5 pl-6">
                            {calendarWeeks13.map((week, wIdx) => {
                              const firstDay = new Date(week[0] + "T00:00:00");
                              const prevFirst =
                                wIdx > 0 ? new Date(calendarWeeks13[wIdx - 1][0] + "T00:00:00") : null;
                              const showMonth = wIdx === 0 || (prevFirst && firstDay.getMonth() !== prevFirst.getMonth());
                              return (
                                <div key={wIdx} className="w-4 text-[10px] font-bold text-[#71717A]">
                                  {showMonth ? firstDay.toLocaleDateString("en-US", { month: "short" }) : ""}
                                </div>
                              );
                            })}
                          </div>

                          {/* Weekday Rows + Columns */}
                          <div className="flex gap-1.5">
                            {/* Weekday labels */}
                            <div className="flex flex-col justify-between py-0.5 pr-1 text-[9px] font-bold text-[#71717A] w-5">
                              <span>M</span>
                              <span>W</span>
                              <span>F</span>
                              <span>S</span>
                            </div>

                            {/* 13 Week Columns */}
                            {calendarWeeks13.map((week, wIdx) => (
                              <div key={wIdx} className="flex flex-col gap-1.5">
                                {week.map((dayStr) => {
                                  const isFuture = dayStr > today;
                                  const dDone = completedLogs[h.id]?.has(dayStr);
                                  const dFrozen = frozenLogs[h.id]?.has(dayStr);
                                  const isDayToday = dayStr === today;

                                  if (isFuture) {
                                    return <div key={dayStr} className="w-4 h-4 rounded-[4px] opacity-20 bg-[#ECEAE4] dark:bg-[#1A1A20]" />;
                                  }

                                  return (
                                    <button
                                      key={dayStr}
                                      onClick={() => toggleHabit(h.id, dayStr, !dDone)}
                                      title={`${formatDate(dayStr)}${dDone ? " • Done" : dFrozen ? " • Shielded" : " • Missed"}`}
                                      className={`w-4 h-4 rounded-[4px] transition-transform hover:scale-125 ${
                                        dDone
                                          ? ""
                                          : dFrozen
                                          ? "bg-[#F5B942]"
                                          : "bg-[#ECEAE4] dark:bg-[#1B1B20] border border-[#E2DFD7]/80 dark:border-[#26262E]"
                                      } ${isDayToday ? "ring-1 ring-[#141416] dark:ring-[#FAFAFA]" : ""}`}
                                      style={dDone ? { backgroundColor: habitColor } : {}}
                                    />
                                  );
                                })}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Matrix Footer Legend */}
                      <div className="mt-3 pt-3 border-t border-[#E2DFD7]/60 dark:border-[#24242A] flex items-center justify-between text-[10px] font-bold text-[#71717A]">
                        <span>Last 13 Weeks (Click any tile to edit)</span>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#ECEAE4] dark:bg-[#1B1B20] border border-[#E2DFD7] dark:border-[#26262E]" />
                            Missed
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#F5B942]" />
                            Shielded
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: habitColor }} />
                            Completed
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT COMPANION RAIL (4 cols) */}
          <aside className="xl:col-span-4 space-y-4">
            {/* Today's Completion Pulse */}
            <div className="bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-3xl p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-eyebrow text-[#71717A]">
                    {selectedDate === today ? "Today's Goal" : formatDate(selectedDate)}
                  </span>
                  <h2 className="text-lg font-extrabold font-display mt-0.5">
                    {selectedCompletedCount} of {habits.length} completed
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] text-xs font-bold font-numeric">
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  {bestActiveStreak}d best
                </span>
              </div>

              <div className="flex items-center gap-5">
                <div className="relative w-24 h-24 flex-shrink-0">
                  <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      stroke="currentColor"
                      strokeWidth="10"
                      fill="transparent"
                      className="text-[#ECEAE4] dark:text-[#1D1D22]"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      stroke="url(#studioGaugeGrad)"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray={264}
                      strokeDashoffset={264 - 264 * selectedProgressRate}
                      strokeLinecap="round"
                      className="transition-all duration-700 ease-out"
                    />
                    <defs>
                      <linearGradient id="studioGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FF5C4A" />
                        <stop offset="100%" stopColor="#F5B942" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-extrabold font-display font-numeric">
                      {Math.round(selectedProgressRate * 100)}%
                    </span>
                  </div>
                </div>

                <div className="space-y-2 flex-1">
                  <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                    {habits.length === 0
                      ? "Add your first habit to start tracking daily wins."
                      : remainingCount === 0
                      ? "All done! Your streak chain is locked in for today."
                      : `${remainingCount} more ${remainingCount === 1 ? "habit" : "habits"} left to close today's ring.`}
                  </p>
                  <button
                    onClick={() => setShowWeeklyReview(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] hover:underline"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>Weekly Scorecard ({weekPercent}%) →</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Streak Shields Widget */}
            <div className="bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-3xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#D99B26]/15 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">Streak Shields</h3>
                    <p className="text-[11px] text-[#71717A]">Resets every Monday</p>
                  </div>
                </div>
                <span className="text-sm font-black font-numeric text-[#D99B26] dark:text-[#F5B942]">
                  {availableShields}/2
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[0, 1].map((idx) => {
                  const active = idx < availableShields;
                  return (
                    <div
                      key={idx}
                      className={`py-2 px-3 rounded-xl border text-center text-xs font-bold flex items-center justify-center gap-1.5 ${
                        active
                          ? "bg-[#D99B26]/12 border-[#D99B26]/30 text-[#D99B26] dark:text-[#F5B942]"
                          : "bg-[#F5F4F0] dark:bg-[#151519] border-[#E2DFD7] dark:border-[#24242A] text-[#71717A]"
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>{active ? "Ready" : "Used"}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Companion Shortcuts */}
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/focus"
                className="bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] hover:border-[#E54837]/40 rounded-2xl p-4 shadow-xs transition-all group"
              >
                <div className="w-8 h-8 rounded-xl bg-[#E54837]/10 text-[#E54837] dark:text-[#FF5C4A] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <Timer className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA]">Focus Timer</p>
                <p className="text-[11px] text-[#71717A] mt-0.5">25m deep sprint</p>
              </Link>

              <Link
                href="/journal"
                className="bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] hover:border-[#D99B26]/40 rounded-2xl p-4 shadow-xs transition-all group"
              >
                <div className="w-8 h-8 rounded-xl bg-[#D99B26]/12 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <BookOpen className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA]">Daily Journal</p>
                <p className="text-[11px] text-[#71717A] mt-0.5">Evening reflection</p>
              </Link>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Floating Action Button */}
      <button
        onClick={() => setShowAddHabit(true)}
        className="sm:hidden fixed bottom-20 right-5 w-13 h-13 bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] rounded-full shadow-lg flex items-center justify-center active:scale-90 transition-transform z-30"
        title="New Habit"
      >
        <Plus className="w-6 h-6 text-[#FF5C4A] dark:text-[#E54837]" />
      </button>

      {/* Modals */}
      {showAddHabit && <AddHabitModal onClose={() => setShowAddHabit(false)} />}
      {showTemplates && <HabitTemplateModal onClose={() => setShowTemplates(false)} />}
      {showWeeklyReview && (
        <WeeklyReviewModal
          habits={habits}
          logs={completedLogs}
          weekDates={weekDates}
          streakFreezesAvailable={availableShields}
          onClose={() => setShowWeeklyReview(false)}
        />
      )}
      {activeNoteHabit && (
        <HabitNoteModal
          habitId={activeNoteHabit.id}
          habitName={activeNoteHabit.name}
          date={selectedDate}
          initialNote={activeNoteHabit.note}
          onClose={() => setActiveNoteHabit(null)}
          onSaved={(note) => {
            const key = `${activeNoteHabit.id}_${selectedDate}`;
            setLogDetails((prev) => ({
              ...prev,
              [key]: { ...(prev[key] || { completed: false }), note },
            }));
          }}
        />
      )}
      {activeShareHabit && (
        <StreakShareModal
          habitName={activeShareHabit.name}
          streakCount={activeShareHabit.streak}
          userName={user.displayName || user.email?.split("@")[0] || "Habit Builder"}
          completionRate={weekPercent}
          onClose={() => setActiveShareHabit(null)}
        />
      )}
    </div>
  );
}
