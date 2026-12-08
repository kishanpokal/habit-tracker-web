"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Plus,
  Layers,
  SlidersHorizontal,
  Trophy,
  Flame,
  Shield,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Share2,
} from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import AnimatedNumber from "./AnimatedNumber";
import { Habit, HabitLogMap, formatDate, formatFullDay, getDayName, getTimeGreeting } from "./types";

interface DashboardHeroBentoProps {
  userName: string;
  selectedDate: string;
  today: string;
  habits: Habit[];
  completedLogs: HabitLogMap;
  weekDates: string[];
  selectedCompletedCount: number;
  selectedProgressRate: number;
  bestActiveStreak: number;
  topStreakHabit: { name: string; streak: number } | null;
  weekPercent: number;
  totalWeekCompleted: number;
  totalWeekPossible: number;
  availableShields: number;
  totalQuitSavings: number;
  onAddHabit: () => void;
  onOpenTemplates: () => void;
  onOpenWeeklyReview: () => void;
  onSelectDate: (date: string) => void;
  onShareTopStreak: (habit: { name: string; streak: number }) => void;
}

export default function DashboardHeroBento({
  userName,
  selectedDate,
  today,
  habits,
  completedLogs,
  weekDates,
  selectedCompletedCount,
  selectedProgressRate,
  bestActiveStreak,
  topStreakHabit,
  weekPercent,
  totalWeekCompleted,
  totalWeekPossible,
  availableShields,
  totalQuitSavings,
  onAddHabit,
  onOpenTemplates,
  onOpenWeeklyReview,
  onSelectDate,
  onShareTopStreak,
}: DashboardHeroBentoProps) {
  const pct = Math.round(selectedProgressRate * 100);
  const remainingCount = Math.max(0, habits.length - selectedCompletedCount);
  const isPerfectDay = habits.length > 0 && remainingCount === 0;
  const ringCircumference = 2 * Math.PI * 24;
  const ringOffset = ringCircumference - ringCircumference * selectedProgressRate;

  const activeChainsCount = habits.filter((h) => completedLogs[h.id]?.has(today)).length;

  return (
    <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
      {/* ━━━━━ HERO COMMAND CARD (7 cols) ━━━━━ */}
      <SpotlightCard
        accentColor={isPerfectDay ? "#F5B942" : "#E54837"}
        spotlightOpacity={0.09}
        className="xl:col-span-7 p-5 sm:p-7 flex flex-col justify-between relative"
      >
        {/* Ambient corner aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20 dark:opacity-25 bg-gradient-to-br from-[#FF5C4A] via-[#F5B942] to-transparent"
        />

        <div className="space-y-4">
          {/* Status / Greeting Eyebrow */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-1 rounded-2xl sm:rounded-full bg-[#F5F4F0] dark:bg-[#1A1A20] border border-[#E2DFD7] dark:border-[#27272E]">
              <span className="relative flex h-2 w-2">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isPerfectDay ? "bg-[#D99B26] dark:bg-[#F5B942]" : "bg-[#E54837] dark:bg-[#FF5C4A]"
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isPerfectDay ? "bg-[#D99B26] dark:bg-[#F5B942]" : "bg-[#E54837] dark:bg-[#FF5C4A]"
                  }`}
                />
              </span>
              <span className="text-[11px] font-bold text-[#141416] dark:text-[#FAFAFA]">
                {getTimeGreeting()}, {userName}
              </span>
              <span className="text-[#D4D4D8] dark:text-[#3F3F46]">•</span>
              <span className="text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                {formatFullDay(selectedDate)}
              </span>
            </div>

            {isPerfectDay && (
              <motion.span
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#E54837]/15 to-[#D99B26]/20 border border-[#D99B26]/35 text-[11px] font-extrabold text-[#C93A2B] dark:text-[#F5B942]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Perfect Day Unlocked</span>
              </motion.span>
            )}
          </div>

          {/* Editorial Headline */}
          <div className="space-y-1.5 max-w-xl">
            <h1 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold font-display tracking-tight leading-[1.1] text-[#141416] dark:text-[#FAFAFA]">
              {habits.length === 0 ? (
                <>
                  Craft your daily{" "}
                  <span className="text-gradient-brand">ritual rhythm.</span>
                </>
              ) : isPerfectDay ? (
                <>
                  Every ritual{" "}
                  <span className="text-gradient-brand">sealed for today.</span>
                </>
              ) : (
                <>
                  Daily Habit{" "}
                  <span className="text-gradient-brand">Studio</span>
                </>
              )}
            </h1>

            <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
              {habits.length === 0
                ? "Start with 2 or 3 keystone habits. Check in daily to forge streaks and protect busy days."
                : isPerfectDay
                ? `All ${habits.length} daily habits completed for ${
                    selectedDate === today ? "today" : formatDate(selectedDate)
                  }. Your consistency compounds.`
                : `${remainingCount} ${
                    remainingCount === 1 ? "habit" : "habits"
                  } remaining to close ${
                    selectedDate === today ? "today's" : `${formatDate(selectedDate)}'s`
                  } ring — ${activeChainsCount} checked so far today.`}
            </p>
          </div>
        </div>

        {/* Action Cluster */}
        <div className="mt-6 pt-4 border-t border-[#E2DFD7]/70 dark:border-[#24242A]/80 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={onAddHabit}
              className="group relative overflow-hidden inline-flex items-center gap-2 px-4.5 py-2.5 rounded-xl bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] text-xs font-bold shadow-md shadow-black/15 dark:shadow-black/40 transition-all cursor-pointer"
            >
              <span className="w-4 h-4 rounded-md bg-gradient-to-br from-[#FF5C4A] to-[#F5B942] flex items-center justify-center text-white">
                <Plus className="w-3 h-3 stroke-[3]" />
              </span>
              <span>New Habit</span>
            </motion.button>

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={onOpenTemplates}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#16161B] border border-[#E2DFD7] dark:border-[#27272E] hover:border-[#D99B26]/50 text-xs font-bold text-[#141416] dark:text-[#FAFAFA] transition-colors cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-[#D99B26] dark:text-[#F5B942]" />
              <span>Templates</span>
            </motion.button>

            <Link
              href="/habits"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#16161B] border border-[#E2DFD7] dark:border-[#27272E] hover:border-[#71717A]/50 text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Manage</span>
            </Link>
          </div>

          <button
            onClick={onOpenWeeklyReview}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E54837]/10 dark:bg-[#FF5C4A]/12 border border-[#E54837]/20 dark:border-[#FF5C4A]/25 text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] hover:bg-[#E54837]/15 transition-colors cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span className="font-numeric">Scorecard • {weekPercent}%</span>
          </button>
        </div>
      </SpotlightCard>

      {/* ━━━━━ TELEMETRY BENTO 2×2 GRID (5 cols) ━━━━━ */}
      <div className="xl:col-span-5 grid grid-cols-2 gap-3.5">
        {/* KPI 1: Today's Completion Ring */}
        <SpotlightCard
          hoverLift
          accentColor="#E54837"
          className="p-4 sm:p-5 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                {selectedDate === today ? "Today's Ring" : "Selected Day"}
              </span>
              <div className="mt-1 flex items-baseline gap-1">
                <AnimatedNumber
                  value={pct}
                  suffix="%"
                  className="text-2xl sm:text-3xl font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]"
                />
              </div>
            </div>

            <div className="relative w-12 h-12 sm:w-14 sm:h-14 flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 60 60">
                <circle
                  cx="30"
                  cy="30"
                  r="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5.5"
                  className="text-[#ECEAE4] dark:text-[#1D1D24]"
                />
                <circle
                  cx="30"
                  cy="30"
                  r="24"
                  fill="none"
                  stroke="url(#heroRingGrad)"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-700 ease-out"
                />
                <defs>
                  <linearGradient id="heroRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FF5C4A" />
                    <stop offset="100%" stopColor="#F5B942" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                {isPerfectDay ? (
                  <CheckCircle2 className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />
                ) : (
                  <span className="text-[10px] font-extrabold font-numeric text-[#52525B] dark:text-[#A1A1AA]">
                    {selectedCompletedCount}/{habits.length}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#E2DFD7]/60 dark:border-[#24242A]/70 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#52525B] dark:text-[#A1A1AA]">
              {selectedCompletedCount} of {habits.length} done
            </span>
            <span className="font-bold text-[#E54837] dark:text-[#FF5C4A]">
              {isPerfectDay ? "100%" : `${remainingCount} left`}
            </span>
          </div>
        </SpotlightCard>

        {/* KPI 2: Peak Active Streak */}
        <SpotlightCard
          hoverLift
          accentColor="#F5B942"
          className="p-4 sm:p-5 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                Peak Streak
              </span>
              <div className="mt-1 flex items-baseline gap-1">
                <AnimatedNumber
                  value={bestActiveStreak}
                  className="text-2xl sm:text-3xl font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]"
                />
                <span className="text-xs font-bold text-[#71717A]">days</span>
              </div>
            </div>

            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#E54837]/15 to-[#D99B26]/20 border border-[#E54837]/25 flex items-center justify-center flex-shrink-0">
              <Flame className="w-5 h-5 text-[#E54837] dark:text-[#FF5C4A] fill-current" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#E2DFD7]/60 dark:border-[#24242A]/70 flex items-center justify-between gap-2 text-[11px]">
            <span className="font-medium text-[#52525B] dark:text-[#A1A1AA] truncate">
              {topStreakHabit && topStreakHabit.streak > 0
                ? topStreakHabit.name
                : "Start your chain"}
            </span>
            {topStreakHabit && topStreakHabit.streak > 0 && (
              <button
                onClick={() => onShareTopStreak(topStreakHabit)}
                className="p-1 rounded-md text-[#E54837] dark:text-[#FF5C4A] hover:bg-[#E54837]/10 transition-colors flex-shrink-0 cursor-pointer"
                title="Share top streak card"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </SpotlightCard>

        {/* KPI 3: Weekly Sparkline Bars */}
        <SpotlightCard
          hoverLift
          accentColor="#E54837"
          className="p-4 sm:p-5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
              Week Pace
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold font-numeric text-[#E54837] dark:text-[#FF5C4A]">
              <TrendingUp className="w-3 h-3" />
              {weekPercent}%
            </span>
          </div>

          {/* Interactive 7-day micro bar chart */}
          <div className="flex items-end justify-between gap-1.5 h-12 pt-1">
            {weekDates.map((d) => {
              const total = habits.length;
              const done = habits.filter((h) => completedLogs[h.id]?.has(d)).length;
              const ratio = total > 0 ? done / total : 0;
              const isSelected = d === selectedDate;
              const isDayToday = d === today;
              const barPct = total > 0 && done > 0 ? Math.max(18, Math.round(ratio * 100)) : 10;

              return (
                <button
                  key={d}
                  onClick={() => onSelectDate(d)}
                  title={`${formatDate(d)}: ${done}/${total} habits`}
                  className="flex-1 flex flex-col items-center gap-1 h-full justify-end group cursor-pointer"
                >
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      className={`w-full max-w-[14px] rounded-full transition-all duration-300 ${
                        done > 0
                          ? isSelected
                            ? "bg-gradient-to-t from-[#E54837] to-[#D99B26] dark:from-[#FF5C4A] dark:to-[#F5B942] shadow-xs"
                            : "bg-[#E54837]/55 dark:bg-[#FF5C4A]/55 group-hover:bg-[#E54837] dark:group-hover:bg-[#FF5C4A]"
                          : isSelected
                          ? "bg-[#141416]/25 dark:bg-white/25"
                          : "bg-[#ECEAE4] dark:bg-[#1F1F27] group-hover:bg-[#D4D0C7] dark:group-hover:bg-[#2B2B35]"
                      }`}
                      style={{ height: `${barPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[9px] font-bold leading-none ${
                      isSelected
                        ? "text-[#141416] dark:text-[#FAFAFA]"
                        : isDayToday
                        ? "text-[#E54837] dark:text-[#FF5C4A]"
                        : "text-[#71717A]"
                    }`}
                  >
                    {getDayName(d).charAt(0)}
                  </span>
                </button>
              );
            })}
          </div>
        </SpotlightCard>

        {/* KPI 4: Shields & Week Volume / Quit Savings */}
        <SpotlightCard
          hoverLift
          accentColor="#D99B26"
          className="p-4 sm:p-5 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                {totalQuitSavings > 0 ? "Quit Savings" : "Shield Vault"}
              </span>
              <div className="mt-1 flex items-baseline gap-1">
                {totalQuitSavings > 0 ? (
                  <AnimatedNumber
                    value={Math.round(totalQuitSavings)}
                    prefix="$"
                    className="text-2xl sm:text-3xl font-extrabold font-display text-[#D99B26] dark:text-[#F5B942]"
                  />
                ) : (
                  <>
                    <AnimatedNumber
                      value={availableShields}
                      className="text-2xl sm:text-3xl font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]"
                    />
                    <span className="text-xs font-bold text-[#71717A]">/ 2</span>
                  </>
                )}
              </div>
            </div>

            <div className="w-10 h-10 rounded-2xl bg-[#D99B26]/12 dark:bg-[#F5B942]/15 border border-[#D99B26]/30 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-[#D99B26] dark:text-[#F5B942]" />
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#E2DFD7]/60 dark:border-[#24242A]/70 flex items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold text-[#52525B] dark:text-[#A1A1AA] font-numeric">
              {totalWeekCompleted}/{totalWeekPossible || 0} this wk
            </span>
            <div className="flex items-center gap-1">
              {[0, 1].map((idx) => (
                <span
                  key={idx}
                  title={idx < availableShields ? "Streak shield ready" : "Shield used this week"}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    idx < availableShields
                      ? "bg-[#D99B26] dark:bg-[#F5B942] shadow-[0_0_8px_rgba(245,185,66,0.6)]"
                      : "bg-[#E2DFD7] dark:bg-[#27272E]"
                  }`}
                />
              ))}
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
