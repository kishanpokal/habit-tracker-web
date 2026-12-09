"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { useHabits, Habit, HabitType, TimeOfDay } from "@/hooks/useHabits";
import { useAuth } from "@/context/AuthContext";
import { deleteHabitWithLogs } from "@/lib/deleteHabitWithLogs";
import { reportFirestoreError } from "@/lib/firestoreError";
import { soundFX } from "@/lib/soundEffects";
import { useToast } from "@/components/Toast";
import TopNav from "@/components/TopNav";
import AddHabitModal from "@/components/AddHabitModal";
import EditHabitModal from "@/components/EditHabitModal";
import HabitTemplateModal from "@/components/HabitTemplateModal";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckSquare,
  Clock,
  Edit3,
  Hash,
  LayoutTemplate,
  Moon,
  Plus,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sun,
  Sunset,
  Tag,
  Target,
  Trash2,
  X,
} from "lucide-react";

const ENGINE_OPTIONS: {
  id: "all" | HabitType;
  label: string;
  icon: typeof SlidersHorizontal;
}[] = [
  { id: "all", label: "All Engines", icon: SlidersHorizontal },
  { id: "boolean", label: "Yes / No", icon: CheckSquare },
  { id: "numeric", label: "Counter", icon: Hash },
  { id: "negative", label: "Quit Habit", icon: ShieldAlert },
];

const ROUTINE_META: Record<
  TimeOfDay,
  { label: string; icon: typeof Clock }
> = {
  anytime: { label: "Anytime", icon: Clock },
  morning: { label: "Morning", icon: Sun },
  afternoon: { label: "Afternoon", icon: Sunset },
  evening: { label: "Evening", icon: Moon },
};

