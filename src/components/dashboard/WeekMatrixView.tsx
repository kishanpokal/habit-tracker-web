"use client";

import { motion } from "framer-motion";
import {
  Check,
  Shield,
  ChevronLeft,
  ChevronRight,
  Flame,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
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
  today: string;
  selectedDate: string;
  completedLogs: HabitLogMap;
  frozenLogs: HabitLogMap;
  getStreak: (habitId: string, asOfDate: string) => number;
  shieldMode: boolean;
  onToggleShieldMode: (enabled: boolean) => void;
  onToggleHabit: (habitId: string, date: string, checked: boolean) => void;
  onToggleStreakFreeze: (habitId: string, date: string) => void;
  onSelectDate: (date: string) => void;
  onShiftWeek: (deltaDays: number) => void;
  onJumpToday: () => void;
}

export default function WeekMatrixView({
  habits,
  weekDates,
  today,
  selectedDate,
  completedLogs,
  frozenLogs,
  getStreak,
  shieldMode,
  onToggleShieldMode,
  onToggleHabit,
  onToggleStreakFreeze,
  onSelectDate,
  onShiftWeek,
  onJumpToday,
}: WeekMatrixViewProps) {
  const usedInDisplayedWeek = countShieldsInWeek(frozenLogs, weekDates[0]);
  const weekShieldsRemaining = Math.max(0, MAX_WEEKLY_SHIELDS - usedInDisplayedWeek);
  const isCurrentWeek = weekDates.includes(today);

  const totalWeekDone = habits.reduce(
    (sum, h) => sum + weekDates.filter((d) => completedLogs[h.id]?.has(d)).length,
    0
  );
  const totalWeekPossible = habits.length * 7;
  const weekAdherence =
    totalWeekPossible === 0 ? 0 : Math.round((totalWeekDone / totalWeekPossible) * 100);

  return (
    <SpotlightCard className="p-4 sm:p-6 space-y-4" spotlightOpacity={0.05}>
      {/* Top Week Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#E2DFD7]/80 dark:border-[#24242A]">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1 bg-[#F5F4F0] dark:bg-[#17171D] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242A]">
            <button
              onClick={() => onShiftWeek(-7)}
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#24242D] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors cursor-pointer"
              title="Previous week"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-bold text-[#141416] dark:text-[#FAFAFA] whitespace-nowrap">
              {formatDate(weekDates[0])} – {formatDate(weekDates[6])}
            </span>
            <button
              onClick={() => onShiftWeek(7)}
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#24242D] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors cursor-pointer"
              title="Next week"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {!isCurrentWeek && (
            <button
              onClick={onJumpToday}
              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/20 hover:bg-[#E54837]/15 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>This Week</span>
            </button>
          )}

          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF9F6] dark:bg-[#16161C] border border-[#E2DFD7] dark:border-[#24242C] text-[11px] font-bold font-numeric text-[#52525B] dark:text-[#A1A1AA]">
            {weekAdherence}% week pace
          </span>
        </div>

        {/* Click Action Mode: Check vs Use Shield */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-1 bg-[#F5F4F0] dark:bg-[#16161C] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242C]">
            <button
              onClick={() => onToggleShieldMode(false)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                !shieldMode
                  ? "bg-white dark:bg-[#23232C] text-[#141416] dark:text-[#FAFAFA] shadow-xs border border-[#E2DFD7]/80 dark:border-[#32323D]"
                  : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 ${!shieldMode ? "text-[#E54837] dark:text-[#FF5C4A]" : ""}`} />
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
                {weekShieldsRemaining}/2
              </span>
            </button>
          </div>
        </div>
      </div>

      {shieldMode && (
        <div className="px-3.5 py-2.5 rounded-2xl bg-[#F5B942]/12 border border-[#D99B26]/35 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#92400E] dark:text-[#F5B942] font-semibold">
            <Shield className="w-4 h-4 fill-current flex-shrink-0" />
            <span>
              Shield Mode: click any missed or pending day up to today to protect your streak ({weekShieldsRemaining}{" "}
              {weekShieldsRemaining === 1 ? "shield" : "shields"} left for this week).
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

      <div className="overflow-x-auto custom-scrollbar pb-1">
        <div className="min-w-[580px] space-y-3">
          {/* Column Headers */}
          <div className="flex items-center gap-2.5 pb-2 border-b border-[#E2DFD7]/80 dark:border-[#24242A]">
            <div className="w-48 flex-shrink-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
              Habit
            </div>
            <div className="flex-1 grid grid-cols-7 gap-2">
              {weekDates.map((d) => {
                const isToday = d === today;
                const isSelected = d === selectedDate;
                return (
                  <button
                    key={d}
                    onClick={() => onSelectDate(d)}
                    className={`py-1.5 rounded-xl text-center transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
                        : isToday
                        ? "bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A]"
                        : "hover:bg-[#F5F4F0] dark:hover:bg-[#191920] text-[#71717A]"
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase block leading-none">
                      {getDayName(d)}
                    </span>
                    <span className="text-xs font-extrabold font-numeric mt-1 block leading-none">
                      {new Date(d + "T00:00:00").getDate()}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="w-16 text-right text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
              Rate
            </div>
          </div>

          {/* Habit Matrix Rows */}
          <div className="space-y-2">
            {habits.map((h) => {
              const cnt = weekDates.filter((d) => completedLogs[h.id]?.has(d)).length;
              const frozenCnt = weekDates.filter((d) => frozenLogs[h.id]?.has(d)).length;
              const rate = Math.round((cnt / 7) * 100);
              const streak = getStreak(h.id, today);
              const habitColor = h.color || "#E54837";

              return (
                <div
                  key={h.id}
                  className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FAF9F6] dark:bg-[#15151B] border border-[#E2DFD7]/80 dark:border-[#24242C] hover:border-[#D4CFC4] dark:hover:border-[#32323C] transition-colors"
                >
                  <div className="w-48 flex-shrink-0 flex items-center gap-2.5 pr-2">
                    <span
                      className="w-2 h-7 rounded-full flex-shrink-0"
                      style={{ backgroundColor: habitColor }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA] truncate">
                        {h.name}
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#71717A] font-numeric">
                        <span>{cnt}/7 days</span>
                        {streak > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[#E54837] dark:text-[#FF5C4A]">
                            • <Flame className="w-2.5 h-2.5 fill-current" />
                            {streak}d
                          </span>
                        )}
                        {frozenCnt > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[#D99B26] dark:text-[#F5B942]">
                            • <Shield className="w-2.5 h-2.5 fill-current" />
                            {frozenCnt}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 grid grid-cols-7 gap-2">
                    {weekDates.map((d) => {
                      const dDone = !!completedLogs[h.id]?.has(d);
                      const dFrozen = !!frozenLogs[h.id]?.has(d);
                      const isSelected = d === selectedDate;
                      const isFuture = d > today;
                      const canShieldInMode = shieldMode && !dDone && !isFuture;

                      const handleCellClick = () => {
                        if (shieldMode) {
                          if (!isFuture && !dDone) {
                            onToggleStreakFreeze(h.id, d);
                          }
                          return;
                        }
                        onToggleHabit(h.id, d, !dDone);
                      };

                      return (
                        <motion.button
                          key={d}
                          whileTap={!shieldMode || canShieldInMode ? { scale: 0.88 } : undefined}
                          onClick={handleCellClick}
                          onContextMenu={(e) => {
                            if (!isFuture && !dDone) {
                              e.preventDefault();
                              onToggleStreakFreeze(h.id, d);
                            }
                          }}
                          disabled={shieldMode && (isFuture || dDone)}
                          title={
                            shieldMode
                              ? isFuture
                                ? `${formatDate(d)} • Future day`
                                : dDone
                                ? `${h.name} • Already completed`
                                : dFrozen
                                ? `${h.name} • Click to remove Streak Shield`
                                : `${h.name} • Click to protect with Streak Shield`
                              : `${h.name} • ${formatDate(d)}${
                                  dDone
                                    ? " • Done"
                                    : dFrozen
                                    ? " • Shielded (right-click to remove)"
                                    : !isFuture
                                    ? " • Click to check, right-click to shield"
                                    : ""
                                }`
                          }
                          className={`group/cell aspect-square rounded-xl flex items-center justify-center transition-all ${
                            dDone
                              ? shieldMode
                                ? "text-white opacity-70 cursor-not-allowed"
                                : "text-white cursor-pointer"
                              : dFrozen
                              ? "bg-[#F5B942]/22 border-2 border-[#D99B26] dark:border-[#F5B942] text-[#B45309] dark:text-[#F5B942] cursor-pointer"
                              : canShieldInMode
                              ? "bg-[#F5B942]/5 dark:bg-[#F5B942]/6 border border-dashed border-[#D99B26]/65 dark:border-[#F5B942]/55 text-[#D99B26]/40 hover:text-[#D99B26] dark:hover:text-[#F5B942] hover:bg-[#F5B942]/15 cursor-pointer"
                              : isFuture && shieldMode
                              ? "bg-white/50 dark:bg-[#1B1B22]/50 border border-[#E2DFD7]/50 dark:border-[#282832]/50 opacity-45 cursor-not-allowed"
                              : "bg-white dark:bg-[#1B1B22] border border-[#E2DFD7] dark:border-[#282832] hover:border-[#71717A] cursor-pointer"
                          } ${
                            isSelected
                              ? "ring-2 ring-offset-1 ring-[#141416]/40 dark:ring-[#FAFAFA]/40 dark:ring-offset-[#15151B]"
                              : ""
                          }`}
                          style={
                            dDone
                              ? {
                                  backgroundColor: habitColor,
                                  boxShadow: `0 4px 12px -4px ${habitColor}75`,
                                }
                              : {}
                          }
                        >
                          {dDone && <Check className="w-4 h-4 stroke-[3]" />}
                          {dFrozen && <Shield className="w-3.5 h-3.5 fill-current" />}
                          {!dDone && !dFrozen && canShieldInMode && (
                            <Shield className="w-3 h-3 opacity-35 group-hover/cell:opacity-95 transition-opacity" />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="w-16 flex flex-col items-end gap-1">
                    <span className="text-xs font-black font-numeric text-[#141416] dark:text-[#FAFAFA]">
                      {rate}%
                    </span>
                    <div className="w-12 h-1.5 rounded-full bg-[#ECEAE4] dark:bg-[#23232C] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${rate}%`, backgroundColor: habitColor }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Daily Totals Summary Row */}
          <div className="flex items-center gap-2.5 pt-2 border-t border-[#E2DFD7]/80 dark:border-[#24242A]">
            <div className="w-48 flex-shrink-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
              Daily Score
            </div>
            <div className="flex-1 grid grid-cols-7 gap-2">
              {weekDates.map((d) => {
                const done = habits.filter((h) => completedLogs[h.id]?.has(d)).length;
                const total = habits.length;
                const all = total > 0 && done >= total;
                return (
                  <div
                    key={d}
                    className={`text-center text-[11px] font-extrabold font-numeric ${
                      all
                        ? "text-[#E54837] dark:text-[#FF5C4A]"
                        : done > 0
                        ? "text-[#D99B26] dark:text-[#F5B942]"
                        : "text-[#A1A1AA] dark:text-[#52525E]"
                    }`}
                  >
                    {done}/{total}
                  </div>
                );
              })}
            </div>
            <div className="w-16 text-right text-[10px] font-bold font-numeric text-[#71717A]">
              {totalWeekDone}/{totalWeekPossible}
            </div>
          </div>
        </div>
      </div>

      {!shieldMode && (
        <p className="text-[11px] text-[#71717A] dark:text-[#8E8E98] pt-1">
          Tip: Toggle <span className="font-bold text-[#B45309] dark:text-[#F5B942]">Use Shield</span> above (or right-click any missed day) to deploy a Streak Shield anywhere in your week.
        </p>
      )}
    </SpotlightCard>
  );
}
