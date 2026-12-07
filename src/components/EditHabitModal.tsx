"use client";

import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { soundFX } from "@/lib/soundEffects";
import {
  X,
  Sparkles,
  Check,
  Sun,
  Sunset,
  Moon,
  Clock,
  Hash,
  CheckSquare,
  ShieldAlert,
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

const SANCTUARY_COLORS = [
  "#E54837",
  "#D99B26",
  "#FB7185",
  "#F97316",
  "#A855F7",
  "#38BDF8",
  "#6366F1",
  "#71717A",
];

export default function EditHabitModal({ habit, onClose }: EditHabitModalProps) {
  const { user } = useAuth();

  const [name, setName] = useState(habit.name);
  const [habitType, setHabitType] = useState<HabitType>(habit.habitType || "boolean");
  const [targetValue, setTargetValue] = useState<number>(habit.targetValue || 8);
  const [unit, setUnit] = useState<string>(habit.unit || "glasses");
  const [costPerDay] = useState<number>(habit.costPerDay || 0);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(habit.timeOfDay || "anytime");
  const [color, setColor] = useState(habit.color || "#E54837");
  const [targetDays, setTargetDays] = useState(habit.targetDays || 7);
  const [reminderTime] = useState(habit.reminderTime || "");
  const [notes, setNotes] = useState(habit.notes || "");
  const [category, setCategory] = useState(habit.category || "Health");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    if (!name.trim()) {
      setError("Habit name is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await updateDoc(doc(db, "users", user.uid, "habits", habit.id), {
        name: name.trim(),
        habitType,
        targetValue: habitType === "numeric" ? Number(targetValue) || 1 : 1,
        unit: habitType === "numeric" ? (unit.trim() || "times") : habitType === "negative" ? (unit.trim() || "days") : "",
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
      setTimeout(() => onClose(), 800);
    } catch {
      setError("Failed to update habit. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#111114] shadow-2xl border border-[#E2DFD7] dark:border-[#24242A] overflow-hidden my-auto flex flex-col max-h-[94vh] relative">
        {success && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#111114] rounded-3xl p-8 border border-[#E2DFD7] dark:border-[#24242A] shadow-2xl text-center max-w-xs w-full animate-in zoom-in-95 duration-200">
              <div className="w-14 h-14 bg-[#E54837]/12 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/25 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Check className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold font-display text-[#141416] dark:text-[#FAFAFA] mb-1">Habit Updated!</h3>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">Changes saved.</p>
            </div>
          </div>
        )}

        <div className="bg-gradient-to-r from-[#E54837] via-[#C93A2B] to-[#D99B26] p-5 sm:p-6 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold font-display text-white">Edit Habit</h2>
              <p className="text-white/80 text-xs font-medium">Adjust targets and routine timing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-black/20 hover:bg-black/30 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          <div>
            <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1.5 block">
              Habit Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-3.5 py-2.5 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] outline-none focus:border-[#E54837] focus:ring-2 focus:ring-[#E54837]/20"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1.5 block">
              Tracking Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setHabitType("boolean")}
                className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1 transition-all ${
                  habitType === "boolean"
                    ? "bg-[#E54837]/10 border-[#E54837] text-[#E54837] dark:text-[#FF5C4A] font-bold"
                    : "border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] text-[#52525B] dark:text-[#A1A1AA]"
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                <span className="text-xs">Yes / No</span>
              </button>
              <button
                type="button"
                onClick={() => setHabitType("numeric")}
                className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1 transition-all ${
                  habitType === "numeric"
                    ? "bg-[#E54837]/10 border-[#E54837] text-[#E54837] dark:text-[#FF5C4A] font-bold"
                    : "border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] text-[#52525B] dark:text-[#A1A1AA]"
                }`}
              >
                <Hash className="w-4 h-4" />
                <span className="text-xs">Counter (+/−)</span>
              </button>
              <button
                type="button"
                onClick={() => setHabitType("negative")}
                className={`p-2.5 rounded-xl border flex flex-col items-center text-center gap-1 transition-all ${
                  habitType === "negative"
                    ? "bg-[#D97706]/10 border-[#D97706] text-[#D97706] dark:text-[#FBBF24] font-bold"
                    : "border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] text-[#52525B] dark:text-[#A1A1AA]"
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span className="text-xs">Quit Habit</span>
              </button>
            </div>
          </div>

          {habitType === "numeric" && (
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F5F4F0] dark:bg-[#09090B] border border-[#E2DFD7] dark:border-[#24242A]">
              <div>
                <label className="text-[11px] font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1 block">
                  Daily Target
                </label>
                <input
                  type="number"
                  min={1}
                  max={99999}
                  value={targetValue}
                  onChange={(e) => setTargetValue(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] px-3 py-2 text-xs sm:text-sm font-bold outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1 block">
                  Unit (e.g. glasses, pages)
                </label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] px-3 py-2 text-xs sm:text-sm outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1.5 block">
              Time of Day (Routine Block)
            </label>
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
                    className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                      active
                        ? "bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white shadow-xs"
                        : "bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#E2DFD7] dark:hover:bg-[#24242A]"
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
            <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1.5 block">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    category === cat
                      ? "bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white shadow-xs"
                      : "bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#E2DFD7] dark:hover:bg-[#24242A]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-2 block">
              Color Accent
            </label>
            <div className="flex flex-wrap gap-2.5">
              {SANCTUARY_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-9 h-9 rounded-xl transition-transform hover:scale-105 flex items-center justify-center shadow-xs ${
                    color === c ? "ring-3 ring-offset-2 dark:ring-offset-[#111114] scale-105" : ""
                  }`}
                  style={{ backgroundColor: c }}
                >
                  {color === c && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1.5 block">
              Target Frequency (Days / Week)
            </label>
            <div className="grid grid-cols-7 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setTargetDays(day)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    targetDays === day
                      ? "bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white shadow-xs"
                      : "bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#E2DFD7] dark:hover:bg-[#24242A]"
                  }`}
                >
                  {day}d
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1.5 block">
              Personal Cue or Note
            </label>
            <textarea
              placeholder="Why this habit matters..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-3.5 py-2 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] outline-none focus:border-[#E54837] resize-none min-h-[60px]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold">
              ⚠️ {error}
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6 pt-3 border-t border-[#E2DFD7] dark:border-[#24242A] flex gap-2.5 flex-shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-[#E2DFD7] dark:border-[#24242A] text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F5F4F0] dark:hover:bg-[#1A1A20] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading || !name.trim()}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#E54837] to-[#D99B26] hover:brightness-105 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
