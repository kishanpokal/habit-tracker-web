"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { soundFX } from "@/lib/soundEffects";
import {
  X,
  Check,
  Sun,
  Sunset,
  Moon,
  Clock,
  Hash,
  CheckSquare,
  ShieldAlert,
  AlertCircle,
} from "lucide-react";

type HabitType = "boolean" | "numeric" | "negative";
type TimeOfDay = "anytime" | "morning" | "afternoon" | "evening";

type EditHabitModalProps = {
  habit: {
    id: string;
    name: string;
    habitType?: HabitType;
    targetValue?: number;
    unit?: string;
    costPerDay?: number;
    timeOfDay?: TimeOfDay;
    color: string;
    targetDays: number;
    reminderTime: string | null;
    notes: string;
    category?: string;
  };
  onClose: () => void;
};

const CATEGORIES = [
  "Health",
  "Productivity",
  "Fitness",
  "Learning",
  "Mindfulness",
  "Social",
  "Finance",
  "Creative",
  "Other",
];

const RISOGRAPH_INKS = [
  "#C53024",
  "#1E449E",
  "#B45309",
  "#0F766E",
  "#7E22CE",
  "#0369A1",
  "#BE185D",
  "#334155",
];

export default function EditHabitModal({ habit, onClose }: EditHabitModalProps) {
  const { user } = useAuth();

  const [name, setName] = useState(habit.name);
  const [habitType, setHabitType] = useState<HabitType>(habit.habitType || "boolean");
  const [targetValue, setTargetValue] = useState<number>(habit.targetValue || 8);
  const [unit, setUnit] = useState<string>(habit.unit || "glasses");
  const [costPerDay] = useState<number>(habit.costPerDay || 0);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(habit.timeOfDay || "anytime");
  const [color, setColor] = useState(habit.color || "#C53024");
  const [targetDays, setTargetDays] = useState(habit.targetDays || 7);
  const [reminderTime] = useState(habit.reminderTime || "");
  const [notes, setNotes] = useState(habit.notes || "");
  const [category, setCategory] = useState(habit.category || "Health");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSave = async () => {
    if (!user) return;
    if (!name.trim()) {
      setError("Habit name is required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await updateDoc(doc(db, "users", user.uid, "habits", habit.id), {
        name: name.trim(),
        habitType,
        targetValue: habitType === "numeric" ? Number(targetValue) || 1 : 1,
        unit:
          habitType === "numeric"
            ? unit.trim() || "times"
            : habitType === "negative"
            ? unit.trim() || "days"
            : "",
        costPerDay: habitType === "negative" ? Number(costPerDay) || 0 : 0,
        timeOfDay,
        color,
        targetDays,
        reminderTime: reminderTime || null,
        notes,
        category,
      });

      soundFX.playClick();
      setSuccess(true);
      setTimeout(() => onClose(), 600);
    } catch {
      setError("Failed to update habit. Please try again.");
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111524]/50 dark:bg-[#06080F]/75 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Habit"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 6, scale: 0.98 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-lg rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/22 dark:border-[#F3F6FA]/22 shadow-xl overflow-hidden my-auto flex flex-col max-h-[92vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {success && (
          <div className="absolute inset-0 bg-[#111524]/70 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#161B2A] rounded-xl p-6 border border-[#111524]/25 dark:border-[#F3F6FA]/25 shadow-lg text-center max-w-xs w-full">
              <div className="w-12 h-12 bg-[#1E449E] text-white rounded-lg flex items-center justify-center mx-auto mb-3">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-display font-bold text-[#111524] dark:text-[#F3F6FA] mb-1">
                Habit Updated
              </h3>
              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                Target and routine saved.
              </p>
            </div>
          </div>
        )}

        <div className="bg-[#EEF3F8] dark:bg-[#121726] border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 px-5 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
              Edit Habit
            </h2>
            <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
              Update routine timing, frequency, or category.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-11 h-11 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 custom-scrollbar">
          <div>
            <label className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block">
              Habit Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E]"
            />
          </div>

          <div>
            <span className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block">
              Tracking Engine
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setHabitType("boolean")}
                className={`p-2.5 rounded-lg border flex flex-col items-center gap-1 min-h-[56px] ${
                  habitType === "boolean"
                    ? "bg-[#C53024] border-[#C53024] text-white font-bold dark:bg-[#F26457] dark:border-[#F26457] dark:text-[#0E121E]"
                    : "border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE]"
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                <span className="text-xs">Yes / No</span>
              </button>
              <button
                type="button"
                onClick={() => setHabitType("numeric")}
                className={`p-2.5 rounded-lg border flex flex-col items-center gap-1 min-h-[56px] ${
                  habitType === "numeric"
                    ? "bg-[#1E449E] border-[#1E449E] text-white font-bold dark:bg-[#6B94FF] dark:border-[#6B94FF] dark:text-[#0E121E]"
                    : "border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE]"
                }`}
              >
                <Hash className="w-4 h-4" />
                <span className="text-xs">Counter (+/-)</span>
              </button>
              <button
                type="button"
                onClick={() => setHabitType("negative")}
                className={`p-2.5 rounded-lg border flex flex-col items-center gap-1 min-h-[56px] ${
                  habitType === "negative"
                    ? "bg-[#B45309] border-[#B45309] text-white font-bold dark:bg-[#F5B942] dark:border-[#F5B942] dark:text-[#0E121E]"
                    : "border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE]"
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span className="text-xs">Quit Habit</span>
              </button>
            </div>
          </div>

          {habitType === "numeric" && (
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15">
              <div>
                <label className="text-xs font-bold text-[#4A5568] dark:text-[#98A4BE] mb-1 block">
                  Daily Target
                </label>
                <input
                  type="number"
                  min={1}
                  max={99999}
                  value={targetValue}
                  onChange={(e) => setTargetValue(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-white dark:bg-[#161B2A] px-3 py-2 text-sm font-mono font-bold outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#4A5568] dark:text-[#98A4BE] mb-1 block">
                  Unit
                </label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-white dark:bg-[#161B2A] px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <span className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block">
              Routine Block
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: "anytime", label: "Anytime", icon: Clock },
                { id: "morning", label: "Morning", icon: Sun },
                { id: "afternoon", label: "Afternoon", icon: Sunset },
                { id: "evening", label: "Evening", icon: Moon },
              ].map((t) => {
                const Icon = t.icon;
                const active = timeOfDay === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTimeOfDay(t.id as TimeOfDay)}
                    className={`py-2 px-1 rounded-lg border text-xs font-bold flex flex-col items-center gap-1 min-h-[48px] ${
                      active
                        ? "bg-[#111524] border-[#111524] text-white dark:bg-[#F3F6FA] dark:border-[#F3F6FA] dark:text-[#0E121E]"
                        : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="text-[11px]">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block">
              Category
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                    category === cat
                      ? "bg-[#1E449E] border-[#1E449E] text-white dark:bg-[#6B94FF] dark:border-[#6B94FF] dark:text-[#0E121E]"
                      : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-2 block">
              Ink Accent
            </span>
            <div className="flex flex-wrap gap-2">
              {RISOGRAPH_INKS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Select color ${c}`}
                  onClick={() => setColor(c)}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    color === c
                      ? "ring-2 ring-offset-2 ring-[#111524] dark:ring-[#F3F6FA] dark:ring-offset-[#161B2A]"
                      : ""
                  }`}
                  style={{ backgroundColor: c }}
                >
                  {color === c && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block">
              Weekly Target (Days / Week)
            </span>
            <div className="grid grid-cols-7 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setTargetDays(day)}
                  className={`py-2 rounded-lg border text-xs font-mono font-bold min-h-[40px] ${
                    targetDays === day
                      ? "bg-[#C53024] border-[#C53024] text-white dark:bg-[#F26457] dark:border-[#F26457] dark:text-[#0E121E]"
                      : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE]"
                  }`}
                >
                  {day}d
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block">
              Cue or Note
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] resize-none min-h-[60px]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/35 text-[#C53024] dark:text-[#F26457] text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#121726] flex gap-2.5 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-white dark:bg-[#161B2A] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] min-h-[44px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || !name.trim()}
            className="flex-1 py-2.5 rounded-lg bg-[#1E449E] hover:bg-[#173680] dark:bg-[#6B94FF] text-white dark:text-[#0E121E] font-bold text-xs shadow-[2px_2px_0px_#111524] riso-stamp-btn disabled:opacity-50 min-h-[44px]"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
