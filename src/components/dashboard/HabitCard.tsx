"use client";

import {
  Check,
  Shield,
  Flame,
  Plus,
  Minus,
  FileText,
  Pencil,
  Share2,
  ShieldAlert,
} from "lucide-react";
import { Habit, HabitLogDetailMap } from "./types";

interface HabitCardProps {
  habit: Habit;
  selectedDate: string;
  today: string;
  done: boolean;
  isFrozen: boolean;
  streak: number;
  availableShields: number;
  detail: HabitLogDetailMap[string];
  onToggleHabit: (habitId: string, date: string, checked: boolean) => void;
  onAdjustCounter: (habit: Habit, date: string, delta: number) => void;
  onToggleStreakFreeze: (habitId: string, date: string) => void;
  onEditHabit: (habit: Habit) => void;
  onOpenNote: (info: { id: string; name: string; note?: string }) => void;
  onOpenShare: (info: { name: string; streak: number }) => void;
}

export default function HabitCard({
  habit: h,
  selectedDate,
  today,
  done,
  isFrozen,
  streak,
  availableShields,
  detail,
  onToggleHabit,
  onAdjustCounter,
  onToggleStreakFreeze,
  onEditHabit,
  onOpenNote,
  onOpenShare,
}: HabitCardProps) {
  const isNumeric = h.habitType === "numeric";
  const isNegative = h.habitType === "negative";
  const target = h.targetValue || 1;
  const currentVal = detail.value !== undefined ? detail.value : done ? target : 0;
  const numericPct = isNumeric ? Math.min(100, Math.round((currentVal / target) * 100)) : 0;
  const hasNote = Boolean(detail.note && detail.note.trim().length > 0);
  const habitColor = h.color || "#C53024";
  const isFutureDate = selectedDate > today;
  const savedAmount = isNegative && h.costPerDay ? streak * h.costPerDay : 0;

  return (
    <div
      className={`rounded-xl border transition-colors p-4 ${
        done
          ? "bg-white dark:bg-[#161B2A] border-[#C53024]/50 dark:border-[#F26457]/45 shadow-[2px_2px_0px_#C53024]"
          : isFrozen
          ? "bg-[#FEF3C7]/45 dark:bg-[#F5B942]/10 border-[#B45309]/45"
          : "bg-white dark:bg-[#161B2A] border-[#111524]/15 dark:border-[#F3F6FA]/14 hover:border-[#1E449E]/45"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          {!isNumeric ? (
            <button
              type="button"
              onClick={() => onToggleHabit(h.id, selectedDate, !done)}
              aria-label={`Mark ${h.name} ${done ? "incomplete" : "complete"}`}
              className={`w-11 h-11 rounded-lg border-2 flex items-center justify-center flex-shrink-0 riso-stamp-btn ${
                done
                  ? "text-white border-transparent shadow-[2px_2px_0px_#111524]"
                  : isFrozen
                  ? "bg-[#B45309] border-[#B45309] text-white"
                  : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/30 dark:border-[#F3F6FA]/25 hover:border-[#C53024]"
              }`}
              style={done ? { backgroundColor: habitColor } : undefined}
            >
              {done ? (
                <Check className="w-5 h-5 stroke-[3] animate-check-pop" />
              ) : isFrozen ? (
                <Shield className="w-4 h-4 fill-current" />
              ) : (
                <span
                  className="w-2.5 h-2.5 rounded-sm opacity-60"
                  style={{ backgroundColor: habitColor }}
                />
              )}
            </button>
          ) : (
            <div className="flex items-center gap-1 bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/18 dark:border-[#F3F6FA]/18 rounded-lg p-1 flex-shrink-0">
              <button
                type="button"
                onClick={() => onAdjustCounter(h, selectedDate, -1)}
                aria-label={`Decrease ${h.name}`}
                className="w-11 h-11 rounded flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] hover:bg-white dark:hover:bg-[#1D2437] transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <div className="px-2 min-w-[52px] text-center font-mono">
                <span className="text-sm font-extrabold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                  {currentVal}
                </span>
                <span className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                  /{target}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onAdjustCounter(h, selectedDate, 1)}
                aria-label={`Increase ${h.name}`}
                className="w-11 h-11 rounded text-white flex items-center justify-center riso-stamp-btn"
                style={{ backgroundColor: habitColor }}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3
                onClick={() => !isNumeric && onToggleHabit(h.id, selectedDate, !done)}
                className={`text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA] truncate ${
                  !isNumeric ? "cursor-pointer hover:opacity-80" : ""
                }`}
              >
                {h.name}
              </h3>

              {isNegative && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#B45309] dark:bg-[#F5B942]/15 dark:text-[#F5B942]">
                  <ShieldAlert className="w-3 h-3" />
                  Quit{savedAmount > 0 ? ` · $${savedAmount} saved` : ""}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 mt-1 flex-wrap font-mono text-xs text-[#4A5568] dark:text-[#98A4BE]">
              {streak > 0 && (
                <span
                  className="inline-flex items-center gap-1 font-bold font-numeric"
                  style={{ color: habitColor }}
                >
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  {streak}d streak
                </span>
              )}

              {isFrozen && (
                <span className="inline-flex items-center gap-1 font-bold text-[#B45309] dark:text-[#F5B942]">
                  <Shield className="w-3 h-3 fill-current" />
                  Shield active
                </span>
              )}

              {h.category && <span>{h.category}</span>}

              {!streak && !isFrozen && !h.category && (
                <span>{done ? "Stamped" : "Pending"}</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center justify-between sm:justify-end gap-2">
          {!done && !isFutureDate && (
            <button
              type="button"
              onClick={() => onToggleStreakFreeze(h.id, selectedDate)}
              title={
                isFrozen
                  ? "Remove Streak Shield"
                  : availableShields > 0
                  ? `Apply Streak Shield (${availableShields}/2 remaining)`
                  : "Weekly shield allowance used (0/2)"
              }
              className={`inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-bold border transition-colors min-h-[44px] ${
                isFrozen
                  ? "bg-[#B45309] border-[#B45309] text-white"
                  : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE] hover:border-[#B45309] hover:text-[#B45309]"
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{isFrozen ? "Shielded" : "Shield"}</span>
            </button>
          )}

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => onOpenNote({ id: h.id, name: h.name, note: detail.note })}
              aria-label={`Margin note for ${h.name}`}
              title={hasNote ? `Note: "${detail.note}"` : "Add daily note"}
              className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-colors ${
                hasNote
                  ? "bg-[#FEF3C7] border-[#B45309]/40 text-[#B45309] dark:bg-[#F5B942]/15 dark:text-[#F5B942]"
                  : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
              }`}
            >
              <FileText className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onEditHabit(h)}
              aria-label={`Edit ${h.name}`}
              title="Edit habit"
              className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] flex items-center justify-center transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>

            {streak > 0 && (
              <button
                type="button"
                onClick={() => onOpenShare({ name: h.name, streak })}
                aria-label={`Share ${h.name} streak card`}
                title="Share streak card"
                className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE] hover:text-[#C53024] dark:hover:text-[#F26457] flex items-center justify-center transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Numeric Target Progress Bar (compositor scaleX only) */}
      {isNumeric && (
        <div className="mt-3 pt-3 border-t border-[#111524]/10 dark:border-[#F3F6FA]/10 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#4A5568] dark:text-[#98A4BE]">
              Target ({h.unit || "units"})
            </span>
            <span className="font-bold font-numeric" style={{ color: habitColor }}>
              {currentVal} / {target} ({numericPct}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#EEF3F8] dark:bg-[#0E121E] overflow-hidden">
            <div
              className="w-full h-full origin-left transition-transform duration-200 ease-out"
              style={{
                backgroundColor: habitColor,
                transform: `scaleX(${numericPct / 100})`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
