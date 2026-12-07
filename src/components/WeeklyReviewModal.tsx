"use client";

import { useMemo } from "react";
import { X, Calendar, Trophy, Zap, Shield, Sparkles, CheckCircle2 } from "lucide-react";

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

    const completionRate = totalPossible === 0 ? 0 : Math.round((totalCompleted / totalPossible) * 100);

    let bestDayDate = weekDates[0];
    let maxDayCompletions = -1;
    weekDates.forEach((d) => {
      if (dayTotals[d] > maxDayCompletions) {
        maxDayCompletions = dayTotals[d];
        bestDayDate = d;
      }
    });

    const bestDayName = new Date(bestDayDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" });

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] shadow-2xl overflow-hidden my-auto flex flex-col">
        <div className="bg-gradient-to-r from-[#E54837] via-[#C93A2B] to-[#D99B26] p-5 sm:p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#FEF08A] bg-black/20 px-2 py-0.5 rounded-full">
                Weekly Digest
              </span>
              <h2 className="text-xl sm:text-2xl font-black font-display mt-0.5 text-white">Weekly Scorecard</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-black/20 hover:bg-black/30 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[80vh]">
          <div className="bg-gradient-to-br from-[#E54837]/10 via-[#D99B26]/5 to-[#F59E0B]/10 rounded-2xl border border-[#E54837]/20 p-5 text-center">
            <span className="text-4xl sm:text-5xl font-black font-display text-gradient-brand">
              {stats.completionRate}%
            </span>
            <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA] uppercase tracking-wider mt-1">
              Weekly Consistency
            </p>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-1">
              {stats.totalCompleted} of {stats.totalPossible} check-ins completed this week
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-[#F5F4F0] dark:bg-[#09090B] border border-[#E2DFD7] dark:border-[#24242A] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#52525B] dark:text-[#A1A1AA]">
                <Calendar className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A]" />
                <span>Best Day</span>
              </div>
              <p className="text-base font-black font-display text-[#141416] dark:text-[#FAFAFA]">
                {stats.bestDayName}
              </p>
              <p className="text-[11px] text-[#E54837] dark:text-[#FF5C4A] font-semibold">
                {stats.maxDayCompletions} habits done
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F4F0] dark:bg-[#09090B] border border-[#E2DFD7] dark:border-[#24242A] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#52525B] dark:text-[#A1A1AA]">
                <Zap className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
                <span>Top Habit</span>
              </div>
              <p className="text-base font-black font-display text-[#141416] dark:text-[#FAFAFA] truncate">
                {stats.topHabit?.name || "None yet"}
              </p>
              <p className="text-[11px] text-[#D97706] dark:text-[#FBBF24] font-semibold">
                {stats.maxHabitCompletions > 0 ? `${stats.maxHabitCompletions}/7 days active` : "Start today"}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#D99B26]/10 border border-[#D99B26]/25 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#D99B26]/15 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA]">Streak Shields</p>
                <p className="text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                  {streakFreezesAvailable} freeze safeguard{streakFreezesAvailable === 1 ? "" : "s"} left this week
                </p>
              </div>
            </div>
            <span className="text-sm font-black font-display text-[#D99B26] dark:text-[#F5B942]">
              {streakFreezesAvailable} / 2
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F5F4F0] dark:bg-[#09090B] border border-[#E2DFD7] dark:border-[#24242A] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#E54837] dark:text-[#FF5C4A]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next Week&apos;s Note</span>
            </div>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed font-medium">
              {stats.completionRate >= 80
                ? "Awesome consistency! Keep protecting your morning anchor and let your streaks keep compounding."
                : stats.completionRate >= 50
                ? "Steady progress! Try checking off one small morning habit right after waking up."
                : "Every week is a fresh page. Pick just one keystone habit tomorrow and build from there."}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Back to Today&apos;s Habits</span>
          </button>
        </div>
      </div>
    </div>
  );
}