export default function HabitList() {
  const { habits, loading } = useHabits();
  const { user, loading: authLoading } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [engineFilter, setEngineFilter] = useState<"all" | HabitType>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  const engineCounts = useMemo(() => {
    const counts = { boolean: 0, numeric: 0, negative: 0 };
    for (const h of habits) {
      const t = h.habitType || "boolean";
      if (t === "numeric") counts.numeric += 1;
      else if (t === "negative") counts.negative += 1;
      else counts.boolean += 1;
    }
    return counts;
  }, [habits]);

  const availableCategories = useMemo(() => {
    const map = new Map<string, number>();
    for (const h of habits) {
      const cat = h.category || "Other";
      map.set(cat, (map.get(cat) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [habits]);

  const avgWeeklyTarget = useMemo(() => {
    if (habits.length === 0) return 0;
    const total = habits.reduce((sum, h) => sum + (h.targetDays || 7), 0);
    return Number((total / habits.length).toFixed(1));
  }, [habits]);

  const filteredHabits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return habits.filter((habit) => {
      const type = habit.habitType || "boolean";
      const cat = habit.category || "Other";
      if (engineFilter !== "all" && type !== engineFilter) return false;
      if (categoryFilter !== "all" && cat !== categoryFilter) return false;
      if (!q) return true;
      return (
        habit.name.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q) ||
        (habit.notes || "").toLowerCase().includes(q) ||
        (habit.unit || "").toLowerCase().includes(q) ||
        (habit.timeOfDay || "").toLowerCase().includes(q)
      );
    });
  }, [habits, searchQuery, engineFilter, categoryFilter]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    engineFilter !== "all" ||
    categoryFilter !== "all";

  const clearFilters = () => {
    soundFX.playClick();
    setSearchQuery("");
    setEngineFilter("all");
    setCategoryFilter("all");
  };

  const handleDelete = async (habit: Habit) => {
    if (!user) return;
    try {
      setDeletingId(habit.id);
      setError("");
      await deleteHabitWithLogs(user.uid, habit.id);
      soundFX.playHabitUndo();
      addToast("info", `Removed "${habit.name}" and its check-in logs.`);
    } catch (err) {
      reportFirestoreError("delete habit", err);
      setError("Failed to delete habit. Check permissions and try again.");
      addToast("error", "Failed to delete habit.");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-[#1E449E] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] lg:pl-64">
      <TopNav />

      <main className="pt-20 lg:pt-8 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
        {/* Hero Print Plate */}
        <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  router.back();
                }}
                aria-label="Go back"
                className="min-w-[44px] min-h-[44px] rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] hover:bg-[#E3EAF2] dark:hover:bg-[#1D2437] border border-[#111524]/15 dark:border-[#F3F6FA]/14 flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] transition-colors flex-shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                    Habit Registry
                  </h1>
                  <span className="font-mono font-numeric text-xs font-bold px-2.5 py-0.5 rounded bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 dark:border-[#6B94FF]/35 text-[#1E449E] dark:text-[#6B94FF]">
                    {habits.length} {habits.length === 1 ? "habit" : "habits"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
                  Configure daily targets, routine blocks, tracking engines, or prune retired habits.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowTemplates(true);
                }}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] hover:border-[#1E449E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] transition-colors min-h-[44px]"
              >
                <LayoutTemplate className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
                <span>20 Templates</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowAddModal(true);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>New Habit</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3.5 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Yes / No Rituals
              </span>
              <span className="text-lg font-display font-extrabold font-numeric text-[#C53024] dark:text-[#F26457]">
                {engineCounts.boolean}
              </span>
            </div>
            <div className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3.5 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Numeric Counters
              </span>
              <span className="text-lg font-display font-extrabold font-numeric text-[#1E449E] dark:text-[#6B94FF]">
                {engineCounts.numeric}
              </span>
            </div>
            <div className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3.5 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Quit Trackers
              </span>
              <span className="text-lg font-display font-extrabold font-numeric text-[#B45309] dark:text-[#F5B942]">
                {engineCounts.negative}
              </span>
            </div>
            <div className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3.5 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Avg Cadence
              </span>
              <span className="text-lg font-display font-extrabold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                {avgWeeklyTarget}d/wk
              </span>
            </div>
          </div>
        </section>

        {/* Search & Filter Controls */}
        <section
          aria-label="Filter habits"
          className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-4 sm:p-5 space-y-3.5"
        >
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4A5568] dark:text-[#98A4BE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by habit name, unit, cue note, or category..."
                aria-label="Search habits"
                className="w-full min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] pl-10 pr-11 py-2 text-base sm:text-sm text-[#111524] dark:text-[#F3F6FA] placeholder:text-[#4A5568] dark:placeholder:text-[#98A4BE] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="sm:w-56">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => {
                  soundFX.playClick();
                  setCategoryFilter(e.target.value);
                }}
                className="w-full min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3 py-2 text-base sm:text-xs font-bold text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
              >
                <option value="all">All Categories ({habits.length})</option>
                {availableCategories.map(([cat, count]) => (
                  <option key={cat} value={cat}>
                    {cat} ({count})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 w-full sm:w-auto">
              {ENGINE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = engineFilter === opt.id;
                const count =
                  opt.id === "all" ? habits.length : engineCounts[opt.id];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setEngineFilter(opt.id);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition-colors min-h-[44px] ${
                      active
                        ? "bg-[#111524] border-[#111524] text-white dark:bg-[#F3F6FA] dark:border-[#F3F6FA] dark:text-[#0E121E]"
                        : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#4A5568] dark:text-[#98A4BE] hover:border-[#1E449E]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{opt.label}</span>
                    <span className="font-mono font-numeric text-[11px] opacity-80">
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C53024]/35 bg-[#FDECEB] dark:bg-[#F26457]/15 text-[#C53024] dark:text-[#F26457] text-xs font-bold min-h-[44px]"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/35 text-[#C53024] dark:text-[#F26457] text-xs font-bold flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-12 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-2 border-[#1E449E] border-t-transparent rounded-full animate-spin" />
            <p className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE]">
              Loading habit ledger...
            </p>
          </div>
        )}

        {!loading && habits.length === 0 && (
          <div className="rounded-xl bg-white dark:bg-[#161B2A] border-2 border-[#111524]/20 dark:border-[#F3F6FA]/20 p-8 sm:p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 text-[#1E449E] dark:text-[#6B94FF] flex items-center justify-center mx-auto">
              <Target className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                No habits registered yet
              </h2>
              <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-md mx-auto">
                Create a habit from scratch or pick from 20 curated templates to begin your daily ledger.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowAddModal(true);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Habit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowTemplates(true);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] min-h-[44px]"
              >
                <LayoutTemplate className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
                <span>Browse 20 Templates</span>
              </button>
            </div>
          </div>
        )}

        {!loading && habits.length > 0 && filteredHabits.length === 0 && (
          <div className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-8 text-center space-y-3">
            <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
              No matching habits found
            </h2>
            <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
              Adjust your search query, tracking engine filter, or category selection.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E449E] hover:bg-[#173680] dark:bg-[#6B94FF] text-white dark:text-[#0E121E] text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px]"
            >
              <span>Show All {habits.length} Habits</span>
            </button>
          </div>
        )}

        {!loading && filteredHabits.length > 0 && (
          <section
            aria-label="Registered habits table"
            className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 overflow-hidden"
          >
            {/* Desktop Hairline Register Header */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-5 py-3 bg-[#F7FAFD] dark:bg-[#121726] border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 font-mono text-[11px] font-bold text-[#4A5568] dark:text-[#98A4BE]">
              <div className="col-span-5">Habit &amp; Cue Note</div>
              <div className="col-span-3">Engine &amp; Weekly Target</div>
              <div className="col-span-2">Routine &amp; Category</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            <div className="divide-y divide-[#111524]/12 dark:divide-[#F3F6FA]/12">
              {filteredHabits.map((habit) => {
                const inkColor = habit.color || "#C53024";
                const type = habit.habitType || "boolean";
                const routine =
                  ROUTINE_META[habit.timeOfDay || "anytime"] ||
                  ROUTINE_META.anytime;
                const RoutineIcon = routine.icon;
                const isConfirming = confirmDeleteId === habit.id;
                const isDeleting = deletingId === habit.id;

                return (
                  <div
                    key={habit.id}
                    className="p-4 sm:px-5 sm:py-4 flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-3.5 hover:bg-[#F7FAFD]/70 dark:hover:bg-[#121726]/60 transition-colors"
                  >
                    {/* Habit Identity */}
                    <div className="lg:col-span-5 flex items-start sm:items-center gap-3 min-w-0">
                      <div
                        aria-hidden="true"
                        className="w-10 h-10 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center flex-shrink-0"
                      >
                        <span
                          className="w-4 h-4 rounded-sm"
                          style={{ backgroundColor: inkColor }}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-display font-bold text-sm sm:text-base text-[#111524] dark:text-[#F3F6FA] truncate">
                          {habit.name}
                        </h3>
                        {habit.notes ? (
                          <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] truncate mt-0.5">
                            {habit.notes}
                          </p>
                        ) : (
                          <p className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] mt-0.5">
                            Active in Today board
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Engine & Cadence */}
                    <div className="lg:col-span-3 flex flex-wrap items-center gap-2">
                      {type === "numeric" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/25 dark:border-[#6B94FF]/30 text-[#1E449E] dark:text-[#6B94FF] font-mono font-numeric text-[11px] font-bold">
                          <Hash className="w-3 h-3" />
                          {habit.targetValue || 1} {habit.unit || "units"}
                        </span>
                      ) : type === "negative" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FEF3C7] dark:bg-[#F5B942]/15 border border-[#B45309]/30 dark:border-[#F5B942]/30 text-[#B45309] dark:text-[#F5B942] font-mono font-numeric text-[11px] font-bold">
                          <ShieldAlert className="w-3 h-3" />
                          Quit
                          {habit.costPerDay ? ` · $${habit.costPerDay}/d` : ""}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/25 dark:border-[#F26457]/30 text-[#C53024] dark:text-[#F26457] font-mono text-[11px] font-bold">
                          <CheckSquare className="w-3 h-3" />
                          Yes / No
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 font-mono font-numeric text-xs font-bold text-[#111524] dark:text-[#F3F6FA]">
                        <Calendar className="w-3.5 h-3.5 text-[#4A5568] dark:text-[#98A4BE]" />
                        {habit.targetDays || 7}d/wk
                      </span>
                    </div>

                    {/* Routine & Category */}
                    <div className="lg:col-span-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 font-semibold text-[#111524] dark:text-[#F3F6FA]">
                        <RoutineIcon className="w-3.5 h-3.5 text-[#1E449E] dark:text-[#6B94FF]" />
                        {routine.label}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#4A5568] dark:text-[#98A4BE]">
                        <Tag className="w-3 h-3 text-[#B45309] dark:text-[#F5B942]" />
                        {habit.category || "Other"}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="lg:col-span-2 flex flex-wrap items-center justify-between sm:justify-end gap-2 pt-1 lg:pt-0">
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          setEditingHabit(habit);
                        }}
                        aria-label={`Edit ${habit.name}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] hover:border-[#1E449E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] transition-colors min-h-[44px] min-w-[44px]"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#1E449E] dark:text-[#6B94FF]" />
                        <span>Edit</span>
                      </button>

                      {isConfirming ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(habit)}
                            disabled={isDeleting}
                            className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn disabled:opacity-50 min-h-[44px]"
                          >
                            {isDeleting ? "Deleting..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playClick();
                              setConfirmDeleteId(null);
                            }}
                            aria-label="Cancel deletion"
                            className="min-w-[44px] min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-white dark:bg-[#161B2A] flex items-center justify-center text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playClick();
                            setConfirmDeleteId(habit.id);
                          }}
                          aria-label={`Delete ${habit.name}`}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-white dark:bg-[#161B2A] hover:border-[#C53024] hover:text-[#C53024] dark:hover:border-[#F26457] dark:hover:text-[#F26457] text-xs font-bold text-[#4A5568] dark:text-[#98A4BE] transition-colors min-h-[44px] min-w-[44px]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <AnimatePresence>
        {showAddModal && (
          <AddHabitModal onClose={() => setShowAddModal(false)} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showTemplates && (
          <HabitTemplateModal onClose={() => setShowTemplates(false)} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {editingHabit && (
          <EditHabitModal
            habit={{
              id: editingHabit.id,
              name: editingHabit.name,
              color: editingHabit.color || "#C53024",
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
      </AnimatePresence>
    </div>
  );
}
