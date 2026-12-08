"use client";

import { motion } from "framer-motion";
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
      : "—";

  const selectedHabit = habits.find((h) => h.id === selectedHabitId);

  return (
    <div className="space-y-4">
      {/* ━━━━━ HERO COMMAND SURFACE ━━━━━ */}
      <SpotlightCard className="p-5 sm:p-7 relative" spotlightOpacity={0.08}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 w-80 h-80 rounded-full blur-3xl opacity-20 dark:opacity-25 bg-gradient-to-br from-[#FF5C4A] via-[#F5B942] to-transparent"
        />

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F4F0] dark:bg-[#191920] border border-[#E2DFD7] dark:border-[#26262F]">
              <BarChart3 className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A]" />
              <span className="text-[11px] font-bold text-[#141416] dark:text-[#FAFAFA]">
                Habit Intelligence
              </span>
              <span className="text-[#D4D4D8] dark:text-[#3F3F46]">•</span>
              <span className="text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                {rangeLabel}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold font-display tracking-tight leading-[1.1] text-[#141416] dark:text-[#FAFAFA]">
              {selectedHabit ? (
                <>
                  Telemetry:{" "}
                  <span className="text-gradient-brand">{selectedHabit.name}</span>
                </>
              ) : (
                <>
                  Analytics &amp;{" "}
                  <span className="text-gradient-brand">Rhythm Telemetry</span>
                </>
              )}
            </h1>

            <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] max-w-2xl">
              Explore rolling momentum, cohort trajectories, weekday dips, habit scatter correlations,
              and 30-day milestone forecasts.
            </p>
          </div>

          {/* Right: Filter & Export Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-wrap">
            {/* Habit Scope Selector */}
            <div className="flex items-center gap-2 bg-[#FAF9F6] dark:bg-[#16161C] border border-[#E2DFD7] dark:border-[#26262F] rounded-xl px-3 py-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A] flex-shrink-0" />
              <select
                aria-label="Filter by habit"
                className="bg-transparent text-xs font-bold outline-none cursor-pointer text-[#141416] dark:text-[#FAFAFA] max-w-[180px]"
                value={selectedHabitId}
                onChange={(e) => onSelectHabitId(e.target.value)}
              >
                <option value="all" className="dark:bg-[#111114]">
                  All Habits ({habits.length})
                </option>
                {habits.map((h) => (
                  <option key={h.id} value={h.id} className="dark:bg-[#111114]">
                    {h.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Range Pill Group */}
            <div className="flex items-center bg-[#FAF9F6] dark:bg-[#16161C] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#26262F]">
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
                    key={t.id}
                    onClick={() => onSelectTimeRange(t.id as TimeRange)}
                    className={`relative px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? "text-white dark:text-[#09090B]"
                        : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="analyticsRangePill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#141416] dark:bg-[#FAFAFA] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{t.l}</span>
                  </button>
                );
              })}
            </div>

            {/* Exports */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={onExportCSV}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#FAF9F6] dark:bg-[#16161C] hover:border-[#D99B26]/50 border border-[#E2DFD7] dark:border-[#26262F] text-[#141416] dark:text-[#FAFAFA] transition-colors cursor-pointer"
                title="Download CSV log history"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#D99B26] dark:text-[#F5B942]" />
                <span>CSV</span>
              </button>
              <button
                onClick={onExportPDF}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] hover:opacity-90 transition-opacity shadow-xs cursor-pointer"
                title="Download PDF executive report"
              >
                <FileText className="w-3.5 h-3.5 text-[#FF5C4A] dark:text-[#E54837]" />
                <span>PDF Report</span>
              </button>
            </div>
          </div>
        </div>

        {/* Custom Date Range Drawer */}
        {timeRange === "custom" && (
          <div className="mt-4 pt-4 border-t border-[#E2DFD7]/70 dark:border-[#24242C] flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-[#71717A]">Custom Window:</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => onChangeCustomStart(e.target.value)}
              className="rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#16161C] px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#E54837]"
            />
            <span className="text-xs text-[#71717A]">to</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => onChangeCustomEnd(e.target.value)}
              className="rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#16161C] px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#E54837]"
            />
          </div>
        )}

        {/* Section Navigation Tabs */}
        <div className="mt-5 pt-4 border-t border-[#E2DFD7]/70 dark:border-[#24242C] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center bg-[#F5F4F0] dark:bg-[#16161C] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#26262F]">
            {[
              { id: "overview", label: "Overview & Graphs", icon: BarChart3 },
              { id: "habits", label: "Habit Deep-Dive", icon: Layers },
              { id: "insights", label: "Forecasts & Coach", icon: Compass },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onSelectTab(tab.id as "overview" | "habits" | "insights")}
                  className={`relative px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? "text-[#141416] dark:text-[#FAFAFA]"
                      : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="analyticsSectionTab"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[#23232C] shadow-xs border border-[#E2DFD7]/80 dark:border-[#32323D]"
                    />
                  )}
                  <Icon
                    className={`w-3.5 h-3.5 relative z-10 ${
                      active ? "text-[#E54837] dark:text-[#FF5C4A]" : ""
                    }`}
                  />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {selectedHabitId !== "all" && (
            <button
              onClick={() => onSelectHabitId("all")}
              className="text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] hover:underline cursor-pointer"
            >
              Reset to All Habits →
            </button>
          )}
        </div>
      </SpotlightCard>

      {/* ━━━━━ 4 TELEMETRY BENTO KPI CARDS ━━━━━ */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Card 1: Execution Rate + Prior Period Delta */}
        <SpotlightCard hoverLift accentColor="#E54837" className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                Execution Rate
              </span>
              <div className="mt-1">
                <AnimatedNumber
                  value={stats.completionRate}
                  suffix="%"
                  className="text-3xl font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]"
                />
              </div>
            </div>
            <div className="w-9 h-9 rounded-2xl bg-[#E54837]/12 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] flex items-center justify-center">
              <Target className="w-4.5 h-4.5" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#E2DFD7]/60 dark:border-[#24242C] flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#52525B] dark:text-[#A1A1AA] font-numeric">
              {stats.totalCompleted} / {stats.totalPossible} check-ins
            </span>
            {stats.rateDelta !== 0 && (
              <span
                className={`inline-flex items-center gap-0.5 font-extrabold font-numeric ${
                  stats.rateDelta > 0
                    ? "text-[#E54837] dark:text-[#FF5C4A]"
                    : "text-[#D99B26] dark:text-[#F5B942]"
                }`}
              >
                {stats.rateDelta > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {stats.rateDelta > 0 ? `+${stats.rateDelta}%` : `${stats.rateDelta}%`}
              </span>
            )}
          </div>
        </SpotlightCard>

        {/* Card 2: Streak Telemetry */}
        <SpotlightCard hoverLift accentColor="#F5B942" className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                Active Streak
              </span>
              <div className="mt-1 flex items-baseline gap-1">
                <AnimatedNumber
                  value={stats.currentStreak}
                  className="text-3xl font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]"
                />
                <span className="text-xs font-bold text-[#71717A]">days</span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-2xl bg-[#D99B26]/12 dark:bg-[#F5B942]/15 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center">
              <Flame className="w-4.5 h-4.5 fill-current" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#E2DFD7]/60 dark:border-[#24242C] flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#52525B] dark:text-[#A1A1AA]">
              Peak in window
            </span>
            <span className="font-extrabold font-numeric text-[#D99B26] dark:text-[#F5B942]">
              {stats.bestStreak}d record
            </span>
          </div>
        </SpotlightCard>

        {/* Card 3: Perfect Days & Shields */}
        <SpotlightCard hoverLift accentColor="#E54837" className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                Perfect Days
              </span>
              <div className="mt-1 flex items-baseline gap-1">
                <AnimatedNumber
                  value={stats.perfectDays}
                  className="text-3xl font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]"
                />
                <span className="text-xs font-bold text-[#71717A]">days</span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-2xl bg-[#E54837]/12 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] flex items-center justify-center">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#E2DFD7]/60 dark:border-[#24242C] flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#52525B] dark:text-[#A1A1AA]">
              Shields used
            </span>
            <span className="font-extrabold font-numeric text-[#141416] dark:text-[#FAFAFA]">
              {stats.totalShielded} days
            </span>
          </div>
        </SpotlightCard>

        {/* Card 4: Consistency Grade & Pace */}
        <SpotlightCard hoverLift accentColor="#D99B26" className="p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                Rhythm Grade
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold font-display text-gradient-brand">
                  {grade}
                </span>
                <span className="text-xs font-bold font-numeric text-[#71717A]">
                  ({stats.consistencyScore}/100)
                </span>
              </div>
            </div>
            <div className="w-9 h-9 rounded-2xl bg-[#D99B26]/12 dark:bg-[#F5B942]/15 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center">
              <Award className="w-4.5 h-4.5" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#E2DFD7]/60 dark:border-[#24242C] flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#52525B] dark:text-[#A1A1AA]">
              Daily output pace
            </span>
            <span className="font-extrabold font-numeric text-[#E54837] dark:text-[#FF5C4A]">
              {stats.avgDaily} / day
            </span>
          </div>
        </SpotlightCard>
      </section>
    </div>
  );
}
