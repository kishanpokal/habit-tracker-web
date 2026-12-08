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
  Pencil,
  ShieldAlert,
} from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { Habit, HabitLogMap, LogDetail } from "./types";

interface HabitCardProps {
  habit: Habit;
  selectedDate: string;
  today: string;
  completedLogs: HabitLogMap;
  frozenLogs: HabitLogMap;
  logDetails: { [key: string]: LogDetail };
  streak: number;
  availableShields: number;
  onToggleHabit: (habitId: string, date: string, checked: boolean) => void;
  onAdjustCounter: (habit: Habit, date: string, delta: number) => void;
  onToggleStreakFreeze: (habitId: string, date: string) => void;
  onOpenNote: (habit: { id: string; name: string; note?: string }) => void;
  onOpenShare: (habit: { name: string; streak: number }) => void;
  onEditHabit: (habit: Habit) => void;
}

export default function HabitCard({
  habit: h,
  selectedDate,
  today,
  completedLogs,
  frozenLogs,
  logDetails,
  streak,
  availableShields,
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
  const isFutureDate = selectedDate > today;

  const totalCleanDays = completedLogs[h.id]?.size || 0;
  const savedAmount = isNegative && h.costPerDay ? Math.round(totalCleanDays * h.costPerDay) : 0;

  return (
    <SpotlightCard
      hoverLift
      accentColor={isFrozen ? "#F5B942" : habitColor}
      spotlightOpacity={0.075}
      className={`group p-4 sm:p-5 transition-all ${
        done
          ? "border-[#E2DFD7] dark:border-[#2C2C35]"
          : isFrozen
          ? "border-[#D99B26]/45 dark:border-[#F5B942]/40"
          : ""
      }`}
    >
      {/* Subtle completion or shield ambient wash */}
      {(done || isFrozen) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045] dark:opacity-[0.075] transition-opacity duration-300"
          style={{
            background: `linear-gradient(125deg, ${isFrozen ? "#F5B942" : habitColor} 0%, transparent 65%)`,
          }}
        />
      )}

      {/* Left vertical status accent */}
      <div
        aria-hidden="true"
        className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full transition-all duration-300"
        style={{
          backgroundColor: isFrozen ? "#F5B942" : habitColor,
          opacity: done || isFrozen ? 1 : 0.3,
          boxShadow: done ? `0 0 12px ${habitColor}88` : isFrozen ? "0 0 12px rgba(245,185,66,0.55)" : "none",
        }}
      />

      <div className="pl-2.5 sm:pl-3 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Left: Check / Stepper + Title + Clean Telemetry Line */}
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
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
                    ? "bg-[#F5B942]/16 border-2 border-[#D99B26] dark:border-[#F5B942] text-[#D99B26] dark:text-[#F5B942]"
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
                  <Shield className="w-4.5 h-4.5 fill-current opacity-90" />
                ) : (
                  <span
                    className="w-2.5 h-2.5 rounded-full opacity-40 group-hover:opacity-80 transition-opacity"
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
                  } ${
                    done
                      ? "text-[#141416] dark:text-[#FAFAFA]"
                      : "text-[#141416] dark:text-[#FAFAFA]"
                  }`}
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

              {/* Clean Single-Line Sub-Metadata (No Time Chips) */}
              <div className="flex items-center gap-2 mt-1 flex-wrap text-[11px]">
                {streak > 0 && (
                  <span
                    className="inline-flex items-center gap-1 font-extrabold font-numeric"
                    style={{ color: habitColor }}
                  >
                    <Flame className="w-3 h-3 fill-current" />
                    {streak}d streak
                  </span>
                )}

                {isFrozen && (
                  <span className="inline-flex items-center gap-1 font-bold text-[#B45309] dark:text-[#F5B942]">
                    {streak > 0 && <span className="text-[#D4D4D8] dark:text-[#3F3F46]">•</span>}
                    <Shield className="w-3 h-3 fill-current opacity-85" />
                    Shield active
                  </span>
                )}

                {h.category && (
                  <span className="font-medium text-[#71717A] dark:text-[#8E8E98]">
                    {(streak > 0 || isFrozen) && (
                      <span className="text-[#D4D4D8] dark:text-[#3F3F46] mr-2">•</span>
                    )}
                    {h.category}
                  </span>
                )}

                {!streak && !isFrozen && !h.category && (
                  <span className="font-medium text-[#8E8E98] dark:text-[#71717A]">
                    {done ? "Completed" : "Pending"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Direct Shield Toggle + Action Cluster */}
          <div className="flex items-center justify-between sm:justify-end gap-2 self-stretch sm:self-center flex-wrap">
            {isNumeric && h.unit && (
              <span className="sm:hidden text-[11px] font-bold text-[#71717A] font-numeric">
                {numericPct}% of {target} {h.unit}
              </span>
            )}

            <div className="ml-auto flex items-center gap-1.5">
              {/* Primary Shield Button for Pending / Frozen Habits */}
              {!done && !isFutureDate && (
                <button
                  onClick={() => onToggleStreakFreeze(h.id, selectedDate)}
                  title={
                    isFrozen
                      ? "Remove streak shield"
                      : availableShields > 0
                      ? `Use Streak Shield (${availableShields}/2 left this week)`
                      : "Weekly shield limit reached (0/2 left)"
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                    isFrozen
                      ? "bg-[#F5B942]/18 border-[#D99B26]/50 dark:border-[#F5B942]/50 text-[#B45309] dark:text-[#F5B942] shadow-xs"
                      : availableShields > 0
                      ? "bg-[#FAF9F6] dark:bg-[#17171E] border-[#E2DFD7] dark:border-[#282832] text-[#52525B] dark:text-[#A1A1AA] hover:border-[#D99B26]/60 hover:text-[#B45309] dark:hover:text-[#F5B942] hover:bg-[#F5B942]/10"
                      : "bg-[#F5F4F0]/60 dark:bg-[#16161C]/60 border-[#E2DFD7]/60 dark:border-[#23232B] text-[#A1A1AA] dark:text-[#52525E]"
                  }`}
                >
                  <Shield className={`w-3.5 h-3.5 ${isFrozen ? "fill-current" : ""}`} />
                  <span>{isFrozen ? "Shielded" : "Shield"}</span>
                </button>
              )}

              {/* Utility Icon Dock */}
              <div className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-[#F5F4F0]/90 dark:bg-[#17171E]/90 border border-[#E2DFD7] dark:border-[#26262E]">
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
      </div>
    </SpotlightCard>
  );
}
