"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Shield, Flame, Check, CheckCircle2 } from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import {
  Habit,
  HabitLogMap,
  MAX_WEEKLY_SHIELDS,
  countShieldsInWeek,
  formatDate,
} from "./types";

interface MonthCalendarViewProps {
  habits: Habit[];
  completedLogs: HabitLogMap;
  frozenLogs: HabitLogMap;
  today: string;
  shieldMode: boolean;
  onToggleShieldMode: (active: boolean) => void;
  onToggleHabit: (habitId: string, date: string, checked: boolean) => void;
  onToggleStreakFreeze: (habitId: string, date: string) => void;
  getStreak: (habitId: string, asOfDate: string) => number;
}

const WEEKDAY_HEADERS = ["M", "T", "W", "T", "F", "S", "S"];

export default function MonthCalendarView({
  habits,
  completedLogs,
  frozenLogs,
  today,
  shieldMode,
  onToggleShieldMode,
  onToggleHabit,
  onToggleStreakFreeze,
  getStreak,
}: MonthCalendarViewProps) {
  const [cursor, setCursor] = useState(() => {
    const [y, m] = today.split("-").map(Number);
    return { year: y, month: m - 1 };
  });

  const { year, month } = cursor;

  const { label, cells, elapsedDates, isCurrentMonth } = useMemo(() => {
    const first = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();
    const startOffset = (first.getDay() + 6) % 7;

    const list: (string | null)[] = Array(startOffset).fill(null);
    const elapsed: string[] = [];
    for (let d = 1; d <= totalDays; d++) {
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      const dateStr = `${year}-${mm}-${dd}`;
      list.push(dateStr);
      if (dateStr <= today) elapsed.push(dateStr);
    }

    const monthLabel = first.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    return {
      label: monthLabel,
      cells: list,
      elapsedDates: elapsed,
      isCurrentMonth: today.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`),
    };
  }, [year, month, today]);

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const shieldsRemaining = Math.max(
    0,
    MAX_WEEKLY_SHIELDS - countShieldsInWeek(frozenLogs, today)
  );

  return (
    <div className="space-y-4">
      <SpotlightCard className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center transition-colors hover:border-[#1E449E]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center transition-colors hover:border-[#1E449E]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <h2 className="text-lg font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
            {label}
          </h2>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onToggleShieldMode(false)}
            className={`px-3 py-2 rounded-md text-xs font-bold inline-flex items-center gap-1.5 min-h-[44px] transition-colors ${
              !shieldMode
                ? "bg-white dark:bg-[#161B2A] text-[#111524] dark:text-[#F3F6FA] border border-[#111524]/15"
                : "text-[#4A5568] dark:text-[#98A4BE]"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#C53024] dark:text-[#F26457]" />
            <span>Check-in</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleShieldMode(true)}
            className={`px-3 py-2 rounded-md text-xs font-bold inline-flex items-center gap-1.5 min-h-[44px] transition-colors ${
              shieldMode
                ? "bg-[#B45309] text-white dark:bg-[#F5B942] dark:text-[#0E121E]"
                : "text-[#4A5568] dark:text-[#98A4BE]"
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Shield ({shieldsRemaining}/{MAX_WEEKLY_SHIELDS})</span>
          </button>
        </div>
      </SpotlightCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {habits.map((h) => {
          const habitColor = h.color || "#C53024";
          const streak = getStreak(h.id, today);
          const doneDays = elapsedDates.filter((d) => completedLogs[h.id]?.has(d)).length;
          const rate =
            elapsedDates.length === 0 ? 0 : Math.round((doneDays / elapsedDates.length) * 100);
          const todayDone = !!completedLogs[h.id]?.has(today);
          const todayFrozen = !!frozenLogs[h.id]?.has(today);

          return (
            <SpotlightCard key={h.id} hoverLift className="p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-sm flex-shrink-0"
                    style={{ backgroundColor: habitColor }}
                  />
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-base text-[#111524] dark:text-[#F3F6FA] truncate">
                      {h.name}
                    </h3>
                    <p className="font-mono text-xs text-[#4A5568] dark:text-[#98A4BE]">
                      {doneDays}/{elapsedDates.length} days ({rate}%)
                    </p>
                  </div>
                </div>

                {streak > 0 && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-xs font-bold"
                    style={{ color: habitColor }}
                  >
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    {streak}d
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="grid grid-cols-7 gap-1 text-center">
                  {WEEKDAY_HEADERS.map((wd, idx) => (
                    <span
                      key={idx}
                      className="font-mono text-[11px] font-bold text-[#4A5568] dark:text-[#98A4BE]"
                    >
                      {wd}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {cells.map((dayStr, idx) => {
                    if (!dayStr) return <div key={`e-${idx}`} className="aspect-square" />;

                    const dayNum = Number(dayStr.slice(8));
                    const isFuture = dayStr > today;
                    const isDayToday = dayStr === today;
                    const dDone = !!completedLogs[h.id]?.has(dayStr);
                    const dFrozen = !!frozenLogs[h.id]?.has(dayStr);

                    return (
                      <button
                        key={dayStr}
                        type="button"
                        disabled={isFuture || (shieldMode && dDone)}
                        onClick={() => {
                          if (isFuture) return;
                          if (shieldMode) {
                            if (!dDone) onToggleStreakFreeze(h.id, dayStr);
                          } else {
                            onToggleHabit(h.id, dayStr, !dDone);
                          }
                        }}
                        title={`${formatDate(dayStr)}`}
                        className={`aspect-square rounded-md font-mono text-xs font-bold flex items-center justify-center transition-colors ${
                          isFuture
                            ? "bg-[#F7FAFD] dark:bg-[#0E121E] text-[#4A5568]/40 dark:text-[#98A4BE]/35 cursor-not-allowed"
                            : dDone
                            ? "text-white"
                            : dFrozen
                            ? "bg-[#FEF3C7] border border-[#B45309] text-[#B45309] dark:bg-[#F5B942]/20 dark:text-[#F5B942]"
                            : shieldMode
                            ? "border border-dashed border-[#B45309] bg-[#FEF3C7]/30 text-[#B45309]"
                            : "bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E]"
                        } ${
                          isDayToday
                            ? "ring-2 ring-offset-1 ring-[#111524] dark:ring-[#F3F6FA]"
                            : ""
                        }`}
                        style={dDone && !isFuture ? { backgroundColor: habitColor } : undefined}
                      >
                        {dFrozen ? <Shield className="w-3 h-3 fill-current" /> : dayNum}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isCurrentMonth && !todayDone && (
                <div className="pt-3 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleStreakFreeze(h.id, today)}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold border min-h-[44px] transition-colors ${
                      todayFrozen
                        ? "bg-[#B45309] border-[#B45309] text-white"
                        : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 text-[#4A5568] dark:text-[#98A4BE]"
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>{todayFrozen ? "Shielded" : "Shield"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleHabit(h.id, today, true)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold text-white min-h-[44px] riso-stamp-btn"
                    style={{ backgroundColor: habitColor }}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Stamp Today</span>
                  </button>
                </div>
              )}
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
}
