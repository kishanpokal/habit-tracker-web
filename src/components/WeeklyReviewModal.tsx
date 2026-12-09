"use client";

import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { X, Calendar, Trophy, Zap, Shield, CheckCircle2 } from "lucide-react";

interface Habit {
  id: string;
  name: string;
  color: string;
  category?: string;
}

interface WeeklyReviewModalProps {
  habits: Habit[];
  logs: { [habitId: string]: Set<string> };
  weekDates: string[];
  streakFreezesAvailable?: number;
  onClose: () => void;
}

export default function WeeklyReviewModal({
  habits,
  logs,
  weekDates,
  streakFreezesAvailable = 2,
  onClose,
}: WeeklyReviewModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const stats = useMemo(() => {
    const totalPossible = habits.length * 7;
    let totalCompleted = 0;
    const dayTotals: { [date: string]: number } = {};
    const habitTotals: { [habitId: string]: number } = {};

    weekDates.forEach((d) => {
      dayTotals[d] = 0;
    });

    habits.forEach((h) => {
      habitTotals[h.id] = 0;
      const logSet = logs[h.id];
      if (logSet) {
        weekDates.forEach((d) => {
          if (logSet.has(d)) {
            totalCompleted++;
            dayTotals[d] = (dayTotals[d] || 0) + 1;
            habitTotals[h.id] = (habitTotals[h.id] || 0) + 1;
          }
        });
      }
    });

    const completionRate =
      totalPossible === 0 ? 0 : Math.round((totalCompleted / totalPossible) * 100);

    let bestDayDate = weekDates[0];
    let maxDayCompletions = -1;
    weekDates.forEach((d) => {
      if (dayTotals[d] > maxDayCompletions) {
        maxDayCompletions = dayTotals[d];
        bestDayDate = d;
      }
    });

    const bestDayName = new Date(bestDayDate + "T00:00:00").toLocaleDateString(
      "en-US",
      { weekday: "long" }
    );

    let topHabit = habits[0] || null;
    let maxHabitCompletions = -1;
    habits.forEach((h) => {
      if (habitTotals[h.id] > maxHabitCompletions) {
        maxHabitCompletions = habitTotals[h.id];
        topHabit = h;
      }
    });

    return {
      totalPossible,
      totalCompleted,
      completionRate,
      bestDayName,
      maxDayCompletions,
      topHabit,
      maxHabitCompletions,
    };
  }, [habits, logs, weekDates]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111524]/50 dark:bg-[#06080F]/75 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Weekly Scorecard"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 6, scale: 0.98 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-lg rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/22 dark:border-[#F3F6FA]/22 shadow-xl overflow-hidden my-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#EEF3F8] dark:bg-[#121726] border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#C53024] text-white dark:bg-[#F26457] dark:text-[#0E121E] flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                Weekly Scorecard
              </h2>
              <p className="text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
                7-Day Consistency Ledger
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close weekly scorecard"
            className="w-11 h-11 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[80vh]">
          <div className="rounded-xl border border-[#1E449E]/45 dark:border-[#6B94FF]/45 bg-[#E9EFFC]/70 dark:bg-[#6B94FF]/12 p-5 text-center">
            <span className="text-4xl sm:text-5xl font-display font-extrabold font-numeric text-[#1E449E] dark:text-[#6B94FF]">
              {stats.completionRate}%
            </span>
            <p className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mt-1">
              Weekly Consistency Rate
            </p>
            <p className="text-xs font-mono text-[#4A5568] dark:text-[#98A4BE] mt-1">
              {stats.totalCompleted} of {stats.totalPossible} scheduled slots logged
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
                <Calendar className="w-3.5 h-3.5 text-[#C53024] dark:text-[#F26457]" />
                <span>Peak Day</span>
              </div>
              <p className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                {stats.bestDayName}
              </p>
              <p className="text-xs font-mono text-[#C53024] dark:text-[#F26457] font-semibold">
                {stats.maxDayCompletions} habits done
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
                <Zap className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F5B942]" />
                <span>Anchor Habit</span>
              </div>
              <p className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                {stats.topHabit?.name || "None yet"}
              </p>
              <p className="text-xs font-mono text-[#B45309] dark:text-[#F5B942] font-semibold">
                {stats.maxHabitCompletions > 0
                  ? `${stats.maxHabitCompletions}/7 days`
                  : "Ready today"}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FEF3C7]/60 dark:bg-[#F5B942]/10 border border-[#B45309]/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#B45309] text-white dark:bg-[#F5B942] dark:text-[#0E121E] flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA]">
                  Weekly Streak Shields
                </p>
                <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                  {streakFreezesAvailable} reserve{streakFreezesAvailable === 1 ? "" : "s"} remaining
                </p>
              </div>
            </div>
            <span className="text-sm font-mono font-bold text-[#B45309] dark:text-[#F5B942]">
              {streakFreezesAvailable} / 2
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] rounded-lg text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn flex items-center justify-center gap-2 min-h-[44px]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Back to Today Board</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
