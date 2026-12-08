"use client";

import { Check, Flame, Minus, Pencil, Plus, Shield, FileText, Share2 } from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { Habit, HabitLogMap, LogDetail, formatDate } from "./types";

interface HabitBoardCompactProps {
  habits: Habit[];
  selectedDate: string;
  chain14Days: string[];
  completedLogs: HabitLogMap;
  frozenLogs: HabitLogMap;
  logDetails: { [key: string]: LogDetail };
  getStreak: (habitId: string, asOfDate: string) => number;
  onSelectDate: (date: string) => void;
  onToggleHabit: (habitId: string, date: string, checked: boolean) => void;
  onAdjustCounter: (habit: Habit, date: string, delta: number) => void;
  onToggleStreakFreeze: (habitId: string, date: string) => void;
  onOpenNote: (habit: { id: string; name: string; note?: string }) => void;
  onOpenShare: (habit: { name: string; streak: number }) => void;
  onEditHabit: (habit: Habit) => void;
}

export default function HabitBoardCompact({
  habits,
  selectedDate,
  chain14Days,
  completedLogs,
  frozenLogs,
  logDetails,
  getStreak,
  onSelectDate,
  onToggleHabit,
  onAdjustCounter,
  onToggleStreakFreeze,
  onOpenNote,
  onOpenShare,
  onEditHabit,
}: HabitBoardCompactProps) {
  return (
    <SpotlightCard className="overflow-hidden" spotlightOpacity={0.05}>
      {/* Shared 14-Day Column Header (Desktop) */}
      <div className="hidden md:flex items-center justify-between px-5 py-3.5 border-b border-[#E2DFD7] dark:border-[#24242A] bg-[#FAF9F6] dark:bg-[#15151A]">
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
          Aligned 14-Day Board
        </span>
        <div className="flex items-center gap-3">
          <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
            {chain14Days.map((dayStr) => {
              const isCur = dayStr === selectedDate;
              const dObj = new Date(dayStr + "T00:00:00");
              const letter = dObj.toLocaleDateString("en-US", { weekday: "narrow" });
              const num = dObj.getDate();
              return (
                <button
                  key={dayStr}
                  onClick={() => onSelectDate(dayStr)}
                  className={`w-5 flex flex-col items-center py-1 rounded-md transition-colors cursor-pointer ${
                    isCur
                      ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] shadow-xs"
                      : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                  }`}
                  title={formatDate(dayStr)}
                >
                  <span className="text-[9px] font-bold leading-none">{letter}</span>
                  <span className="text-[10px] font-extrabold font-numeric mt-0.5 leading-none">
                    {num}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="w-[88px] text-right text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
            Tools
          </div>
        </div>
      </div>

      {/* Habit Rows */}
      <div className="divide-y divide-[#E2DFD7]/70 dark:divide-[#24242A]">
        {habits.map((h) => {
          const key = `${h.id}_${selectedDate}`;
          const detail = logDetails[key] || {};
          const done = !!completedLogs[h.id]?.has(selectedDate);
          const isFrozen = !!frozenLogs[h.id]?.has(selectedDate);
          const streak = getStreak(h.id, selectedDate);
          const isNumeric = h.habitType === "numeric";
          const isNegative = h.habitType === "negative";
          const target = h.targetValue || 1;
          const currentVal = detail.value !== undefined ? detail.value : done ? target : 0;
          const hasNote = !!detail.note?.trim();
          const habitColor = h.color || "#E54837";

          return (
            <div
              key={h.id}
              className="px-4 sm:px-5 py-3.5 hover:bg-[#FAF9F6] dark:hover:bg-[#16161C]/90 transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {!isNumeric ? (
                    <button
                      onClick={() => onToggleHabit(h.id, selectedDate, !done)}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all active:scale-90 cursor-pointer ${
                        done
                          ? "text-white shadow-xs animate-check-pop"
                          : "bg-[#F5F4F0] dark:bg-[#1A1A20] border-2 border-[#D4D4D8] dark:border-[#32323A] hover:border-[#E54837] dark:hover:border-[#FF5C4A]"
                      }`}
                      style={
                        done
                          ? { backgroundColor: habitColor, boxShadow: `0 4px 12px -3px ${habitColor}80` }
                          : {}
                      }
                      title={done ? "Completed — click to undo" : "Mark completed"}
                    >
                      <Check
                        className={`w-4 h-4 stroke-[3] transition-transform ${
                          done ? "scale-100" : "scale-0"
                        }`}
                      />
                    </button>
                  ) : (
                    <div className="flex items-center gap-1 bg-[#F5F4F0] dark:bg-[#1A1A20] rounded-xl p-1 border border-[#E2DFD7] dark:border-[#24242A] flex-shrink-0">
                      <button
                        onClick={() => onAdjustCounter(h, selectedDate, -1)}
                        className="w-6 h-6 rounded-lg hover:bg-white dark:hover:bg-[#24242A] flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-[11px] font-black min-w-[34px] text-center text-[#141416] dark:text-[#FAFAFA] font-numeric">
                        {currentVal}/{target}
                      </span>
                      <button
                        onClick={() => onAdjustCounter(h, selectedDate, 1)}
                        className="w-6 h-6 rounded-lg text-white flex items-center justify-center hover:brightness-110 cursor-pointer"
                        style={{ backgroundColor: habitColor }}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        onClick={() => !isNumeric && onToggleHabit(h.id, selectedDate, !done)}
                        className={`font-bold text-sm truncate ${
                          !isNumeric ? "cursor-pointer" : ""
                        } text-[#141416] dark:text-[#FAFAFA]`}
                      >
                        {h.name}
                      </span>
                      {h.timeOfDay && h.timeOfDay !== "anytime" && (
                        <span className="text-[10px] font-bold capitalize px-1.5 py-0.5 rounded bg-[#ECEAE4] dark:bg-[#1E1E24] text-[#52525B] dark:text-[#A1A1AA]">
                          {h.timeOfDay}
                        </span>
                      )}
                      {isNegative && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D99B26]/15 text-[#D99B26] dark:text-[#F5B942]">
                          Quit
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 mt-0.5 text-[11px]">
                      {streak > 0 ? (
                        <span className="inline-flex items-center gap-1 font-bold text-[#E54837] dark:text-[#FF5C4A] font-numeric">
                          <Flame className="w-3 h-3 fill-current" />
                          {streak}d streak
                        </span>
                      ) : (
                        <span className="text-[#71717A] font-medium">No active streak</span>
                      )}
                      {isFrozen && (
                        <span className="inline-flex items-center gap-1 font-bold text-[#D99B26] dark:text-[#F5B942]">
                          <Shield className="w-3 h-3" />
                          Shielded
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: 14-Day Grid Cells + Fixed-Width Action Bar */}
                <div className="flex items-center justify-between md:justify-end gap-3 flex-shrink-0">
                  <div className="grid grid-cols-7 sm:grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
                    {chain14Days.map((dayStr) => {
                      const dDone = !!completedLogs[h.id]?.has(dayStr);
                      const dFrozen = !!frozenLogs[h.id]?.has(dayStr);
                      const isCurrent = dayStr === selectedDate;
                      return (
                        <button
                          key={dayStr}
                          onClick={() => onToggleHabit(h.id, dayStr, !dDone)}
                          title={`${formatDate(dayStr)}${
                            dDone ? " • Done" : dFrozen ? " • Shielded" : ""
                          }`}
                          className={`w-5 h-5 rounded-md flex items-center justify-center transition-all hover:scale-110 cursor-pointer ${
                            dDone
                              ? "text-white shadow-xs"
                              : dFrozen
                              ? "bg-[#F5B942]/20 border border-[#F5B942] text-[#D99B26] dark:text-[#F5B942]"
                              : "bg-[#ECEAE4] dark:bg-[#1B1B20] border border-[#E2DFD7] dark:border-[#27272E] hover:border-[#71717A]"
                          } ${
                            isCurrent
                              ? "ring-2 ring-offset-1 ring-[#141416] dark:ring-[#FAFAFA] dark:ring-offset-[#111114]"
                              : ""
                          }`}
                          style={
                            dDone ? { backgroundColor: habitColor, borderColor: habitColor } : {}
                          }
                        >
                          {dDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          {dFrozen && <Shield className="w-2.5 h-2.5" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-end gap-0.5 w-[88px]">
                    <button
                      onClick={() => onOpenNote({ id: h.id, name: h.name, note: detail.note })}
                      className={`p-1 rounded-lg transition-colors cursor-pointer ${
                        hasNote
                          ? "text-[#D99B26] dark:text-[#F5B942] bg-[#D99B26]/12"
                          : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26]"
                      }`}
                      title={hasNote ? `Note: "${detail.note}"` : "Add note"}
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>

                    {!done && (
                      <button
                        onClick={() => onToggleStreakFreeze(h.id, selectedDate)}
                        className={`p-1 rounded-lg transition-colors cursor-pointer ${
                          isFrozen
                            ? "text-[#D99B26] dark:text-[#F5B942] bg-[#F5B942]/15"
                            : "text-[#71717A] hover:text-[#D99B26] dark:hover:text-[#F5B942] hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26]"
                        }`}
                        title={isFrozen ? "Remove streak shield" : "Use Streak Shield"}
                      >
                        <Shield className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => onEditHabit(h)}
                      className="p-1 rounded-lg text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26] transition-colors cursor-pointer"
                      title="Edit habit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    {streak > 0 && (
                      <button
                        onClick={() => onOpenShare({ name: h.name, streak })}
                        className="p-1 rounded-lg text-[#71717A] hover:text-[#E54837] dark:hover:text-[#FF5C4A] hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26] transition-colors cursor-pointer"
                        title="Share streak"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {isNumeric && (
                <div className="mt-2.5 w-full bg-[#ECEAE4] dark:bg-[#1A1A20] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (currentVal / target) * 100)}%`,
                      backgroundColor: habitColor,
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SpotlightCard>
  );
}
