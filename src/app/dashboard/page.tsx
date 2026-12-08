"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TopNav from "@/components/TopNav";
import AddHabitModal from "@/components/AddHabitModal";
import EditHabitModal from "@/components/EditHabitModal";
import HabitTemplateModal from "@/components/HabitTemplateModal";
import HabitNoteModal from "@/components/HabitNoteModal";
import StreakShareModal from "@/components/StreakShareModal";
import WeeklyReviewModal from "@/components/WeeklyReviewModal";
import { useToast } from "@/components/Toast";
import DashboardHeroBento from "@/components/dashboard/DashboardHeroBento";
import WeekCalendarRibbon from "@/components/dashboard/WeekCalendarRibbon";
import HabitCard from "@/components/dashboard/HabitCard";
import WeekMatrixView from "@/components/dashboard/WeekMatrixView";
import MonthCalendarView from "@/components/dashboard/MonthCalendarView";
import CompanionRail from "@/components/dashboard/CompanionRail";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import {
  BoardMode,
  Habit,
  HabitLogMap,
  LogDetail,
  MAX_WEEKLY_SHIELDS,
  addDays,
  countShieldsInWeek,
  formatDate,
  getToday,
  getWeekDateRange,
} from "@/components/dashboard/types";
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
import {
  Plus,
  Sparkles,
  CheckCheck,
  CalendarCheck2,
  CalendarRange,
  CalendarDays,
  Shield,
} from "lucide-react";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  // Modals
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showWeeklyReview, setShowWeeklyReview] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [activeNoteHabit, setActiveNoteHabit] = useState<{
    id: string;
    name: string;
    note?: string;
  } | null>(null);
  const [activeShareHabit, setActiveShareHabit] = useState<{
    name: string;
    streak: number;
  } | null>(null);

  // Data
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completedLogs, setCompletedLogs] = useState<HabitLogMap>({});
  const [frozenLogs, setFrozenLogs] = useState<HabitLogMap>({});
  const [logDetails, setLogDetails] = useState<{ [key: string]: LogDetail }>({});

  // UI State
  const [boardMode, setBoardMode] = useState<BoardMode>("today");
  const [shieldMode, setShieldMode] = useState(false);
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [weekAnchor, setWeekAnchor] = useState(getToday());

  const today = useMemo(getToday, []);
  const [availableShields, setAvailableShields] = useState(MAX_WEEKLY_SHIELDS);

  /* ------------------ Date Ranges ------------------ */
  const weekDates = useMemo(() => getWeekDateRange(weekAnchor), [weekAnchor]);

  /* ------------------ Auth & Firestore Sync ------------------ */
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      query(collection(db, "users", user.uid, "habits"), orderBy("createdAt", "asc")),
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Habit, "id">) }))
          .filter((h) => !h.isArchived);
        setHabits(items);
      }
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
        value: checked ? habits.find((h) => h.id === habitId)?.targetValue || 1 : 0,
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
    if (date > today) {
      addToast("info", "Streak shields can only protect today or past missed days.");
      return;
    }

    const key = `${habitId}_${date}`;
    const prev = logDetails[key] || {};
    const willFreeze = !prev.isFrozen;

    if (willFreeze) {
      const usedInWeek = countShieldsInWeek(frozenLogs, date);

      if (usedInWeek >= MAX_WEEKLY_SHIELDS) {
        addToast(
          "warning",
          "Weekly shield limit reached! You get 2 streak shields per week (resets Monday)."
        );
        return;
      }

      soundFX.playStreakShield();
      addToast("info", `Streak shield activated for ${date === today ? "today" : formatDate(date)}!`);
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

  const getStreak = useCallback(
    (habitId: string, asOfDate: string) => {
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
    },
    [completedLogs, frozenLogs]
  );

  /* ------------------ Computations ------------------ */
  const completePendingDay = async () => {
    if (!user) return;
    const habitsToComplete = habits.filter((h) => !completedLogs[h.id]?.has(selectedDate));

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

  const totalWeekPossible = habits.length * 7;
  const totalWeekCompleted = Object.values(completedLogs).reduce(
    (sum, s) => sum + [...s].filter((d) => weekDates.includes(d)).length,
    0
  );
  const weekPercent =
    totalWeekPossible === 0 ? 0 : Math.round((totalWeekCompleted / totalWeekPossible) * 100);

  const selectedCompletedCount = habits.filter((h) => completedLogs[h.id]?.has(selectedDate)).length;
  const selectedProgressRate = habits.length === 0 ? 0 : selectedCompletedCount / habits.length;

  const { bestActiveStreak, topStreakHabit } = useMemo(() => {
    if (habits.length === 0) return { bestActiveStreak: 0, topStreakHabit: null };
    let best = 0;
    let top: { name: string; streak: number } | null = null;
    for (const h of habits) {
      const s = getStreak(h.id, today);
      if (s > best) {
        best = s;
        top = { name: h.name, streak: s };
      }
    }
    return { bestActiveStreak: best, topStreakHabit: top };
  }, [habits, getStreak, today]);

  const totalQuitSavings = useMemo(() => {
    return habits.reduce((acc, h) => {
      if (h.habitType === "negative" && h.costPerDay && h.costPerDay > 0) {
        const cleanDays = completedLogs[h.id]?.size || 0;
        return acc + cleanDays * h.costPerDay;
      }
      return acc;
    }, 0);
  }, [habits, completedLogs]);

  const handleSelectDateFromRibbon = (dateStr: string) => {
    setSelectedDate(dateStr);
  };

  const handleShiftWeek = (deltaDays: number) => {
    setWeekAnchor((prev) => addDays(prev, deltaDays));
  };

  const handleJumpToday = () => {
    setSelectedDate(today);
    setWeekAnchor(today);
  };

  if (loading || !user) return null;

  const displayName = user.displayName || user.email?.split("@")[0] || "Ritualist";

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] font-sans overflow-x-hidden lg:pl-64 transition-colors relative">
      {/* Ambient Canvas Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-40 dark:opacity-25 bg-[radial-gradient(ellipse_75%_50%_at_55%_-15%,rgba(229,72,55,0.16),rgba(217,155,38,0.08)_45%,transparent_75%)]"
      />

      <TopNav />

      <main className="relative z-10 pt-18 lg:pt-8 pb-32 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto space-y-5">
        {/* ━━━━━ HERO COMMAND + TELEMETRY BENTO ━━━━━ */}
        <DashboardHeroBento
          userName={displayName}
          selectedDate={selectedDate}
          today={today}
          habits={habits}
          completedLogs={completedLogs}
          weekDates={weekDates}
          selectedCompletedCount={selectedCompletedCount}
          selectedProgressRate={selectedProgressRate}
          bestActiveStreak={bestActiveStreak}
          topStreakHabit={topStreakHabit}
          weekPercent={weekPercent}
          totalWeekCompleted={totalWeekCompleted}
          totalWeekPossible={totalWeekPossible}
          availableShields={availableShields}
          totalQuitSavings={totalQuitSavings}
          onAddHabit={() => setShowAddHabit(true)}
          onOpenTemplates={() => setShowTemplates(true)}
          onOpenWeeklyReview={() => setShowWeeklyReview(true)}
          onSelectDate={handleSelectDateFromRibbon}
          onShareTopStreak={(habit) => setActiveShareHabit(habit)}
        />

        {/* ━━━━━ INTERACTIVE CALENDAR RIBBON (TODAY VIEW) ━━━━━ */}
        {boardMode === "today" && (
          <WeekCalendarRibbon
            weekDates={weekDates}
            selectedDate={selectedDate}
            today={today}
            habits={habits}
            completedLogs={completedLogs}
            onSelectDate={handleSelectDateFromRibbon}
            onShiftWeek={handleShiftWeek}
            onJumpToday={handleJumpToday}
          />
        )}

        {/* ━━━━━ MAIN WORKSPACE: HABIT BOARD + COMPANION RAIL ━━━━━ */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* CENTER WORKSPACE (8 cols) */}
          <div className="xl:col-span-8 space-y-4">
            {/* Production Toolbar: Today | Week | Month */}
            <SpotlightCard className="p-2.5 sm:p-3" spotlightOpacity={0.04}>
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                {/* Clean 3-Mode Segmented Switcher */}
                <div className="inline-flex items-center gap-1 bg-[#F5F4F0] dark:bg-[#16161C] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242C]">
                  {[
                    { id: "today", label: "Today", icon: CalendarCheck2 },
                    { id: "week", label: "Week", icon: CalendarRange },
                    { id: "month", label: "Month", icon: CalendarDays },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = boardMode === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setBoardMode(m.id as BoardMode)}
                        className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? "text-[#141416] dark:text-[#FAFAFA]"
                            : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                        }`}
                      >
                        {active && (
                          <motion.div
                            layoutId="boardViewModePill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-white dark:bg-[#23232C] shadow-xs border border-[#E2DFD7]/80 dark:border-[#32323D]"
                          />
                        )}
                        <Icon
                          className={`w-3.5 h-3.5 relative z-10 ${
                            active ? "text-[#E54837] dark:text-[#FF5C4A]" : ""
                          }`}
                        />
                        <span className="relative z-10">{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Contextual Bar */}
                <div className="flex items-center gap-2 ml-auto">
                  <span
                    className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#FAF9F6] dark:bg-[#16161C] border border-[#E2DFD7] dark:border-[#24242C] text-[11px] font-bold text-[#B45309] dark:text-[#F5B942] font-numeric"
                    title="Weekly Streak Shields remaining (resets Monday)"
                  >
                    <Shield className="w-3.5 h-3.5 fill-current opacity-85" />
                    <span>
                      {availableShields}/{MAX_WEEKLY_SHIELDS} shields
                    </span>
                  </span>

                  {boardMode === "today" &&
                    habits.some((h) => !completedLogs[h.id]?.has(selectedDate)) && (
                      <button
                        onClick={completePendingDay}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] bg-[#E54837]/10 dark:bg-[#FF5C4A]/14 border border-[#E54837]/25 hover:bg-[#E54837]/16 flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Check All</span>
                      </button>
                    )}
                </div>
              </div>
            </SpotlightCard>

            {/* EMPTY STATE */}
            {habits.length === 0 ? (
              <SpotlightCard className="p-8 sm:p-14 text-center" spotlightOpacity={0.09}>
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E54837]/15 to-[#D99B26]/20 text-[#E54837] dark:text-[#FF5C4A] flex items-center justify-center mx-auto mb-4 border border-[#E54837]/25 shadow-sm">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold font-display mb-2">
                  Build your daily habit sanctuary
                </h3>
                <p className="text-[#52525B] dark:text-[#A1A1AA] text-sm max-w-sm mx-auto mb-6">
                  Start with 2 or 3 tiny daily wins. Track cleanly across Today, Week, and Month views.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setShowAddHabit(true)}
                    className="px-6 py-3 bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] rounded-xl font-bold text-sm shadow-md hover:opacity-90 transition-all cursor-pointer"
                  >
                    Create First Habit
                  </button>
                  <button
                    onClick={() => setShowTemplates(true)}
                    className="px-5 py-3 bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#141416] dark:text-[#FAFAFA] rounded-xl font-bold text-sm border border-[#E2DFD7] dark:border-[#24242A] hover:border-[#D99B26]/50 transition-colors cursor-pointer"
                  >
                    Browse Templates
                  </button>
                </div>
              </SpotlightCard>
            ) : (
              <AnimatePresence mode="wait">
                {boardMode === "today" && (
                  <motion.div
                    key="today"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-3"
                  >
                    {habits.map((h) => (
                      <HabitCard
                        key={h.id}
                        habit={h}
                        selectedDate={selectedDate}
                        today={today}
                        completedLogs={completedLogs}
                        frozenLogs={frozenLogs}
                        logDetails={logDetails}
                        streak={getStreak(h.id, selectedDate)}
                        availableShields={availableShields}
                        onToggleHabit={toggleHabit}
                        onAdjustCounter={adjustCounter}
                        onToggleStreakFreeze={toggleStreakFreeze}
                        onOpenNote={setActiveNoteHabit}
                        onOpenShare={setActiveShareHabit}
                        onEditHabit={setEditingHabit}
                      />
                    ))}
                  </motion.div>
                )}

                {boardMode === "week" && (
                  <motion.div
                    key="week"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <WeekMatrixView
                      habits={habits}
                      weekDates={weekDates}
                      today={today}
                      selectedDate={selectedDate}
                      completedLogs={completedLogs}
                      frozenLogs={frozenLogs}
                      getStreak={getStreak}
                      shieldMode={shieldMode}
                      onToggleShieldMode={setShieldMode}
                      onToggleHabit={toggleHabit}
                      onToggleStreakFreeze={toggleStreakFreeze}
                      onSelectDate={handleSelectDateFromRibbon}
                      onShiftWeek={handleShiftWeek}
                      onJumpToday={handleJumpToday}
                    />
                  </motion.div>
                )}

                {boardMode === "month" && (
                  <motion.div
                    key="month"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <MonthCalendarView
                      habits={habits}
                      today={today}
                      completedLogs={completedLogs}
                      frozenLogs={frozenLogs}
                      availableShields={availableShields}
                      getStreak={getStreak}
                      shieldMode={shieldMode}
                      onToggleShieldMode={setShieldMode}
                      onToggleHabit={toggleHabit}
                      onToggleStreakFreeze={toggleStreakFreeze}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>

          {/* RIGHT COMPANION RAIL (4 cols) */}
          <CompanionRail
            habits={habits}
            completedLogs={completedLogs}
            frozenLogs={frozenLogs}
            weekDates={weekDates}
            selectedDate={selectedDate}
            today={today}
            availableShields={availableShields}
            weekPercent={weekPercent}
            onToggleStreakFreeze={toggleStreakFreeze}
            onOpenWeeklyReview={() => setShowWeeklyReview(true)}
          />
        </div>
      </main>

      {/* Mobile Floating Action Button */}
      <button
        onClick={() => setShowAddHabit(true)}
        className="sm:hidden fixed bottom-20 right-5 w-13 h-13 bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] rounded-2xl shadow-xl border border-white/10 dark:border-black/10 flex items-center justify-center active:scale-90 transition-transform z-30"
        title="New Habit"
      >
        <Plus className="w-6 h-6 text-[#FF5C4A] dark:text-[#E54837]" />
      </button>

      {/* Modals */}
      {showAddHabit && <AddHabitModal onClose={() => setShowAddHabit(false)} />}
      {editingHabit && (
        <EditHabitModal
          habit={{
            id: editingHabit.id,
            name: editingHabit.name,
            color: editingHabit.color || "#E54837",
            habitType: editingHabit.habitType,
            targetValue: editingHabit.targetValue,
            unit: editingHabit.unit,
            costPerDay: editingHabit.costPerDay,
            timeOfDay: editingHabit.timeOfDay,
            targetDays: editingHabit.targetDays || 7,
            reminderTime: editingHabit.reminderTime || null,
            notes: editingHabit.notes || "",
            category: editingHabit.category,
          }}
          onClose={() => setEditingHabit(null)}
        />
      )}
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
