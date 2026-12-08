"use client";

import { motion } from "framer-motion";
import {
  Check,
  Flame,
  Shield,
  FileText,
  Share2,
  Plus,
  Minus,
  Sun,
  Sunset,
  Moon,
  Clock,
  Pencil,
  ShieldAlert,
} from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { Habit, HabitLogMap, LogDetail, formatDate } from "./types";

interface HabitCardProps {
  habit: Habit;
  selectedDate: string;
  today: string;
  chain14Days: string[];
  completedLogs: HabitLogMap;
  frozenLogs: HabitLogMap;
  logDetails: { [key: string]: LogDetail };
  streak: number;
  onToggleHabit: (habitId: string, date: string, checked: boolean) => void;
  onAdjustCounter: (habit: Habit, date: string, delta: number) => void;
  onToggleStreakFreeze: (habitId: string, date: string) => void;
  onOpenNote: (habit: { id: string; name: string; note?: string }) => void;
  onOpenShare: (habit: { name: string; streak: number }) => void;
  onEditHabit: (habit: Habit) => void;
}

const ROUTINE_META = {
  morning: { label: "Morning", icon: Sun },
  afternoon: { label: "Afternoon", icon: Sunset },
  evening: { label: "Evening", icon: Moon },
  anytime: { label: "Anytime", icon: Clock },
};

