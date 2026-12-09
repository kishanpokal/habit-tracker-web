"use client";

import { Check, Flame, Shield, CheckCircle2 } from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import {
  Habit,
  HabitLogMap,
  MAX_WEEKLY_SHIELDS,
  countShieldsInWeek,
  formatDate,
  getDayName,
} from "./types";

interface WeekMatrixViewProps {
  habits: Habit[];
  weekDates: string[];
  selectedDate: string;
  today: string;
  completedLogs: HabitLogMap;
  frozenLogs: HabitLogMap;
  shieldMode: boolean;
  onToggleShieldMode: (active: boolean) => void;
  onSelectDate: (date: string) => void;
  onToggleHabit: (habitId: string, date: string, checked: boolean) => void;
  onToggleStreakFreeze: (habitId: string, date: string) => void;
  getStreak: (habitId: string, asOfDate: string) => number;
}

export default function WeekMatrixView({
  habits,
  weekDates,
  selectedDate,
  today,
  completedLogs,
  frozenLogs,
  shieldMode,
  onToggleShieldMode,
  onSelectDate,
  onToggleHabit,
  onToggleStreakFreeze,
  getStreak,
}: WeekMatrixViewProps) {
  const totalWeekPossible = habits.length * 7;
  const totalWeekDone = habits.reduce(
    (acc, h) => acc + weekDates.filter((d) => completedLogs[h.id]?.has(d)).length,
    0
  );
  const weekShieldsUsed = weekDates[0]
    ? countShieldsInWeek(frozenLogs, weekDates[0])
    : 0;
  const weekShieldsRemaining = Math.max(0, MAX_WEEKLY_SHIELDS - weekShieldsUsed);

  return (
    <SpotlightCard className="p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
            Weekly Ledger Matrix
          </h2>
          <p className="font-mono text-xs text-[#4A5568] dark:text-[#98A4BE]">
            {formatDate(weekDates[0])} to {formatDate(weekDates[6])} · {totalWeekDone}/{totalWeekPossible} completed
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onToggleShieldMode(false)}
            className={`px-3 py-2 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors min-h-[44px] ${
              !shieldMode
                ? "bg-white dark:bg-[#161B2A] text-[#111524] dark:text-[#F3F6FA] border border-[#111524]/15 dark:border-[#F3F6FA]/15"
                : "text-[#4A5568] dark:text-[#98A4BE]"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#C53024] dark:text-[#F26457]" />
            <span>Stamp Mode</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleShieldMode(true)}
            className={`px-3 py-2 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors min-h-[44px] ${
              shieldMode
                ? "bg-[#B45309] text-white dark:bg-[#F5B942] dark:text-[#0E121E]"
                : "text-[#4A5568] dark:text-[#98A4BE] hover:text-[#B45309]"
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Shield ({weekShieldsRemaining}/2)</span>
          </button>
        </div>
      </div>

      {shieldMode && (
        <div className="px-3.5 py-2.5 rounded-lg bg-[#FEF3C7] dark:bg-[#F5B942]/12 border border-[#B45309]/40 flex flex-wrap items-center justify-between gap-2 text-xs text-[#92400E] dark:text-[#F5B942]">
          <div className="flex items-center gap-2 font-semibold">
            <Shield className="w-4 h-4 fill-current flex-shrink-0" />
            <span>
              Shield Mode: tap any past or today cell to guard a missed slot ({weekShieldsRemaining} left this week).
            </span>
          </div>
          <button
            type="button"
            onClick={() => onToggleShieldMode(false)}
            className="font-bold underline min-h-[44px] px-2 inline-flex items-center"
          >
            Exit Shield Mode
          </button>
        </div>
      )}

      {/* Mobile Compact Cards (zero horizontal overflow, high contrast) */}
      <div className="md:hidden space-y-3">
        {habits.map((h) => {
          const cnt = weekDates.filter((d) => completedLogs[h.id]?.has(d)).length;
          const rate = Math.round((cnt / 7) * 100);
          const streak = getStreak(h.id, today);
          const habitColor = h.color || "#C53024";

          return (
            <div
              key={h.id}
              className="p-2.5 sm:p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/14 dark:border-[#F3F6FA]/14 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                    style={{ backgroundColor: habitColor }}
                  />
                  <span className="text-sm font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                    {h.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs flex-shrink-0">
                  {streak > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-[#C53024] dark:text-[#F26457] font-bold">
                      <Flame className="w-3 h-3 fill-current" />
                      {streak}d
                    </span>
                  )}
                  <span className="font-bold text-[#4A5568] dark:text-[#98A4BE]">
                    {rate}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1">
                {weekDates.map((d) => {
                  const dDone = !!completedLogs[h.id]?.has(d);
                  const dFrozen = !!frozenLogs[h.id]?.has(d);
                  const isFuture = d > today;
                  const isDayToday = d === today;
                  const isSelected = d === selectedDate;
                  const canShield = shieldMode && !dDone && !isFuture;

                  return (
                    <button
                      key={d}
                      type="button"
                      disabled={isFuture || (shieldMode && dDone)}
                      onClick={() => {
                        if (isFuture) return;
                        if (shieldMode) {
                          if (!dDone) onToggleStreakFreeze(h.id, d);
                        } else {
                          onToggleHabit(h.id, d, !dDone);
                        }
                      }}
                      className={`py-2 rounded-lg border flex flex-col items-center justify-center gap-1 min-h-[46px] transition-colors ${
                        isFuture
                          ? "bg-[#EEF3F8]/60 dark:bg-[#121726]/60 border-[#111524]/10 dark:border-[#F3F6FA]/10 text-[#4A5568]/45 dark:text-[#98A4BE]/45 cursor-not-allowed"
                          : dDone
                          ? "text-white border-transparent"
                          : dFrozen
                          ? "bg-[#B45309] border-[#B45309] text-white dark:bg-[#F5B942] dark:text-[#0E121E]"
                          : canShield
                          ? "border-dashed border-[#B45309] bg-[#FEF3C7]/40 text-[#B45309] dark:text-[#F5B942]"
                          : "bg-white dark:bg-[#161B2A] border-[#111524]/15 dark:border-[#F3F6FA]/18 text-[#111524] dark:text-[#F3F6FA]"
                      } ${
                        isSelected
                          ? "ring-2 ring-offset-1 ring-[#1E449E] dark:ring-[#6B94FF]"
                          : isDayToday
                          ? "ring-1 ring-[#C53024] dark:ring-[#F26457]"
                          : ""
                      }`}
                      style={dDone && !isFuture ? { backgroundColor: habitColor } : undefined}
                    >
                      <span className="font-mono text-[11px] font-bold leading-none opacity-85">
                        {getDayName(d).slice(0, 2)}
                      </span>
                      {dDone ? (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      ) : dFrozen ? (
                        <Shield className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <span className="font-mono text-[11px] font-bold leading-none">
                          {new Date(d + "T00:00:00").getDate()}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Structured Ledger Table */}
      <div className="hidden md:block space-y-2.5">
        <div className="flex items-center gap-3 pb-2 border-b border-[#111524]/14 dark:border-[#F3F6FA]/14">
          <div className="w-52 flex-shrink-0 font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
            Habit
          </div>
          <div className="flex-1 grid grid-cols-7 gap-2">
            {weekDates.map((d) => {
              const isToday = d === today;
              const isSelected = d === selectedDate;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => onSelectDate(d)}
                  className={`py-1.5 rounded-lg text-center transition-colors ${
                    isSelected
                      ? "bg-[#111524] text-white dark:bg-[#F3F6FA] dark:text-[#0E121E]"
                      : isToday
                      ? "bg-[#FDECEB] dark:bg-[#F26457]/15 text-[#C53024] dark:text-[#F26457]"
                      : "hover:bg-[#EEF3F8] dark:hover:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE]"
                  }`}
                >
                  <span className="font-mono text-[10px] font-bold block leading-none">
                    {getDayName(d)}
                  </span>
                  <span className="text-xs font-extrabold font-numeric mt-1 block leading-none">
                    {new Date(d + "T00:00:00").getDate()}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="w-16 text-right font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
            Rate
          </div>
        </div>

        <div className="space-y-2">
          {habits.map((h) => {
            const cnt = weekDates.filter((d) => completedLogs[h.id]?.has(d)).length;
            const rate = Math.round((cnt / 7) * 100);
            const streak = getStreak(h.id, today);
            const habitColor = h.color || "#C53024";

            return (
              <div
                key={h.id}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12"
              >
                <div className="w-52 flex-shrink-0 flex items-center gap-2.5 pr-2 min-w-0">
                  <span
                    className="w-2.5 h-6 rounded-sm flex-shrink-0"
                    style={{ backgroundColor: habitColor }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                      {h.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                      {cnt}/7 days {streak > 0 ? `· ${streak}d` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-7 gap-2">
                  {weekDates.map((d) => {
                    const dDone = !!completedLogs[h.id]?.has(d);
                    const dFrozen = !!frozenLogs[h.id]?.has(d);
                    const isSelected = d === selectedDate;
                    const isFuture = d > today;
                    const canShield = shieldMode && !dDone && !isFuture;

                    return (
                      <button
                        key={d}
                        type="button"
                        disabled={shieldMode && (isFuture || dDone)}
                        onClick={() => {
                          if (shieldMode) {
                            if (!isFuture && !dDone) onToggleStreakFreeze(h.id, d);
                          } else {
                            onToggleHabit(h.id, d, !dDone);
                          }
                        }}
                        onContextMenu={(e) => {
                          if (!isFuture && !dDone) {
                            e.preventDefault();
                            onToggleStreakFreeze(h.id, d);
                          }
                        }}
                        aria-label={`${h.name} on ${formatDate(d)}`}
                        className={`h-11 rounded-lg border flex items-center justify-center riso-stamp-btn ${
                          dDone
                            ? "text-white border-transparent"
                            : dFrozen
                            ? "bg-[#FEF3C7] border-[#B45309] text-[#B45309] dark:bg-[#F5B942]/20 dark:text-[#F5B942]"
                            : canShield
                            ? "border-dashed border-[#B45309] bg-[#FEF3C7]/40 text-[#B45309]"
                            : "bg-white dark:bg-[#161B2A] border-[#111524]/15 dark:border-[#F3F6FA]/15 hover:border-[#1E449E]"
                        } ${
                          isSelected
                            ? "ring-2 ring-offset-1 ring-[#1E449E] dark:ring-[#6B94FF]"
                            : ""
                        }`}
                        style={dDone ? { backgroundColor: habitColor } : undefined}
                      >
                        {dDone && <Check className="w-4 h-4 stroke-[3]" />}
                        {dFrozen && <Shield className="w-3.5 h-3.5 fill-current" />}
                      </button>
                    );
                  })}
                </div>

                <div className="w-16 flex flex-col items-end gap-1">
                  <span className="font-mono text-xs font-bold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                    {rate}%
                  </span>
                  <div className="w-12 h-1.5 rounded-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 overflow-hidden">
                    <div
                      className="h-full origin-left transition-transform duration-200"
                      style={{
                        backgroundColor: habitColor,
                        transform: `scaleX(${rate / 100})`,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SpotlightCard>
  );
}
