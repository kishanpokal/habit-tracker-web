"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Shield,
  Sparkles,
} from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { Habit, HabitLogMap, MAX_WEEKLY_SHIELDS, formatDate, getMonthMatrix } from "./types";

interface MonthCalendarViewProps {
  habits: Habit[];
  today: string;
  completedLogs: HabitLogMap;
  frozenLogs: HabitLogMap;
  availableShields: number;
  getStreak: (habitId: string, asOfDate: string) => number;
  shieldMode: boolean;
  onToggleShieldMode: (enabled: boolean) => void;
  onToggleHabit: (habitId: string, date: string, checked: boolean) => void;
  onToggleStreakFreeze: (habitId: string, date: string) => void;
}

const WEEKDAY_HEADERS = ["M", "T", "W", "T", "F", "S", "S"];

export default function MonthCalendarView({
  habits,
  today,
  completedLogs,
  frozenLogs,
  availableShields,
  getStreak,
  shieldMode,
  onToggleShieldMode,
  onToggleHabit,
  onToggleStreakFreeze,
}: MonthCalendarViewProps) {
  const [todayYear, todayMonth] = today.split("-").map(Number);
  const [cursor, setCursor] = useState<{ year: number; monthIndex: number }>({
    year: todayYear,
    monthIndex: todayMonth - 1,
  });

  const isCurrentMonth = cursor.year === todayYear && cursor.monthIndex === todayMonth - 1;

  const { label, cells, allDates } = useMemo(
    () => getMonthMatrix(cursor.year, cursor.monthIndex),
    [cursor.year, cursor.monthIndex]
  );

  const elapsedDates = useMemo(() => allDates.filter((d) => d <= today), [allDates, today]);

  const { totalDoneInMonth, totalFrozenInMonth, monthAdherence } = useMemo(() => {
    let doneCount = 0;
    let frozenCount = 0;
    for (const h of habits) {
      for (const d of elapsedDates) {
        if (completedLogs[h.id]?.has(d)) doneCount++;
        if (frozenLogs[h.id]?.has(d)) frozenCount++;
      }
    }
    const possible = habits.length * elapsedDates.length;
    return {
      totalDoneInMonth: doneCount,
      totalFrozenInMonth: frozenCount,
      monthAdherence: possible === 0 ? 0 : Math.round((doneCount / possible) * 100),
    };
  }, [habits, elapsedDates, completedLogs, frozenLogs]);

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const nextDate = new Date(prev.year, prev.monthIndex + delta, 1);
      return { year: nextDate.getFullYear(), monthIndex: nextDate.getMonth() };
    });
  };

  const jumpCurrentMonth = () => {
    setCursor({ year: todayYear, monthIndex: todayMonth - 1 });
  };

  return (
    <div className="space-y-4">
      {/* Top Month Navigation & Shield Mode Control Bar */}
      <SpotlightCard className="p-4 sm:p-5 space-y-3.5" spotlightOpacity={0.05}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1 bg-[#F5F4F0] dark:bg-[#17171D] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242A]">
              <button
                onClick={() => shiftMonth(-1)}
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#24242D] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors cursor-pointer"
                title="Previous month"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2.5 text-xs sm:text-sm font-bold text-[#141416] dark:text-[#FAFAFA] whitespace-nowrap min-w-[126px] text-center">
                {label}
              </span>
              <button
                onClick={() => shiftMonth(1)}
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#24242D] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors cursor-pointer"
                title="Next month"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {!isCurrentMonth && (
              <button
                onClick={jumpCurrentMonth}
                className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/20 hover:bg-[#E54837]/15 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>This Month</span>
              </button>
            )}

            <div className="hidden md:flex items-center gap-2 text-[11px] font-bold font-numeric">
              <span className="px-2.5 py-1 rounded-full bg-[#FAF9F6] dark:bg-[#16161C] border border-[#E2DFD7] dark:border-[#24242C] text-[#52525B] dark:text-[#A1A1AA]">
                {monthAdherence}% consistency
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#FAF9F6] dark:bg-[#16161C] border border-[#E2DFD7] dark:border-[#24242C] text-[#52525B] dark:text-[#A1A1AA]">
                {totalDoneInMonth} check-ins
              </span>
              {totalFrozenInMonth > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-[#F5B942]/15 border border-[#D99B26]/30 text-[#B45309] dark:text-[#F5B942]">
                  {totalFrozenInMonth} shielded
                </span>
              )}
            </div>
          </div>

          {/* Click Mode Switcher: Check-in vs Use Shield */}
          <div className="inline-flex items-center gap-1 bg-[#F5F4F0] dark:bg-[#16161C] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242C] self-start sm:self-auto">
            <button
              onClick={() => onToggleShieldMode(false)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                !shieldMode
                  ? "bg-white dark:bg-[#23232C] text-[#141416] dark:text-[#FAFAFA] shadow-xs border border-[#E2DFD7]/80 dark:border-[#32323D]"
                  : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
              }`}
            >
              <CheckCircle2
                className={`w-3.5 h-3.5 ${!shieldMode ? "text-[#E54837] dark:text-[#FF5C4A]" : ""}`}
              />
              <span>Check-in</span>
            </button>

            <button
              onClick={() => onToggleShieldMode(true)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                shieldMode
                  ? "bg-[#F5B942]/20 text-[#B45309] dark:text-[#F5B942] shadow-xs border border-[#D99B26]/45 dark:border-[#F5B942]/40"
                  : "text-[#71717A] hover:text-[#B45309] dark:hover:text-[#F5B942]"
              }`}
            >
              <Shield className={`w-3.5 h-3.5 ${shieldMode ? "fill-current" : ""}`} />
              <span>Use Shield</span>
              <span
                className={`text-[10px] font-numeric px-1.5 py-0.5 rounded-full leading-none ${
                  shieldMode
                    ? "bg-[#D99B26]/20 dark:bg-[#F5B942]/25 text-[#92400E] dark:text-[#F5B942]"
                    : "bg-[#ECEAE4] dark:bg-[#22222B] text-[#71717A]"
                }`}
              >
                {availableShields}/{MAX_WEEKLY_SHIELDS}
              </span>
            </button>
          </div>
        </div>

        {shieldMode && (
          <div className="px-3.5 py-2.5 rounded-2xl bg-[#F5B942]/12 border border-[#D99B26]/35 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#92400E] dark:text-[#F5B942] font-semibold">
              <Shield className="w-4 h-4 fill-current flex-shrink-0" />
              <span>
                Shield Mode: tap any missed or pending date up to today to protect your streak (2 shields per Mon–Sun week).
              </span>
            </div>
            <button
              onClick={() => onToggleShieldMode(false)}
              className="text-[11px] font-bold underline text-[#92400E] dark:text-[#F5B942] cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </SpotlightCard>

      {/* Per-Habit Calendar Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {habits.map((h) => {
          const habitColor = h.color || "#E54837";
          const currentStreak = getStreak(h.id, today);
          const doneDays = elapsedDates.filter((d) => completedLogs[h.id]?.has(d)).length;
          const frozenDays = elapsedDates.filter((d) => frozenLogs[h.id]?.has(d)).length;
          const rate =
            elapsedDates.length === 0 ? 0 : Math.round((doneDays / elapsedDates.length) * 100);
          const todayDone = !!completedLogs[h.id]?.has(today);
          const todayFrozen = !!frozenLogs[h.id]?.has(today);

          return (
            <SpotlightCard
              key={h.id}
              hoverLift
              accentColor={habitColor}
              spotlightOpacity={0.07}
              className="p-4 sm:p-5 flex flex-col justify-between gap-3.5"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor: habitColor,
                      boxShadow: `0 0 10px ${habitColor}66`,
                    }}
                  />
                  <div className="min-w-0">
                    <h3 className="font-bold font-display text-sm sm:text-[15px] text-[#141416] dark:text-[#FAFAFA] truncate">
                      {h.name}
                    </h3>
                    <p className="text-[11px] font-medium text-[#71717A] font-numeric">
                      {doneDays}/{elapsedDates.length} days ({rate}%)
                    </p>
                  </div>
                </div>

                {currentStreak > 0 && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold font-numeric flex-shrink-0"
                    style={{
                      backgroundColor: `${habitColor}16`,
                      color: habitColor,
                    }}
                  >
                    <Flame className="w-3 h-3 fill-current" />
                    {currentStreak}d
                  </span>
                )}
              </div>

              {/* Calendar Grid */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {WEEKDAY_HEADERS.map((wd, idx) => (
                    <span
                      key={idx}
                      className="text-[9px] font-bold uppercase tracking-wider text-[#71717A]"
                    >
                      {wd}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {cells.map((dayStr, idx) => {
                    if (!dayStr) {
                      return <div key={`empty-${idx}`} className="aspect-square" />;
                    }

                    const dayNum = Number(dayStr.slice(8));
                    const isFuture = dayStr > today;
                    const isDayToday = dayStr === today;
                    const dDone = !!completedLogs[h.id]?.has(dayStr);
                    const dFrozen = !!frozenLogs[h.id]?.has(dayStr);
                    const canShield = !isFuture && !dDone;

                    const handleClick = () => {
                      if (isFuture) return;
                      if (shieldMode) {
                        if (!dDone) onToggleStreakFreeze(h.id, dayStr);
                        return;
                      }
                      onToggleHabit(h.id, dayStr, !dDone);
                    };

                    return (
                      <button
                        key={dayStr}
                        onClick={handleClick}
                        onContextMenu={(e) => {
                          if (canShield) {
                            e.preventDefault();
                            onToggleStreakFreeze(h.id, dayStr);
                          }
                        }}
                        disabled={isFuture || (shieldMode && dDone)}
                        title={
                          isFuture
                            ? `${formatDate(dayStr)} • Upcoming`
                            : shieldMode
                            ? dDone
                              ? `${formatDate(dayStr)} • Completed`
                              : dFrozen
                              ? `${formatDate(dayStr)} • Click to remove shield`
                              : `${formatDate(dayStr)} • Click to apply Streak Shield`
                            : `${formatDate(dayStr)}${
                                dDone
                                  ? " • Completed"
                                  : dFrozen
                                  ? " • Shielded (right-click to remove)"
                                  : " • Click to check, right-click to shield"
                              }`
                        }
                        className={`relative aspect-square rounded-lg text-[11px] font-bold font-numeric flex items-center justify-center transition-all ${
                          isFuture
                            ? "bg-[#F5F4F0]/50 dark:bg-[#17171D]/45 text-[#A1A1AA] dark:text-[#52525E] opacity-35 cursor-not-allowed"
                            : dDone
                            ? shieldMode
                              ? "text-white opacity-75 cursor-not-allowed"
                              : "text-white hover:scale-105 cursor-pointer"
                            : dFrozen
                            ? "bg-[#F5B942]/22 border border-[#D99B26] dark:border-[#F5B942] text-[#B45309] dark:text-[#F5B942] hover:scale-105 cursor-pointer"
                            : shieldMode
                            ? "bg-[#F5B942]/6 border border-dashed border-[#D99B26]/65 text-[#B45309] dark:text-[#F5B942] hover:bg-[#F5B942]/18 hover:scale-105 cursor-pointer"
                            : "bg-[#FAF9F6] dark:bg-[#16161C] border border-[#E2DFD7]/80 dark:border-[#24242C] text-[#52525B] dark:text-[#A1A1AA] hover:border-[#71717A] hover:scale-105 cursor-pointer"
                        } ${
                          isDayToday
                            ? "ring-2 ring-offset-1 ring-[#141416] dark:ring-[#FAFAFA] dark:ring-offset-[#111114]"
                            : ""
                        }`}
                        style={
                          dDone && !isFuture
                            ? {
                                backgroundColor: habitColor,
                                boxShadow: `0 2px 8px -2px ${habitColor}70`,
                              }
                            : {}
                        }
                      >
                        {dFrozen ? (
                          <span className="flex flex-col items-center leading-none">
                            <Shield className="w-2.5 h-2.5 fill-current" />
                            <span className="text-[8px] mt-0.5">{dayNum}</span>
                          </span>
                        ) : (
                          <span>{dayNum}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-2.5 border-t border-[#E2DFD7]/60 dark:border-[#24242A] flex items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-3 text-[#71717A] font-semibold font-numeric">
                  <span>{doneDays} done</span>
                  {frozenDays > 0 && (
                    <span className="text-[#B45309] dark:text-[#F5B942]">
                      {frozenDays} shielded
                    </span>
                  )}
                </div>

                {isCurrentMonth && !todayDone && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onToggleStreakFreeze(h.id, today)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                        todayFrozen
                          ? "bg-[#F5B942]/20 text-[#B45309] dark:text-[#F5B942]"
                          : "bg-[#FAF9F6] dark:bg-[#17171E] border border-[#E2DFD7] dark:border-[#282832] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#B45309] dark:hover:text-[#F5B942]"
                      }`}
                      title={todayFrozen ? "Remove today's shield" : "Shield today"}
                    >
                      <Shield className={`w-3 h-3 ${todayFrozen ? "fill-current" : ""}`} />
                      <span>{todayFrozen ? "Shielded" : "Shield"}</span>
                    </button>

                    <button
                      onClick={() => onToggleHabit(h.id, today, true)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-bold text-white transition-opacity hover:opacity-90 cursor-pointer"
                      style={{ backgroundColor: habitColor }}
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>Done</span>
                    </button>
                  </div>
                )}
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
}