export default function HabitCard({
  habit: h,
  selectedDate,
  today,
  chain14Days,
  completedLogs,
  frozenLogs,
  logDetails,
  streak,
  onToggleHabit,
  onAdjustCounter,
  onToggleStreakFreeze,
  onOpenNote,
  onOpenShare,
  onEditHabit,
}: HabitCardProps) {
  const key = `${h.id}_${selectedDate}`;
  const detail = logDetails[key] || {};
  const done = !!completedLogs[h.id]?.has(selectedDate);
  const isFrozen = !!frozenLogs[h.id]?.has(selectedDate);
  const isNumeric = h.habitType === "numeric";
  const isNegative = h.habitType === "negative";
  const target = h.targetValue || 1;
  const currentVal = detail.value !== undefined ? detail.value : done ? target : 0;
  const numericPct = Math.min(100, Math.round((currentVal / target) * 100));
  const hasNote = !!detail.note?.trim();
  const habitColor = h.color || "#E54837";

  const routineKey = h.timeOfDay || "anytime";
  const routineInfo = ROUTINE_META[routineKey];
  const RoutineIcon = routineInfo.icon;

  const doneIn14 = chain14Days.filter((d) => completedLogs[h.id]?.has(d)).length;
  const totalCleanDays = completedLogs[h.id]?.size || 0;
  const savedAmount = isNegative && h.costPerDay ? Math.round(totalCleanDays * h.costPerDay) : 0;

  return (
    <SpotlightCard
      hoverLift
      accentColor={habitColor}
      spotlightOpacity={0.08}
      className={`group p-4 sm:p-5 transition-all ${
        done
          ? "border-[#E2DFD7] dark:border-[#2C2C35]"
          : isFrozen
          ? "border-[#D99B26]/40 dark:border-[#F5B942]/35"
          : ""
      }`}
    >
      {/* Subtle completion ambient tint */}
      {done && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045] dark:opacity-[0.075] transition-opacity duration-300"
          style={{
            background: `linear-gradient(125deg, ${habitColor} 0%, transparent 65%)`,
          }}
        />
      )}

      {/* Left glowing edge rail */}
      <div
        aria-hidden="true"
        className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full transition-all duration-300"
        style={{
          backgroundColor: isFrozen ? "#F5B942" : habitColor,
          opacity: done || isFrozen ? 1 : 0.28,
          boxShadow: done ? `0 0 12px ${habitColor}88` : "none",
        }}
      />

      <div className="pl-2.5 sm:pl-3 space-y-3.5">
        {/* Top Row: Control + Title & Chips + Action Dock */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Left: Tactile Toggle / Stepper + Title & Metadata */}
          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
            {!isNumeric ? (
              <motion.button
                whileTap={{ scale: 0.86 }}
                whileHover={{ scale: 1.04 }}
                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                onClick={() => onToggleHabit(h.id, selectedDate, !done)}
                aria-label={done ? `Mark ${h.name} incomplete` : `Mark ${h.name} complete`}
                className={`relative w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${
                  done
                    ? "text-white"
                    : isFrozen
                    ? "bg-[#F5B942]/15 border-2 border-[#D99B26] dark:border-[#F5B942] text-[#D99B26] dark:text-[#F5B942]"
                    : "bg-[#F5F4F0] dark:bg-[#17171D] border-2 border-[#D4D0C8] dark:border-[#2E2E38] hover:border-[#71717A] dark:hover:border-[#52525E]"
                }`}
                style={
                  done
                    ? {
                        backgroundColor: habitColor,
                        boxShadow: `0 6px 18px -4px ${habitColor}70`,
                      }
                    : {}
                }
              >
                {done ? (
                  <Check className="w-5 h-5 stroke-[3] animate-check-pop" />
                ) : isFrozen ? (
                  <Shield className="w-4.5 h-4.5" />
                ) : (
                  <span
                    className="w-2.5 h-2.5 rounded-full opacity-35 group-hover:opacity-75 transition-opacity"
                    style={{ backgroundColor: habitColor }}
                  />
                )}
              </motion.button>
            ) : (
              <div className="flex items-center gap-1 bg-[#F5F4F0] dark:bg-[#17171D] rounded-2xl p-1.5 border border-[#E2DFD7] dark:border-[#27272F] flex-shrink-0">
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  onClick={() => onAdjustCounter(h, selectedDate, -1)}
                  className="w-7 h-7 rounded-xl hover:bg-white dark:hover:bg-[#24242D] flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] transition-colors cursor-pointer"
                  aria-label="Decrease count"
                >
                  <Minus className="w-3.5 h-3.5" />
                </motion.button>
                <div className="px-2 min-w-[46px] text-center">
                  <span className="text-xs font-extrabold font-numeric text-[#141416] dark:text-[#FAFAFA]">
                    {currentVal}
                  </span>
                  <span className="text-[10px] font-bold text-[#71717A] font-numeric">
                    /{target}
                  </span>
                </div>
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  onClick={() => onAdjustCounter(h, selectedDate, 1)}
                  className="w-7 h-7 rounded-xl text-white flex items-center justify-center hover:brightness-110 transition-all shadow-xs cursor-pointer"
                  style={{ backgroundColor: habitColor }}
                  aria-label="Increase count"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                </motion.button>
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  onClick={() => !isNumeric && onToggleHabit(h.id, selectedDate, !done)}
                  className={`text-sm sm:text-[15px] font-bold font-display tracking-tight truncate transition-colors ${
                    !isNumeric ? "cursor-pointer hover:opacity-80" : ""
                  } text-[#141416] dark:text-[#FAFAFA]`}
                >
                  {h.name}
                </h3>

                {isNegative && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D99B26]/14 text-[#B45309] dark:text-[#F5B942] border border-[#D99B26]/25">
                    <ShieldAlert className="w-2.5 h-2.5" />
                    Quit{savedAmount > 0 ? ` • $${savedAmount} saved` : ""}
                  </span>
                )}
              </div>

              {/* Metadata Pills Row */}
              <div className="flex items-center gap-1.5 sm:gap-2 mt-1.5 flex-wrap">
                {streak > 0 ? (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold font-numeric"
                    style={{
                      backgroundColor: `${habitColor}16`,
                      color: habitColor,
                    }}
                  >
                    <Flame className="w-3 h-3 fill-current" />
                    {streak}d streak
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5F4F0] dark:bg-[#191920] text-[#71717A] border border-[#E2DFD7]/70 dark:border-[#26262F]">
                    Ready to start
                  </span>
                )}

                {h.timeOfDay && h.timeOfDay !== "anytime" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F5F4F0] dark:bg-[#191920] text-[#52525B] dark:text-[#A1A1AA] border border-[#E2DFD7]/80 dark:border-[#26262F]">
                    <RoutineIcon className="w-2.5 h-2.5 text-[#D99B26] dark:text-[#F5B942]" />
                    {routineInfo.label}
                  </span>
                )}

                {h.category && (
                  <span className="hidden xs:inline-flex sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FAF9F6] dark:bg-[#16161C] text-[#71717A] dark:text-[#8E8E98] border border-[#E2DFD7]/60 dark:border-[#24242C]">
                    {h.category}
                  </span>
                )}

                {isFrozen && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D99B26]/15 text-[#D99B26] dark:text-[#F5B942] border border-[#D99B26]/30">
                    <Shield className="w-2.5 h-2.5" />
                    Shielded
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Frosted Action Dock */}
          <div className="flex items-center justify-between sm:justify-end gap-2 self-stretch sm:self-center">
            {isNumeric && h.unit && (
              <span className="sm:hidden text-[11px] font-bold text-[#71717A] font-numeric">
                {numericPct}% of {target} {h.unit}
              </span>
            )}

            <div className="ml-auto inline-flex items-center gap-0.5 p-1 rounded-xl bg-[#F5F4F0]/90 dark:bg-[#17171E]/90 border border-[#E2DFD7] dark:border-[#26262E]">
              <button
                onClick={() => onOpenNote({ id: h.id, name: h.name, note: detail.note })}
                className={`relative p-1.5 rounded-lg transition-colors cursor-pointer ${
                  hasNote
                    ? "text-[#D99B26] dark:text-[#F5B942] bg-[#D99B26]/12"
                    : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] hover:bg-white dark:hover:bg-[#23232C]"
                }`}
                title={hasNote ? `Note: "${detail.note}"` : "Add daily note"}
              >
                <FileText className="w-3.5 h-3.5" />
                {hasNote && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#D99B26] dark:bg-[#F5B942]" />
                )}
              </button>

              {!done && (
                <button
                  onClick={() => onToggleStreakFreeze(h.id, selectedDate)}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isFrozen
                      ? "text-[#D99B26] dark:text-[#F5B942] bg-[#F5B942]/18"
                      : "text-[#71717A] hover:text-[#D99B26] dark:hover:text-[#F5B942] hover:bg-white dark:hover:bg-[#23232C]"
                  }`}
                  title={isFrozen ? "Remove streak shield" : "Protect streak with Streak Shield"}
                >
                  <Shield className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={() => onEditHabit(h)}
                className="p-1.5 rounded-lg text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] hover:bg-white dark:hover:bg-[#23232C] transition-colors cursor-pointer"
                title="Edit habit"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>

              {streak > 0 && (
                <button
                  onClick={() => onOpenShare({ name: h.name, streak })}
                  className="p-1.5 rounded-lg text-[#71717A] hover:text-[#E54837] dark:hover:text-[#FF5C4A] hover:bg-white dark:hover:bg-[#23232C] transition-colors cursor-pointer"
                  title="Share streak card"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Numeric Goal Progress Bar */}
        {isNumeric && (
          <div className="space-y-1.5">
            <div className="hidden sm:flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#71717A] dark:text-[#A1A1AA]">
                Daily progress {h.unit ? `(${h.unit})` : ""}
              </span>
              <span className="font-extrabold font-numeric" style={{ color: habitColor }}>
                {currentVal} / {target} ({numericPct}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#ECEAE4] dark:bg-[#1A1A22] overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${numericPct}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                className="h-full rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${habitColor}, #F5B942)`,
                }}
              />
            </div>
          </div>
        )}

        {/* Inline Note Preview Pill (if written for selected date) */}
        {hasNote && (
          <button
            onClick={() => onOpenNote({ id: h.id, name: h.name, note: detail.note })}
            className="w-full text-left px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#16161C] border border-[#E2DFD7]/80 dark:border-[#24242C] hover:border-[#D99B26]/40 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#D99B26] dark:text-[#F5B942] flex-shrink-0" />
            <span className="text-[11px] text-[#52525B] dark:text-[#A1A1AA] italic truncate">
              &ldquo;{detail.note}&rdquo;
            </span>
          </button>
        )}

        {/* Bottom 14-Day Interactive Chain */}
        <div className="pt-2.5 border-t border-[#E2DFD7]/60 dark:border-[#24242A]/75 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-[11px]">
            <span className="font-bold uppercase tracking-wider text-[10px] text-[#71717A]">
              14-Day Chain
            </span>
            <span className="font-extrabold font-numeric text-[#141416] dark:text-[#FAFAFA]">
              {doneIn14}/14
            </span>
          </div>

          <div className="grid grid-cols-7 sm:grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5">
            {chain14Days.map((dayStr) => {
              const dDone = !!completedLogs[h.id]?.has(dayStr);
              const dFrozen = !!frozenLogs[h.id]?.has(dayStr);
              const isCurrent = dayStr === selectedDate;
              const isDayToday = dayStr === today;
              const dayNum = new Date(dayStr + "T00:00:00").getDate();

              return (
                <button
                  key={dayStr}
                  onClick={() => onToggleHabit(h.id, dayStr, !dDone)}
                  title={`${formatDate(dayStr)}${dDone ? " • Completed" : dFrozen ? " • Shielded" : " • Tap to check"}`}
                  className={`relative h-6 sm:w-6 rounded-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer ${
                    dDone
                      ? "text-white shadow-xs"
                      : dFrozen
                      ? "bg-[#F5B942]/20 border border-[#D99B26] dark:border-[#F5B942] text-[#D99B26] dark:text-[#F5B942]"
                      : "bg-[#F5F4F0] dark:bg-[#191920] border border-[#E2DFD7] dark:border-[#272730] hover:border-[#71717A] text-[#A1A1AA] dark:text-[#52525E]"
                  } ${
                    isCurrent
                      ? "ring-2 ring-offset-1 ring-[#141416] dark:ring-[#FAFAFA] dark:ring-offset-[#111114]"
                      : isDayToday
                      ? "ring-1 ring-[#E54837]/50 dark:ring-[#FF5C4A]/50"
                      : ""
                  }`}
                  style={
                    dDone
                      ? {
                          backgroundColor: habitColor,
                          boxShadow: `0 2px 8px -2px ${habitColor}80`,
                        }
                      : {}
                  }
                >
                  {dDone ? (
                    <Check className="w-3 h-3 stroke-[3]" />
                  ) : dFrozen ? (
                    <Shield className="w-2.5 h-2.5" />
                  ) : (
                    <span className="text-[9px] font-bold font-numeric leading-none">{dayNum}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}
