"use client";

import AnimatedNumber from "./AnimatedNumber";
import { DashboardViewMode } from "./types";
import {
  Plus,
  LayoutTemplate,
  Flame,
  Shield,
  CheckCheck,
  Trophy,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";

interface DashboardHeroBentoProps {
  userName: string;
  selectedDate: string;
  today: string;
  completedCount: number;
  totalCount: number;
  bestStreak: number;
  topStreakHabitName?: string | null;
  weekPercent: number;
  availableShields: number;
  viewMode: DashboardViewMode;
  railOpen: boolean;
  onToggleRail: () => void;
  onChangeView: (mode: DashboardViewMode) => void;
  onCompleteAll: () => void;
  onOpenNewHabit: () => void;
  onOpenTemplates: () => void;
  onOpenWeeklyReview: () => void;
}

export default function DashboardHeroBento({
  userName,
  selectedDate,
  today,
  completedCount,
  totalCount,
  bestStreak,
  weekPercent,
  availableShields,
  viewMode,
  railOpen,
  onToggleRail,
  onChangeView,
  onCompleteAll,
  onOpenNewHabit,
  onOpenTemplates,
  onOpenWeeklyReview,
}: DashboardHeroBentoProps) {
  const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const allDone = totalCount > 0 && completedCount >= totalCount;

  const formattedDay = new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Morning Ledger" : hour < 17 ? "Afternoon Ledger" : "Evening Ledger";

  return (
    <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/20 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-5 sm:p-6 space-y-5">
      {/* Top Row: Heading + Primary Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
              {greeting}, {userName}
            </h1>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#1E449E] dark:text-[#6B94FF]">
              {selectedDate === today ? `Today · ${formattedDay}` : formattedDay}
            </span>
          </div>
          <p className="hidden lg:block text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
            Press <kbd className="font-mono px-1.5 py-0.5 rounded border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E]">N</kbd> to add a habit or switch between Today, Week, and Month views with <kbd className="font-mono px-1.5 py-0.5 rounded border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E]">1</kbd>–<kbd className="font-mono px-1.5 py-0.5 rounded border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E]">3</kbd>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenTemplates}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] min-h-[44px]"
          >
            <LayoutTemplate className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
            <span>20 Templates</span>
          </button>

          {!allDone && totalCount > 0 && viewMode === "today" && (
            <button
              type="button"
              onClick={onCompleteAll}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#1E449E]/40 bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] hover:bg-[#1E449E] hover:text-white transition-colors min-h-[44px]"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Stamp Remaining</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNewHabit}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>New Habit</span>
          </button>

          <button
            type="button"
            onClick={onToggleRail}
            aria-label={railOpen ? "Hide sidebar companion panel" : "Show sidebar companion panel"}
            className="hidden xl:inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#111524]/18 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E]"
          >
            {railOpen ? (
              <PanelRightClose className="w-4 h-4" />
            ) : (
              <PanelRightOpen className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Bottom Row: Telemetry Strip & Mode Switcher */}
      <div className="pt-4 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          <div className="rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3 py-2.5">
            <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
              Day Progress
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-display font-extrabold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                <AnimatedNumber value={pct} suffix="%" />
              </span>
              <span className="font-mono text-xs text-[#4A5568] dark:text-[#98A4BE]">
                ({completedCount}/{totalCount})
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 overflow-hidden">
              <div
                className="w-full h-full bg-[#C53024] dark:bg-[#F26457] origin-left transition-transform duration-200"
                style={{ transform: `scaleX(${pct / 100})` }}
              />
            </div>
          </div>

          <div className="rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3 py-2.5">
            <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
              Top Streak
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Flame className="w-4 h-4 text-[#C53024] dark:text-[#F26457] fill-current" />
              <span className="text-lg font-display font-extrabold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                {bestStreak}d
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenWeeklyReview}
            className="rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3 py-2.5 text-left hover:border-[#1E449E] transition-colors"
          >
            <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
              Week Pulse
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Trophy className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
              <span className="text-lg font-display font-extrabold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                {weekPercent}%
              </span>
            </div>
          </button>

          <div className="rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3 py-2.5">
            <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
              Streak Shields
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Shield className="w-4 h-4 text-[#B45309] dark:text-[#F5B942]" />
              <span className="text-lg font-display font-extrabold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                {availableShields}/2
              </span>
            </div>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div
          role="tablist"
          aria-label="Dashboard view mode"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 self-start md:self-auto"
        >
          {(
            [
              { id: "today", label: "Today", key: "1" },
              { id: "week", label: "Week Grid", key: "2" },
              { id: "month", label: "Month", key: "3" },
            ] as const
          ).map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeView(mode.id)}
                className={`px-3 py-2 rounded-md text-xs font-bold transition-colors min-h-[44px] ${
                  active
                    ? "bg-[#111524] text-white dark:bg-[#F3F6FA] dark:text-[#0E121E]"
                    : "text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
