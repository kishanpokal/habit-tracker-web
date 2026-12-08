"use client";

import { motion } from "framer-motion";
import { Check, Shield } from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { Habit, HabitLogMap, formatDate, getDayName } from "./types";

interface WeekMatrixViewProps {
  habits: Habit[];
  weekDates: string[];
  today: string;
  selectedDate: string;
  completedLogs: HabitLogMap;
  frozenLogs: HabitLogMap;
  onToggleHabit: (habitId: string, date: string, checked: boolean) => void;
  onSelectDate: (date: string) => void;
}

export default function WeekMatrixView({
  habits,
  weekDates,
  today,
  selectedDate,
  completedLogs,
  frozenLogs,
  onToggleHabit,
  onSelectDate,
}: WeekMatrixViewProps) {
  return (
    <SpotlightCard className="p-4 sm:p-6" spotlightOpacity={0.05}>
      <div className="overflow-x-auto custom-scrollbar pb-1">
        <div className="min-w-[560px] space-y-3">
        {/* Column Headers */}
        <div className="flex items-center gap-2.5 pb-2 border-b border-[#E2DFD7]/80 dark:border-[#24242A]">
          <div className="w-44 flex-shrink-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
            Ritual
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
            Week
          </div>
        </div>

        {/* Habit Matrix Rows */}
        <div className="space-y-2">
          {habits.map((h) => {
            const cnt = weekDates.filter((d) => completedLogs[h.id]?.has(d)).length;
            const rate = Math.round((cnt / 7) * 100);
            const habitColor = h.color || "#E54837";

            return (
              <div
                key={h.id}
                className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FAF9F6] dark:bg-[#15151B] border border-[#E2DFD7]/80 dark:border-[#24242C] hover:border-[#D4CFC4] dark:hover:border-[#32323C] transition-colors"
              >
                <div className="w-44 flex-shrink-0 flex items-center gap-2.5 pr-2">
                  <span
                    className="w-2 h-6 rounded-full flex-shrink-0"
                    style={{ backgroundColor: habitColor }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA] truncate">
                      {h.name}
                    </p>
                    <p className="text-[10px] font-medium text-[#71717A] font-numeric">
                      {cnt}/7 days
                    </p>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-7 gap-2">
                  {weekDates.map((d) => {
                    const dDone = !!completedLogs[h.id]?.has(d);
                    const dFrozen = !!frozenLogs[h.id]?.has(d);
                    const isSelected = d === selectedDate;
                    return (
                      <motion.button
                        key={d}
                        whileTap={{ scale: 0.88 }}
                        onClick={() => onToggleHabit(h.id, d, !dDone)}
                        title={`${h.name} • ${formatDate(d)}`}
                        className={`aspect-square rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                          dDone
                            ? "text-white"
                            : dFrozen
                            ? "bg-[#F5B942]/20 border border-[#D99B26] dark:border-[#F5B942] text-[#D99B26] dark:text-[#F5B942]"
                            : "bg-white dark:bg-[#1B1B22] border border-[#E2DFD7] dark:border-[#282832] hover:border-[#71717A]"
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
                        {dFrozen && <Shield className="w-3.5 h-3.5" />}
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
          <div className="w-44 flex-shrink-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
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
          <div className="w-16" />
        </div>
      </div>
      </div>
    </SpotlightCard>
  );
}
