"use client";

import {
  SlidersHorizontal,
  FileSpreadsheet,
  FileText,
  Target,
  Flame,
  Sparkles,
  Award,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Layers,
  Compass,
  RotateCcw,
} from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import AnimatedNumber from "@/components/dashboard/AnimatedNumber";
import { Habit, TimeRange } from "./types";

interface AnalyticsHeroProps {
  habits: Habit[];
  selectedHabitId: string;
  onSelectHabitId: (id: string) => void;
  timeRange: TimeRange;
  onSelectTimeRange: (range: TimeRange) => void;
  customStart: string;
  customEnd: string;
  onChangeCustomStart: (v: string) => void;
  onChangeCustomEnd: (v: string) => void;
  activeTab: "overview" | "habits" | "insights";
  onSelectTab: (tab: "overview" | "habits" | "insights") => void;
  rangeLabel: string;
  stats: {
    completionRate: number;
    rateDelta: number;
    currentStreak: number;
    bestStreak: number;
    totalCompleted: number;
    totalPossible: number;
    totalShielded: number;
    perfectDays: number;
    avgDaily: string;
    consistencyScore: number;
  };
  onExportCSV: () => void;
  onExportPDF: () => void;
}

export default function AnalyticsHero({
  habits,
  selectedHabitId,
  onSelectHabitId,
  timeRange,
  onSelectTimeRange,
  customStart,
  customEnd,
  onChangeCustomStart,
  onChangeCustomEnd,
  activeTab,
  onSelectTab,
  rangeLabel,
  stats,
  onExportCSV,
  onExportPDF,
}: AnalyticsHeroProps) {
  const grade =
    stats.consistencyScore >= 90
      ? "S"
      : stats.consistencyScore >= 80
      ? "A+"
      : stats.consistencyScore >= 68
      ? "A"
      : stats.consistencyScore >= 52
      ? "B"
      : stats.consistencyScore >= 30
      ? "C"
      : "--";

  const selectedHabit = habits.find((h) => h.id === selectedHabitId);

  return (
    <div className="space-y-4">
      {/* Hero Focal Print Plate */}
      <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/20 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                {selectedHabit ? (
                  <>
                    Telemetry:{" "}
                    <span className="text-[#C53024] dark:text-[#F26457]">
                      {selectedHabit.name}
                    </span>
                  </>
                ) : (
                  "Studio Telemetry"
                )}
              </h1>
              {rangeLabel && (
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#1E449E] dark:text-[#6B94FF]">
                  {rangeLabel}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-2xl">
              Inspect rolling momentum, cohort trajectories, weekday dips, habit scatter correlations,
              and 30-day milestone forecasts.
            </p>
          </div>

          {/* Filter & Export Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-wrap">
            {/* Habit Scope Selector */}
            <div className="flex items-center gap-2 bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/18 dark:border-[#F3F6FA]/18 rounded-lg px-3 min-h-[44px]">
              <SlidersHorizontal className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0" />
              <select
                aria-label="Filter by habit"
                className="bg-transparent text-xs font-bold outline-none cursor-pointer text-[#111524] dark:text-[#F3F6FA] max-w-[190px] min-h-[44px]"
                value={selectedHabitId}
                onChange={(e) => onSelectHabitId(e.target.value)}
              >
                <option value="all" className="bg-white dark:bg-[#161B2A]">
                  All Habits ({habits.length})
                </option>
                {habits.map((h) => (
                  <option key={h.id} value={h.id} className="bg-white dark:bg-[#161B2A]">
                    {h.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Range Pill Group */}
            <div
              role="group"
              aria-label="Select date range"
              className="flex flex-wrap items-center gap-1 bg-[#EEF3F8] dark:bg-[#0E121E] p-1 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/14"
            >
              {[
                { id: "7d", l: "7D" },
                { id: "30d", l: "30D" },
                { id: "90d", l: "90D" },
                { id: "year", l: "1Y" },
                { id: "custom", l: "Custom" },
              ].map((t) => {
                const active = timeRange === t.id;
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => onSelectTimeRange(t.id as TimeRange)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-3 py-2 rounded-md text-xs font-mono font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#111524] dark:bg-[#F3F6FA] text-white dark:text-[#0E121E] shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#6B94FF]"
                        : "text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                    }`}
                  >
                    {t.l}
                  </button>
                );
              })}
            </div>

            {/* Exports */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExportCSV}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/20 dark:border-[#F3F6FA]/20 text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] dark:hover:border-[#6B94FF] riso-stamp-btn cursor-pointer"
                title="Download CSV log history"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#B45309] dark:text-[#F5B942]" />
                <span>CSV</span>
              </button>
              <button
                type="button"
                onClick={onExportPDF}
                className="riso-stamp-btn min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] shadow-[2px_2px_0px_#111524] cursor-pointer"
                title="Download PDF executive report"
              >
                <FileText className="w-4 h-4" />
                <span>PDF Report</span>
              </button>
            </div>
          </div>
        </div>

        {/* Custom Date Range Drawer */}
        {timeRange === "custom" && (
          <div className="pt-4 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
              Custom Window:
            </span>
            <input
              type="date"
              aria-label="Custom start date"
              value={customStart}
              onChange={(e) => onChangeCustomStart(e.target.value)}
              className="min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3 py-2 text-xs font-mono font-semibold text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
            />
            <span className="font-mono text-xs text-[#4A5568] dark:text-[#98A4BE]">to</span>
            <input
              type="date"
              aria-label="Custom end date"
              value={customEnd}
              onChange={(e) => onChangeCustomEnd(e.target.value)}
              className="min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3 py-2 text-xs font-mono font-semibold text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
            />
          </div>
        )}

        {/* Section Navigation Tabs */}
        <div className="pt-4 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Analytics sections"
            className="flex flex-wrap items-center gap-1.5 bg-[#EEF3F8] dark:bg-[#0E121E] p-1.5 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/14 w-full sm:w-auto"
          >
            {[
              { id: "overview", label: "Overview & Graphs", icon: BarChart3 },
              { id: "habits", label: "Habit Deep-Dive", icon: Layers },
              { id: "insights", label: "Forecasts & Coach", icon: Compass },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  key={tab.id}
                  onClick={() => onSelectTab(tab.id as "overview" | "habits" | "insights")}
                  className={`min-h-[44px] flex-1 sm:flex-initial px-3.5 py-2 rounded-md text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    active
                      ? "bg-white dark:bg-[#161B2A] text-[#111524] dark:text-[#F3F6FA] border border-[#111524]/25 dark:border-[#F3F6FA]/25 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#6B94FF]"
                      : "text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] border border-transparent"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 ${
                      active ? "text-[#C53024] dark:text-[#F26457]" : ""
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {selectedHabitId !== "all" && (
            <button
              type="button"
              onClick={() => onSelectHabitId("all")}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-[#C53024] dark:text-[#F26457] border border-[#C53024]/30 dark:border-[#F26457]/30 bg-[#FDECEB] dark:bg-[#F26457]/12 hover:bg-[#C53024] hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to All Habits</span>
            </button>
          )}
        </div>
      </section>

      {/* 4 Telemetry Bento KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Execution Rate + Prior Period Delta */}
        <SpotlightCard hoverLift className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] block">
                Execution Rate
              </span>
              <div className="mt-1">
                <AnimatedNumber
                  value={stats.completionRate}
                  suffix="%"
                  className="text-3xl font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]"
                />
              </div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/30 dark:border-[#F26457]/30 text-[#C53024] dark:text-[#F26457] flex items-center justify-center flex-shrink-0">
              <Target className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between text-xs gap-2">
            <span className="font-mono font-semibold text-[#4A5568] dark:text-[#98A4BE] font-numeric">
              {stats.totalCompleted} / {stats.totalPossible} check-ins
            </span>
            {stats.rateDelta !== 0 && (
              <span
                className={`inline-flex items-center gap-0.5 font-mono font-bold font-numeric ${
                  stats.rateDelta > 0
                    ? "text-[#C53024] dark:text-[#F26457]"
                    : "text-[#B45309] dark:text-[#F5B942]"
                }`}
              >
                {stats.rateDelta > 0 ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                {stats.rateDelta > 0 ? `+${stats.rateDelta}%` : `${stats.rateDelta}%`}
              </span>
            )}
          </div>
        </SpotlightCard>

        {/* Card 2: Streak Telemetry */}
        <SpotlightCard hoverLift className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] block">
                Active Streak
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <AnimatedNumber
                  value={stats.currentStreak}
                  className="text-3xl font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]"
                />
                <span className="font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
                  days
                </span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-[#FEF3C7] dark:bg-[#F5B942]/15 border border-[#B45309]/30 dark:border-[#F5B942]/30 text-[#B45309] dark:text-[#F5B942] flex items-center justify-center flex-shrink-0">
              <Flame className="w-4 h-4 fill-current" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between text-xs gap-2">
            <span className="font-medium text-[#4A5568] dark:text-[#98A4BE]">
              Peak in window
            </span>
            <span className="font-mono font-bold font-numeric text-[#B45309] dark:text-[#F5B942]">
              {stats.bestStreak}d record
            </span>
          </div>
        </SpotlightCard>

        {/* Card 3: Perfect Days & Shields */}
        <SpotlightCard hoverLift className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] block">
                Perfect Days
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <AnimatedNumber
                  value={stats.perfectDays}
                  className="text-3xl font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]"
                />
                <span className="font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
                  days
                </span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 dark:border-[#6B94FF]/30 text-[#1E449E] dark:text-[#6B94FF] flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between text-xs gap-2">
            <span className="font-medium text-[#4A5568] dark:text-[#98A4BE]">
              Shields used
            </span>
            <span className="font-mono font-bold font-numeric text-[#111524] dark:text-[#F3F6FA]">
              {stats.totalShielded} days
            </span>
          </div>
        </SpotlightCard>

        {/* Card 4: Consistency Grade & Pace */}
        <SpotlightCard hoverLift className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] block">
                Rhythm Grade
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold font-display text-[#C53024] dark:text-[#F26457]">
                  {grade}
                </span>
                <span className="font-mono text-xs font-bold font-numeric text-[#4A5568] dark:text-[#98A4BE]">
                  ({stats.consistencyScore}/100)
                </span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-lg bg-[#CCFBF1] dark:bg-[#2DD4BF]/15 border border-[#0F766E]/30 dark:border-[#2DD4BF]/30 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center flex-shrink-0">
              <Award className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between text-xs gap-2">
            <span className="font-medium text-[#4A5568] dark:text-[#98A4BE]">
              Daily output pace
            </span>
            <span className="font-mono font-bold font-numeric text-[#1E449E] dark:text-[#6B94FF]">
              {stats.avgDaily} / day
            </span>
          </div>
        </SpotlightCard>
      </section>
    </div>
  );
}
