"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import {
  collection,
  addDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { clearFirestorePermissionError, reportFirestoreError } from "@/lib/firestoreError";
import { useAuth } from "@/context/AuthContext";
import { useHabits } from "@/hooks/useHabits";
import { useToast } from "@/components/Toast";
import TopNav from "@/components/TopNav";
import AddHabitModal from "@/components/AddHabitModal";
import EditHabitModal from "@/components/EditHabitModal";
import HabitTemplateModal from "@/components/HabitTemplateModal";
import HabitNoteModal from "@/components/HabitNoteModal";
import WeeklyReviewModal from "@/components/WeeklyReviewModal";
import StreakShareModal from "@/components/StreakShareModal";
import DashboardHeroBento from "@/components/dashboard/DashboardHeroBento";
import WeekCalendarRibbon from "@/components/dashboard/WeekCalendarRibbon";
import HabitCard from "@/components/dashboard/HabitCard";
import WeekMatrixView from "@/components/dashboard/WeekMatrixView";
import MonthCalendarView from "@/components/dashboard/MonthCalendarView";
import CompanionRail from "@/components/dashboard/CompanionRail";
import {
  DashboardViewMode,
  Habit,
  HabitLogDetailMap,
  HabitLogMap,
  MAX_WEEKLY_SHIELDS,
  ROUTINE_BLOCKS,
  addDays,
  countShieldsInWeek,
  formatDate,
  getWeekDates,
} from "@/components/dashboard/types";
import { soundFX } from "@/lib/soundEffects";
import { triggerConfetti } from "@/lib/confetti";
import { DEMO_STORAGE_KEY, DemoHabitItem } from "@/components/landing/LiveHabitLab";
import { Plus, LayoutTemplate, Sparkles, ArrowRight } from "lucide-react";

