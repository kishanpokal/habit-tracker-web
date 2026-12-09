"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import {
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Circle,
  Compass,
  Dumbbell,
  HeartPulse,
  Plus,
  Target,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import TopNav from "@/components/TopNav";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { clearFirestorePermissionError, reportFirestoreError } from "@/lib/firestoreError";
import { soundFX } from "@/lib/soundEffects";

type GoalMilestone = {
  text: string;
  done: boolean;
};

type Goal = {
  id: string;
  title: string;
  description: string;
  targetDate: string;
  category: string;
  milestones: GoalMilestone[];
  completed: boolean;
  createdAt: unknown;
};

type CategoryTone = "vermilion" | "cobalt" | "amber";

type GoalCategoryDef = {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: CategoryTone;
};

const GOAL_CATEGORIES: GoalCategoryDef[] = [
  { key: "health", label: "Health", icon: HeartPulse, tone: "vermilion" },
  { key: "career", label: "Career", icon: Briefcase, tone: "cobalt" },
  { key: "learning", label: "Learning", icon: BookOpen, tone: "amber" },
  { key: "fitness", label: "Fitness", icon: Dumbbell, tone: "vermilion" },
  { key: "finance", label: "Finance", icon: Wallet, tone: "cobalt" },
  { key: "personal", label: "Personal", icon: Compass, tone: "amber" },
];

const TONE_BADGE_CLASSES: Record<CategoryTone, string> = {
  vermilion:
    "bg-[#FDECEB] text-[#C53024] border-[#C53024]/30 dark:bg-[#F26457]/15 dark:text-[#F26457] dark:border-[#F26457]/35",
  cobalt:
    "bg-[#E9EFFC] text-[#1E449E] border-[#1E449E]/30 dark:bg-[#6B94FF]/15 dark:text-[#6B94FF] dark:border-[#6B94FF]/35",
  amber:
    "bg-[#FEF3C7] text-[#B45309] border-[#B45309]/30 dark:bg-[#F5B942]/15 dark:text-[#F5B942] dark:border-[#F5B942]/35",
};

type StatusFilter = "all" | "active" | "done";

