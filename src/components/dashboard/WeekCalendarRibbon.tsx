"use client";

import { CalendarDays, ChevronLeft, ChevronRight, Check } from "lucide-react";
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
    <SpotlightCard className="p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <CalendarDays className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
          <span className="font-mono text-xs sm:text-sm font-bold text-[#111524] dark:text-[#F3F6FA]">
            {formatDate(weekDates[0])} to {formatDate(weekDates[6])}
          </span>

          {(selectedDate !== today || !weekDates.includes(today)) && (
            <button
              type="button"
              onClick={onJumpToday}
              className="text-xs font-bold px-2.5 py-1 rounded-md bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border border-[#1E449E]/30 hover:bg-[#1E449E] hover:text-white transition-colors"
            >
              Jump to Today
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onShiftWeek(-7)}
            aria-label="Previous week"
            className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onShiftWeek(7)}
            aria-label="Next week"
            className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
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
              type="button"
              onClick={() => onSelectDate(d)}
              className={`py-2.5 px-1 sm:px-2.5 rounded-lg border flex flex-col items-center gap-1 transition-colors min-h-[64px] ${
                isSelected
                  ? "bg-[#111524] border-[#111524] text-white dark:bg-[#F3F6FA] dark:border-[#F3F6FA] dark:text-[#0E121E]"
                  : isToday
                  ? "bg-[#FDECEB] dark:bg-[#F26457]/12 border-[#C53024]/50 dark:border-[#F26457]/45 text-[#111524] dark:text-[#F3F6FA]"
                  : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/12 dark:border-[#F3F6FA]/12 text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E]/50"
              }`}
            >
              <span
                className={`font-mono text-[11px] font-bold ${
                  isSelected
                    ? "text-[#EEF3F8]/85 dark:text-[#0E121E]/80"
                    : isToday
                    ? "text-[#C53024] dark:text-[#F26457]"
                    : "text-[#4A5568] dark:text-[#98A4BE]"
                }`}
              >
                {getDayName(d)}
              </span>

              <span className="text-base font-display font-extrabold font-numeric leading-none">
                {dayNum}
              </span>

              <div className="w-full max-w-[40px] h-1 rounded-full bg-current/15 overflow-hidden mt-0.5">
                <div
                  className={`w-full h-full origin-left transition-transform duration-200 ${
                    allDone
                      ? "bg-[#C53024] dark:bg-[#F26457]"
                      : "bg-[#1E449E] dark:bg-[#6B94FF]"
                  }`}
                  style={{ transform: `scaleX(${pct / 100})` }}
                />
              </div>

              <span className="font-mono text-[11px] font-bold leading-none opacity-85 inline-flex items-center gap-0.5">
                {allDone ? <Check className="w-3 h-3" /> : total > 0 ? `${doneForDay}/${total}` : "0"}
              </span>
            </button>
          );
        })}
      </div>
    </SpotlightCard>
  );
}