const getTodayLocal = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { habits, loading: habitsLoading } = useHabits();
  const { addToast } = useToast();

  const today = useMemo(() => getTodayLocal(), []);
  const [selectedDate, setSelectedDate] = useState(today);
  const [weekAnchor, setWeekAnchor] = useState(today);
  const [viewMode, setViewMode] = useState<DashboardViewMode>("today");
  const [shieldMode, setShieldMode] = useState(false);
  const [railOpen, setRailOpen] = useState(true);

  const [completedLogs, setCompletedLogs] = useState<HabitLogMap>({});
  const [frozenLogs, setFrozenLogs] = useState<HabitLogMap>({});
  const [logDetails, setLogDetails] = useState<HabitLogDetailMap>({});
  const [availableShields, setAvailableShields] = useState(MAX_WEEKLY_SHIELDS);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showWeeklyReview, setShowWeeklyReview] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [noteTarget, setNoteTarget] = useState<{
    id: string;
    name: string;
    note?: string;
  } | null>(null);
  const [shareTarget, setShareTarget] = useState<{
    name: string;
    streak: number;
  } | null>(null);

  const [demoCarryover, setDemoCarryover] = useState<DemoHabitItem[]>([]);
  const [importingDemo, setImportingDemo] = useState(false);

  // Auth gate
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  // Check if live demo carryover items exist from LiveHabitLab
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DEMO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDemoCarryover(parsed);
        }
      }
      if (typeof window !== "undefined" && window.location.search.includes("new=1")) {
        setShowAddModal(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Keyboard navigation shortcuts (1/2/3 view switching, N new habit, CommandPalette trigger)
  useEffect(() => {
    const onNewEvent = () => setShowAddModal(true);
    window.addEventListener("ritualis:new-habit", onNewEvent);

    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      if (showAddModal || showTemplates || showWeeklyReview || Boolean(editingHabit || noteTarget || shareTarget)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "1") setViewMode("today");
      else if (e.key === "2") setViewMode("week");
      else if (e.key === "3") setViewMode("month");
      else if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        setShowAddModal(true);
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("ritualis:new-habit", onNewEvent);
      window.removeEventListener("keydown", handleKey);
    };
  }, [showAddModal, showTemplates, showWeeklyReview, editingHabit, noteTarget, shareTarget]);

  // Firestore real-time logs listener
  useEffect(() => {
    if (!user) return;
    const qLogs = query(collection(db, "users", user.uid, "habitLogs"));
    const currentWeekSet = new Set(getWeekDates(today));

    const unsubscribe = onSnapshot(
      qLogs,
      (snap) => {
        clearFirestorePermissionError();
        const cMap: HabitLogMap = {};
        const fMap: HabitLogMap = {};
        const dMap: HabitLogDetailMap = {};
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
        setAvailableShields(Math.max(0, MAX_WEEKLY_SHIELDS - usedFreezesThisWeek));
      },
      (err) => {
        reportFirestoreError("dashboard habitLogs listener", err);
      }
    );

    return () => unsubscribe();
  }, [user, today]);

  const weekDates = useMemo(() => getWeekDates(weekAnchor), [weekAnchor]);

  const importDemoHabits = async () => {
    if (!user || demoCarryover.length === 0) return;
    try {
      setImportingDemo(true);
      const colors = ["#C53024", "#1E449E", "#B45309", "#0F766E"];
      for (let i = 0; i < demoCarryover.length; i++) {
        const item = demoCarryover[i];
        const block = item.block.toLowerCase();
        const docRef = await addDoc(collection(db, "users", user.uid, "habits"), {
          name: item.name,
          habitType: item.habitType,
          targetValue: item.habitType === "numeric" ? item.target || 8 : 1,
          unit:
            item.habitType === "numeric"
              ? item.unit || "units"
              : item.habitType === "negative"
              ? "days"
              : "",
          costPerDay: 0,
          timeOfDay:
            block === "morning" || block === "afternoon" || block === "evening"
              ? block
              : "anytime",
          color: colors[i % colors.length],
          targetDays: 7,
          category: "Health",
          reminderTime: null,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          notes: "Imported from Ritualis Live Demo workbench",
          isArchived: false,
          createdAt: serverTimestamp(),
        });

        if (item.completed || (item.habitType === "numeric" && (item.value || 0) > 0)) {
          await setDoc(
            doc(db, "users", user.uid, "habitLogs", `${docRef.id}_${today}`),
            {
              habitId: docRef.id,
              date: today,
              completed: !!item.completed,
              isFrozen: false,
              value: item.habitType === "numeric" ? item.value || 0 : item.completed ? 1 : 0,
              note: "",
              createdAt: serverTimestamp(),
            },
            { merge: true }
          );
        }
      }
      localStorage.removeItem(DEMO_STORAGE_KEY);
      setDemoCarryover([]);
      addToast("success", "Imported your live demo habits cleanly.");
    } catch {
      addToast("error", "Could not import demo habits.");
    } finally {
      setImportingDemo(false);
    }
  };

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
      const willBeAllDone = habits.every((h) =>
        h.id === habitId ? true : completedLogs[h.id]?.has(date)
      );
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
    const currentValue =
      prev.value !== undefined ? prev.value : prev.completed ? target : 0;
    const newValue = Math.max(0, currentValue + delta);
    const isNowCompleted = newValue >= target;

    if (delta > 0) {
      soundFX.playCounterTick(true);
      if (isNowCompleted && !prev.completed) soundFX.playHabitComplete();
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
      const willBeAllDone = habits.every((h) =>
        h.id === habit.id ? true : completedLogs[h.id]?.has(date)
      );
      if (willBeAllDone) {
        soundFX.playVictoryFanfare();
        triggerConfetti();
      }
    }
  };

  const toggleStreakFreeze = async (habitId: string, date: string) => {
    if (!user) return;
    if (date > today) {
      addToast("info", "Streak shields protect today or past missed days only.");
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
          "Weekly allowance reached (2 Streak Shields per Mon-Sun week)."
        );
        return;
      }
      soundFX.playStreakShield();
      addToast(
        "info",
        `Streak Shield applied for ${date === today ? "today" : formatDate(date)}.`
      );
    } else {
      soundFX.playClick();
      addToast("info", "Streak Shield removed.");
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

  const completePendingDay = async () => {
    if (!user) return;
    const pending = habits.filter((h) => !completedLogs[h.id]?.has(selectedDate));
    if (pending.length === 0) return;

    soundFX.playVictoryFanfare();
    triggerConfetti();

    for (const h of pending) {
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

  const selectedCompletedCount = habits.filter((h) =>
    completedLogs[h.id]?.has(selectedDate)
  ).length;

  const totalWeekPossible = habits.length * 7;
  const totalWeekCompleted = Object.values(completedLogs).reduce(
    (sum, s) => sum + [...s].filter((d) => weekDates.includes(d)).length,
    0
  );
  const weekPercent =
    totalWeekPossible === 0
      ? 0
      : Math.round((totalWeekCompleted / totalWeekPossible) * 100);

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

  if (authLoading || (!user && typeof window !== "undefined")) {
    return (
      <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-[#1E449E] border-t-transparent animate-spin" />
      </div>
    );
  }

  const userName =
    user?.displayName || user?.email?.split("@")[0] || "Practitioner";

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] lg:pl-64">
      <TopNav />

      <main className="pt-20 lg:pt-8 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
        <DashboardHeroBento
          userName={userName}
          selectedDate={selectedDate}
          today={today}
          completedCount={selectedCompletedCount}
          totalCount={habits.length}
          bestStreak={bestActiveStreak}
          topStreakHabitName={topStreakHabit?.name}
          weekPercent={weekPercent}
          availableShields={availableShields}
          viewMode={viewMode}
          railOpen={railOpen}
          onToggleRail={() => setRailOpen((v) => !v)}
          onChangeView={setViewMode}
          onCompleteAll={completePendingDay}
          onOpenNewHabit={() => setShowAddModal(true)}
          onOpenTemplates={() => setShowTemplates(true)}
          onOpenWeeklyReview={() => setShowWeeklyReview(true)}
        />

        {/* Demo Carryover Banner for Fresh Accounts */}
        {!habitsLoading && habits.length === 0 && demoCarryover.length > 0 && (
          <div className="rounded-xl border-2 border-[#1E449E] dark:border-[#6B94FF] bg-[#E9EFFC] dark:bg-[#6B94FF]/15 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-[#1E449E] dark:text-[#6B94FF]">
                <Sparkles className="w-4 h-4" />
                <span>Bring over your {demoCarryover.length} habits from the live demo</span>
              </div>
              <p className="text-xs sm:text-sm text-[#111524]/80 dark:text-[#F3F6FA]/80">
                Your interactive workbench progress is waiting in browser storage. Load all {demoCarryover.length} habits straight into your Today board.
              </p>
            </div>
            <button
              type="button"
              onClick={importDemoHabits}
              disabled={importingDemo}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E449E] text-white text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] flex-shrink-0"
            >
              <span>{importingDemo ? "Importing..." : "Import Demo Habits"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Primary Execution Column */}
          <div className={railOpen ? "xl:col-span-8 space-y-5" : "xl:col-span-12 space-y-5"}>
            {viewMode === "today" && (
              <>
                <WeekCalendarRibbon
                  weekDates={weekDates}
                  selectedDate={selectedDate}
                  today={today}
                  habits={habits}
                  completedLogs={completedLogs}
                  onSelectDate={setSelectedDate}
                  onShiftWeek={(delta) => setWeekAnchor((prev) => addDays(prev, delta))}
                  onJumpToday={() => {
                    setSelectedDate(today);
                    setWeekAnchor(today);
                  }}
                />

                {habitsLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className="h-20 rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/12 dark:border-[#F3F6FA]/12"
                      />
                    ))}
                  </div>
                ) : habits.length === 0 ? (
                  <div className="rounded-xl bg-white dark:bg-[#161B2A] border-2 border-[#111524]/20 dark:border-[#F3F6FA]/20 p-8 sm:p-10 text-center space-y-4">
                    <h2 className="text-xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                      Start with one small daily anchor
                    </h2>
                    <p className="text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-md mx-auto">
                      Add a custom routine or pick from our 20 curated starter templates across Health, Focus, Learning, and Calm.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddModal(true)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C53024] text-white text-sm font-bold shadow-[2px_2px_0px_#111524] min-h-[44px]"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create Habit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowTemplates(true)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] text-sm font-bold min-h-[44px]"
                      >
                        <LayoutTemplate className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
                        <span>Browse 20 Templates</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {ROUTINE_BLOCKS.map((block) => {
                      const blockHabits = habits.filter(
                        (h) => (h.timeOfDay || "anytime") === block.id
                      );
                      if (blockHabits.length === 0) return null;

                      const blockDone = blockHabits.filter((h) =>
                        completedLogs[h.id]?.has(selectedDate)
                      ).length;

                      return (
                        <section key={block.id} className="space-y-2.5">
                          <div className="flex items-center justify-between px-1 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 pb-1.5">
                            <div>
                              <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                                {block.label}
                              </h2>
                            </div>
                            <span className="font-mono text-xs font-bold text-[#1E449E] dark:text-[#6B94FF]">
                              {blockDone}/{blockHabits.length} done
                            </span>
                          </div>

                          <div className="space-y-2.5">
                            {blockHabits.map((habit) => {
                              const key = `${habit.id}_${selectedDate}`;
                              const done = !!completedLogs[habit.id]?.has(selectedDate);
                              const isFrozen = !!frozenLogs[habit.id]?.has(selectedDate);
                              const streak = getStreak(habit.id, selectedDate);
                              const detail = logDetails[key] || {};

                              return (
                                <HabitCard
                                  key={habit.id}
                                  habit={habit}
                                  selectedDate={selectedDate}
                                  today={today}
                                  done={done}
                                  isFrozen={isFrozen}
                                  streak={streak}
                                  availableShields={availableShields}
                                  detail={detail}
                                  onToggleHabit={toggleHabit}
                                  onAdjustCounter={adjustCounter}
                                  onToggleStreakFreeze={toggleStreakFreeze}
                                  onEditHabit={setEditingHabit}
                                  onOpenNote={setNoteTarget}
                                  onOpenShare={setShareTarget}
                                />
                              );
                            })}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {viewMode === "week" && (
              <WeekMatrixView
                habits={habits}
                weekDates={weekDates}
                selectedDate={selectedDate}
                today={today}
                completedLogs={completedLogs}
                frozenLogs={frozenLogs}
                shieldMode={shieldMode}
                onToggleShieldMode={setShieldMode}
                onSelectDate={setSelectedDate}
                onToggleHabit={toggleHabit}
                onToggleStreakFreeze={toggleStreakFreeze}
                getStreak={getStreak}
              />
            )}

            {viewMode === "month" && (
              <MonthCalendarView
                habits={habits}
                completedLogs={completedLogs}
                frozenLogs={frozenLogs}
                today={today}
                shieldMode={shieldMode}
                onToggleShieldMode={setShieldMode}
                onToggleHabit={toggleHabit}
                onToggleStreakFreeze={toggleStreakFreeze}
                getStreak={getStreak}
              />
            )}
          </div>

          {/* Toggleable Studio Companion Rail */}
          {railOpen && (
            <div className="xl:col-span-4">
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
          )}
        </div>
      </main>

      <AnimatePresence>
        {showAddModal && <AddHabitModal key="add-modal" onClose={() => setShowAddModal(false)} />}
        {showTemplates && <HabitTemplateModal key="tpl-modal" onClose={() => setShowTemplates(false)} />}
        {showWeeklyReview && (
          <WeeklyReviewModal
            key="weekly-modal"
            habits={habits}
            logs={completedLogs}
            weekDates={weekDates}
            streakFreezesAvailable={availableShields}
            onClose={() => setShowWeeklyReview(false)}
          />
        )}
        {editingHabit && (
          <EditHabitModal
            key="edit-modal"
            habit={{
              id: editingHabit.id,
              name: editingHabit.name,
              habitType: editingHabit.habitType,
              targetValue: editingHabit.targetValue,
              unit: editingHabit.unit,
              costPerDay: editingHabit.costPerDay,
              timeOfDay: editingHabit.timeOfDay,
              color: editingHabit.color,
              targetDays: editingHabit.targetDays,
              reminderTime: editingHabit.reminderTime || null,
              notes: editingHabit.notes || "",
              category: editingHabit.category,
            }}
            onClose={() => setEditingHabit(null)}
          />
        )}
        {noteTarget && (
          <HabitNoteModal
            key="note-modal"
            habitId={noteTarget.id}
            habitName={noteTarget.name}
            date={selectedDate}
            initialNote={noteTarget.note || ""}
            onClose={() => setNoteTarget(null)}
            onSaved={() => addToast("success", "Margin note saved.")}
          />
        )}
        {shareTarget && (
          <StreakShareModal
            key="share-modal"
            habitName={shareTarget.name}
            streakCount={shareTarget.streak}
            userName={userName}
            completionRate={weekPercent}
            onClose={() => setShareTarget(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
