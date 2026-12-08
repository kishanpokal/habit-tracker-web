"use client";

import { motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight, Sparkles, Check } from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { Habit, HabitLogMap, formatDate, getDayName } from "./types";

interface WeekCalendarRibbonProps {
  weekDates: string[];
  selectedDate: string;
  today: string;
  habits: Habit[];
  completedLogs: HabitLogMap;
  onSelectDate: (date: string) => void;
  onShiftWeek: (deltaDays: number) => void;
  onJumpToday: () => void;
}

export default function WeekCalendarRibbon({
  weekDates,
  selectedDate,
  today,
  habits,
  completedLogs,
  onSelectDate,
  onShiftWeek,
  onJumpToday,
}: WeekCalendarRibbonProps) {
  return (
    <SpotlightCard className="p-3.5 sm:p-4.5" spotlightOpacity={0.05}>
      <div className="flex items-center justify-between gap-2 mb-3.5 px-1">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-7 h-7 rounded-lg bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 border border-[#E54837]/20 flex items-center justify-center">
            <CalendarDays className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A]" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#141416] dark:text-[#FAFAFA] tracking-tight">
            {formatDate(weekDates[0])} – {formatDate(weekDates[6])}
          </span>

          {(selectedDate !== today || !weekDates.includes(today)) && (
            <button
              onClick={onJumpToday}
              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/20 hover:bg-[#E54837]/15 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Today</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 bg-[#F5F4F0] dark:bg-[#17171D] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242A]">
          <button
            onClick={() => onShiftWeek(-7)}
            className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#24242D] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors cursor-pointer"
            title="Previous week"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onShiftWeek(7)}
            className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#24242D] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors cursor-pointer"
            title="Next week"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
        {weekDates.map((d) => {
          const isSelected = d === selectedDate;
          const isToday = d === today;
          const total = habits.length;
          const doneForDay = habits.filter((h) => completedLogs[h.id]?.has(d)).length;
          const pct = total > 0 ? Math.round((doneForDay / total) * 100) : 0;
          const allDone = total > 0 && doneForDay >= total;
          const dayNum = new Date(d + "T00:00:00").getDate();

          return (
            <button
              key={d}
              onClick={() => onSelectDate(d)}
              className={`relative py-2.5 sm:py-3 px-1.5 sm:px-3 rounded-2xl border transition-colors flex flex-col items-center gap-1.5 cursor-pointer select-none ${
                isSelected
                  ? "border-transparent"
                  : isToday
                  ? "bg-[#E54837]/[0.05] dark:bg-[#FF5C4A]/[0.08] border-[#E54837]/35 dark:border-[#FF5C4A]/35 hover:border-[#E54837]"
                  : "bg-[#FAF9F6] dark:bg-[#15151A] border-[#E2DFD7]/90 dark:border-[#24242A] hover:border-[#71717A]/50"
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="activeDayRibbonPill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-[#141416] dark:bg-[#FAFAFA] shadow-md shadow-black/15 dark:shadow-black/40"
                />
              )}

              <div className="relative z-10 flex items-center gap-1">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    isSelected
                      ? "text-[#A1A1AA] dark:text-[#52525B]"
                      : isToday
                      ? "text-[#E54837] dark:text-[#FF5C4A]"
                      : "text-[#71717A]"
                  }`}
                >
                  {getDayName(d)}
                </span>
                {isToday && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSelected ? "bg-[#FF5C4A]" : "bg-[#E54837] dark:bg-[#FF5C4A]"
                    }`}
                  />
                )}
              </div>

              <span
                className={`relative z-10 text-base sm:text-lg font-extrabold font-display font-numeric leading-none ${
                  isSelected
                    ? "text-[#FAFAFA] dark:text-[#09090B]"
                    : "text-[#141416] dark:text-[#FAFAFA]"
                }`}
              >
                {dayNum}
              </span>

              {/* Micro completion capsule bar + label */}
              <div className="relative z-10 w-full max-w-[46px] flex flex-col items-center gap-1 mt-0.5">
                <div
                  className={`w-full h-1.5 rounded-full overflow-hidden ${
                    isSelected ? "bg-white/15 dark:bg-black/15" : "bg-[#E2DFD7] dark:bg-[#24242A]"
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      allDone
                        ? "bg-gradient-to-r from-[#FF5C4A] to-[#F5B942]"
                        : doneForDay > 0
                        ? "bg-[#D99B26] dark:bg-[#F5B942]"
                        : "bg-transparent"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <span
                  className={`text-[9px] font-bold font-numeric leading-none inline-flex items-center gap-0.5 ${
                    isSelected
                      ? allDone
                        ? "text-[#F5B942] dark:text-[#E54837]"
                        : "text-[#D4D4D8] dark:text-[#52525B]"
                      : allDone
                      ? "text-[#E54837] dark:text-[#FF5C4A]"
                      : doneForDay > 0
                      ? "text-[#D99B26] dark:text-[#F5B942]"
                      : "text-[#A1A1AA] dark:text-[#52525B]"
                  }`}
                >
                  {allDone ? (
                    <>
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                      <span>All</span>
                    </>
                  ) : total > 0 ? (
                    `${doneForDay}/${total}`
                  ) : (
                    "—"
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </SpotlightCard>
  );
}