export default function GoalsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addToast } = useToast();

  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newCategory, setNewCategory] = useState("personal");
  const [newMilestones, setNewMilestones] = useState<string[]>([""]);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "users", user.uid, "goals"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        clearFirestorePermissionError();
        setGoals(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Goal)));
        setLoading(false);
      },
      (err) => {
        reportFirestoreError("goals listener", err);
        setLoading(false);
      }
    );
    return unsub;
  }, [user]);

  const handleAdd = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!user || !newTitle.trim() || submitting) return;

    try {
      setSubmitting(true);
      await addDoc(collection(db, "users", user.uid, "goals"), {
        title: newTitle.trim(),
        description: newDesc.trim(),
        targetDate: newDate,
        category: newCategory,
        milestones: newMilestones
          .filter((m) => m.trim())
          .map((m) => ({ text: m.trim(), done: false })),
        completed: false,
        createdAt: serverTimestamp(),
      });
      soundFX.playHabitComplete();
      setNewTitle("");
      setNewDesc("");
      setNewDate("");
      setNewCategory("personal");
      setNewMilestones([""]);
      setShowAdd(false);
      addToast("success", "Goal created successfully!");
    } catch {
      addToast("error", "Failed to create goal");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMilestone = async (goalId: string, idx: number) => {
    if (!user) return;
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;

    const updated = [...(goal.milestones || [])];
    if (!updated[idx]) return;

    const nextDone = !updated[idx].done;
    updated[idx] = { ...updated[idx], done: nextDone };
    const allDone = updated.length > 0 && updated.every((m) => m.done);

    if (allDone) {
      soundFX.playVictoryFanfare();
    } else if (nextDone) {
      soundFX.playHabitComplete();
    } else {
      soundFX.playHabitUndo();
    }

    try {
      await updateDoc(doc(db, "users", user.uid, "goals", goalId), {
        milestones: updated,
        completed: allDone,
      });
      if (allDone) {
        addToast("success", `Goal "${goal.title}" completed!`);
      }
    } catch {
      addToast("error", "Could not update milestone");
    }
  };

  const toggleDirectGoalCompletion = async (goal: Goal) => {
    if (!user) return;
    const nextCompleted = !goal.completed;

    if (nextCompleted) soundFX.playVictoryFanfare();
    else soundFX.playHabitUndo();

    try {
      await updateDoc(doc(db, "users", user.uid, "goals", goal.id), {
        completed: nextCompleted,
      });
      if (nextCompleted) {
        addToast("success", `Goal "${goal.title}" completed!`);
      } else {
        addToast("info", `Goal "${goal.title}" reopened`);
      }
    } catch {
      addToast("error", "Could not update goal status");
    }
  };

  const deleteGoal = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "goals", id));
      soundFX.playClick();
      addToast("info", "Goal removed");
    } catch {
      addToast("error", "Failed to delete goal");
    }
  };

  const {
    activeCount,
    doneCount,
    totalMilestones,
    doneMilestones,
    milestoneCompletionPct,
    filtered,
  } = useMemo(() => {
    const active = goals.filter((g) => !g.completed).length;
    const done = goals.filter((g) => g.completed).length;
    const totalM = goals.reduce((acc, g) => acc + (g.milestones?.length || 0), 0);
    const doneM = goals.reduce(
      (acc, g) => acc + (g.milestones?.filter((m) => m.done).length || 0),
      0
    );
    const pct = totalM > 0 ? Math.round((doneM / totalM) * 100) : goals.length > 0 ? Math.round((done / goals.length) * 100) : 0;

    const list = goals.filter((g) => {
      if (statusFilter === "active" && g.completed) return false;
      if (statusFilter === "done" && !g.completed) return false;
      if (categoryFilter !== "all" && g.category !== categoryFilter) return false;
      return true;
    });

    return {
      activeCount: active,
      doneCount: done,
      totalMilestones: totalM,
      doneMilestones: doneM,
      milestoneCompletionPct: pct,
      filtered: list,
    };
  }, [goals, statusFilter, categoryFilter]);

  if (authLoading || !user || loading) {
    return (
      <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-[#1E449E] dark:border-[#6B94FF] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] lg:pl-64">
      <TopNav />

      <main className="pt-20 lg:pt-8 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
        {/* Hero Print Plate */}
        <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="w-11 h-11 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/35 dark:border-[#6B94FF]/40 flex items-center justify-center text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0">
                  <Target className="w-5 h-5" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                  Goals &amp; Milestones
                </h1>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#1E449E] dark:text-[#6B94FF]">
                  {activeCount} active · {doneCount} completed
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
                Break larger OKR targets into sequential sub-checkpoints and track milestone velocity.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAdd((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold riso-stamp-btn min-h-[44px] flex-shrink-0 ${
                showAdd
                  ? "bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] border border-[#111524]/25 dark:border-[#F3F6FA]/25"
                  : "bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F]"
              }`}
            >
              {showAdd ? (
                <>
                  <X className="w-4 h-4" />
                  <span>Close Form</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>New Goal</span>
                </>
              )}
            </button>
          </div>

          {/* Telemetry Strip */}
          <div className="pt-4 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Total Goals
              </span>
              <span className="text-lg font-display font-extrabold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                {goals.length}
              </span>
            </div>

            <div className="rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Active Targets
              </span>
              <span className="text-lg font-display font-extrabold font-numeric text-[#C53024] dark:text-[#F26457]">
                {activeCount}
              </span>
            </div>

            <div className="rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Checkpoints Cleared
              </span>
              <span className="text-lg font-display font-extrabold font-numeric text-[#1E449E] dark:text-[#6B94FF]">
                {doneMilestones}/{totalMilestones}
              </span>
            </div>

            <div className="rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                  Completion
                </span>
                <span className="font-mono text-xs font-bold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                  {milestoneCompletionPct}%
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 overflow-hidden">
                <div
                  className="h-full w-full bg-[#C53024] dark:bg-[#F26457] origin-left transition-transform duration-200"
                  style={{ transform: `scaleX(${milestoneCompletionPct / 100})` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Define Goal Composer Plate */}
        <AnimatePresence>
          {showAdd && (
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleAdd}
              className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-5 sm:p-6 space-y-4"
            >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                Define New Goal
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                aria-label="Close goal composer"
                className="min-w-[44px] min-h-[44px] rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="goal-title"
                  className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] mb-1.5 block"
                >
                  Goal Title
                </label>
                <input
                  id="goal-title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="What do you want to accomplish?"
                  required
                  className="w-full min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 text-base sm:text-sm font-semibold outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] text-[#111524] dark:text-[#F3F6FA]"
                />
              </div>

              <div>
                <label
                  htmlFor="goal-desc"
                  className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] mb-1.5 block"
                >
                  Context &amp; Rationale
                </label>
                <textarea
                  id="goal-desc"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Why is this meaningful to you?"
                  className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] resize-none min-h-[76px] text-[#111524] dark:text-[#F3F6FA]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="goal-date"
                    className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] mb-1.5 block"
                  >
                    Target Date
                  </label>
                  <input
                    id="goal-date"
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2 text-base sm:text-sm font-mono outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] text-[#111524] dark:text-[#F3F6FA] dark:[color-scheme:dark]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="goal-category"
                    className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] mb-1.5 block"
                  >
                    Category
                  </label>
                  <select
                    id="goal-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2 text-base sm:text-sm font-semibold outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] text-[#111524] dark:text-[#F3F6FA]"
                  >
                    {GOAL_CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] block">
                  Milestones
                </span>
                <div className="space-y-2">
                  {newMilestones.map((m, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        value={m}
                        onChange={(e) => {
                          const updated = [...newMilestones];
                          updated[i] = e.target.value;
                          setNewMilestones(updated);
                        }}
                        placeholder={`Milestone ${i + 1}`}
                        className="flex-1 min-w-0 min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2 text-base sm:text-sm outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] text-[#111524] dark:text-[#F3F6FA]"
                      />
                      {newMilestones.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setNewMilestones((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          aria-label={`Remove milestone ${i + 1}`}
                          className="min-w-[44px] min-h-[44px] rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE] hover:text-[#C53024] dark:hover:text-[#F26457] transition-colors flex-shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setNewMilestones((prev) => [...prev, ""])}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#1E449E]/35 dark:border-[#6B94FF]/35 bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] hover:bg-[#1E449E] hover:text-white dark:hover:bg-[#6B94FF] dark:hover:text-[#0E121E] transition-colors min-h-[44px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add another milestone</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="submit"
                disabled={!newTitle.trim() || submitting}
                className="flex-1 min-h-[44px] px-4 py-2.5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] rounded-lg text-sm font-bold shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn disabled:opacity-50"
              >
                {submitting ? "Creating..." : "Create Goal"}
              </button>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="min-h-[44px] px-5 py-2.5 border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] rounded-lg text-sm font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors"
              >
                Cancel
              </button>
            </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Filter Plate */}
        <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Goal status filter">
              {(
                [
                  { key: "all", label: `All (${goals.length})` },
                  { key: "active", label: `Active (${activeCount})` },
                  { key: "done", label: `Completed (${doneCount})` },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                      active
                        ? "bg-[#C53024] text-white dark:bg-[#F26457] dark:text-[#0E121E] shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F]"
                        : "bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {categoryFilter !== "all" && (
              <button
                type="button"
                onClick={() => setCategoryFilter("all")}
                className="min-h-[44px] self-start sm:self-auto px-3 py-2 rounded-lg border border-[#1E449E]/35 dark:border-[#6B94FF]/35 bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-xs font-bold text-[#1E449E] dark:text-[#6B94FF]"
              >
                Clear category filter
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#111524]/10 dark:border-[#F3F6FA]/10">
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                categoryFilter === "all"
                  ? "bg-[#111524] text-white border-[#111524] dark:bg-[#F3F6FA] dark:text-[#0E121E] dark:border-[#F3F6FA]"
                  : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE] hover:border-[#1E449E]/50"
              }`}
            >
              <span>All Categories</span>
            </button>

            {GOAL_CATEGORIES.map((c) => {
              const Icon = c.icon;
              const active = categoryFilter === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategoryFilter(active ? "all" : c.key)}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                    active
                      ? "bg-[#1E449E] text-white border-[#1E449E] dark:bg-[#6B94FF] dark:text-[#0E121E] dark:border-[#6B94FF]"
                      : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE] hover:border-[#1E449E]/50"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Empty State */}
        {filtered.length === 0 && (
          <div className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-8 sm:p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center mx-auto text-[#1E449E] dark:text-[#6B94FF]">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
              No goals found
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-sm mx-auto">
              Break your bigger aspirations into simple milestones and track each checkpoint cleanly.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
              {(statusFilter !== "all" || categoryFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("all");
                    setCategoryFilter("all");
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA]"
                >
                  Reset Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowAdd(true)}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] text-xs font-bold shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Goal</span>
              </button>
            </div>
          </div>
        )}

        {/* Goals List */}
        <div className="space-y-4">
          {filtered.map((goal) => {
            const cat = GOAL_CATEGORIES.find((c) => c.key === goal.category);
            const CatIcon = cat?.icon || Compass;
            const totalM = goal.milestones?.length || 0;
            const doneM = goal.milestones?.filter((m) => m.done).length || 0;
            const progress =
              totalM > 0 ? Math.round((doneM / totalM) * 100) : goal.completed ? 100 : 0;
            const daysLeft = goal.targetDate
              ? Math.ceil(
                  (new Date(goal.targetDate + "T00:00:00").getTime() - Date.now()) / 86400000
                )
              : null;

            return (
              <article
                key={goal.id}
                className={`rounded-xl border p-5 space-y-4 transition-colors ${
                  goal.completed
                    ? "bg-[#F7FAFD] dark:bg-[#121726] border-[#1E449E]/45 dark:border-[#6B94FF]/45 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F]"
                    : "bg-white dark:bg-[#161B2A] border-[#111524]/15 dark:border-[#F3F6FA]/14 hover:border-[#1E449E]/45"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${
                          goal.completed
                            ? "bg-[#E9EFFC] text-[#1E449E] border-[#1E449E]/35 dark:bg-[#6B94FF]/15 dark:text-[#6B94FF] dark:border-[#6B94FF]/35"
                            : "bg-[#FDECEB] text-[#C53024] border-[#C53024]/30 dark:bg-[#F26457]/15 dark:text-[#F26457] dark:border-[#F26457]/35"
                        }`}
                      >
                        {goal.completed ? (
                          <Award className="w-4 h-4" />
                        ) : (
                          <TrendingUp className="w-4 h-4" />
                        )}
                      </span>
                      <h3
                        className={`text-base sm:text-lg font-display font-bold break-words ${
                          goal.completed
                            ? "line-through text-[#4A5568] dark:text-[#98A4BE]"
                            : "text-[#111524] dark:text-[#F3F6FA]"
                        }`}
                      >
                        {goal.title}
                      </h3>
                    </div>

                    {goal.description && (
                      <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] leading-relaxed">
                        {goal.description}
                      </p>
                    )}

                    <div className="flex items-center gap-2 flex-wrap pt-0.5">
                      {cat && (
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 py-1 rounded-md border ${
                            TONE_BADGE_CLASSES[cat.tone]
                          }`}
                        >
                          <CatIcon className="w-3.5 h-3.5" />
                          <span>{cat.label}</span>
                        </span>
                      )}

                      {daysLeft !== null && (
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 py-1 rounded-md border ${
                            daysLeft < 0
                              ? "bg-[#FDECEB] text-[#C53024] border-[#C53024]/30 dark:bg-[#F26457]/15 dark:text-[#F26457] dark:border-[#F26457]/35"
                              : daysLeft <= 7
                              ? "bg-[#FEF3C7] text-[#B45309] border-[#B45309]/30 dark:bg-[#F5B942]/15 dark:text-[#F5B942] dark:border-[#F5B942]/35"
                              : "bg-[#EEF3F8] text-[#4A5568] border-[#111524]/15 dark:bg-[#0E121E] dark:text-[#98A4BE] dark:border-[#F3F6FA]/15"
                          }`}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>
                            {daysLeft < 0
                              ? `${Math.abs(daysLeft)}d overdue`
                              : daysLeft === 0
                              ? "Due today"
                              : `${daysLeft}d left`}
                          </span>
                        </span>
                      )}

                      {goal.completed && (
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 py-1 rounded-md bg-[#1E449E] text-white dark:bg-[#6B94FF] dark:text-[#0E121E]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Completed</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteGoal(goal.id)}
                    aria-label={`Delete ${goal.title}`}
                    className="min-w-[44px] min-h-[44px] rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE] hover:text-[#C53024] dark:hover:text-[#F26457] hover:border-[#C53024]/45 transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {totalM > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-xs font-bold">
                      <span className="text-[#4A5568] dark:text-[#98A4BE] font-numeric">
                        {doneM}/{totalM} milestones reached
                      </span>
                      <span
                        className={`font-numeric ${
                          goal.completed
                            ? "text-[#1E449E] dark:text-[#6B94FF]"
                            : "text-[#C53024] dark:text-[#F26457]"
                        }`}
                      >
                        {progress}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 overflow-hidden">
                      <div
                        className={`h-full w-full origin-left transition-transform duration-200 ${
                          goal.completed
                            ? "bg-[#1E449E] dark:bg-[#6B94FF]"
                            : "bg-[#C53024] dark:bg-[#F26457]"
                        }`}
                        style={{ transform: `scaleX(${progress / 100})` }}
                      />
                    </div>
                  </div>
                )}

                {goal.milestones?.length > 0 ? (
                  <div className="space-y-2 pt-1">
                    {goal.milestones.map((m, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggleMilestone(goal.id, i)}
                        className={`w-full min-h-[44px] flex items-center gap-3 text-left px-3.5 py-2.5 rounded-lg border transition-colors group ${
                          m.done
                            ? "bg-[#EEF3F8]/70 dark:bg-[#0E121E]/70 border-[#111524]/10 dark:border-[#F3F6FA]/10"
                            : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/14 hover:border-[#C53024]/50 dark:hover:border-[#F26457]/50"
                        }`}
                      >
                        {m.done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#C53024] dark:text-[#F26457] flex-shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#4A5568]/50 dark:text-[#98A4BE]/50 group-hover:text-[#C53024] dark:group-hover:text-[#F26457] flex-shrink-0 transition-colors" />
                        )}
                        <span
                          className={`text-xs sm:text-sm font-medium ${
                            m.done
                              ? "line-through text-[#4A5568] dark:text-[#98A4BE]"
                              : "text-[#111524] dark:text-[#F3F6FA]"
                          }`}
                        >
                          {m.text}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => toggleDirectGoalCompletion(goal)}
                      className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold border transition-colors ${
                        goal.completed
                          ? "bg-[#EEF3F8] dark:bg-[#0E121E] border-[#111524]/20 dark:border-[#F3F6FA]/20 text-[#111524] dark:text-[#F3F6FA]"
                          : "bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] border-transparent shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn"
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{goal.completed ? "Reopen Goal" : "Mark Goal Complete"}</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
