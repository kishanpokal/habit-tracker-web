"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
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
  Zap,
} from "lucide-react";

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
  "#C53024", // Vermilion
  "#1E449E", // Cobalt
  "#B45309", // Amber Ochre
  "#0F766E", // Studio Teal
  "#7E22CE", // Violet Ink
  "#0369A1", // Prussian Blue
  "#BE185D", // Carmine
  "#334155", // Graphite Slate
];

const QUICK_PRESETS = [
  { name: "Drink 8 glasses of water", habitType: "numeric" as const, targetValue: 8, unit: "glasses", timeOfDay: "morning" as const, category: "Health", color: "#1E449E" },
  { name: "Read 20 pages", habitType: "numeric" as const, targetValue: 20, unit: "pages", timeOfDay: "evening" as const, category: "Learning", color: "#B45309" },
  { name: "10 min morning breathwork", habitType: "boolean" as const, targetValue: 1, unit: "", timeOfDay: "morning" as const, category: "Mindfulness", color: "#0F766E" },
  { name: "Zero social scroll before 11 AM", habitType: "negative" as const, targetValue: 1, unit: "days", timeOfDay: "morning" as const, category: "Productivity", color: "#C53024" },
];

type HabitType = "boolean" | "numeric" | "negative";
type TimeOfDay = "anytime" | "morning" | "afternoon" | "evening";

type AddHabitModalProps = {
  onClose: () => void;
};

export default function AddHabitModal({ onClose }: AddHabitModalProps) {
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [habitType, setHabitType] = useState<HabitType>("boolean");
  const [targetValue, setTargetValue] = useState<number>(8);
  const [unit, setUnit] = useState<string>("glasses");
  const [costPerDay, setCostPerDay] = useState<number>(0);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("anytime");
  const [color, setColor] = useState("#C53024");
  const [targetDays, setTargetDays] = useState(7);
  const [reminderTime] = useState("");
  const [notes, setNotes] = useState("");
  const [category, setCategory] = useState("Health");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successAnimation, setSuccessAnimation] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const applyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    setName(preset.name);
    setHabitType(preset.habitType);
    setTargetValue(preset.targetValue);
    setUnit(preset.unit || "times");
    setTimeOfDay(preset.timeOfDay);
    setCategory(preset.category);
    setColor(preset.color);
    setError("");
  };

  const handleSave = async () => {
    if (!user) return;
    if (!name.trim()) {
      setError("Please specify a habit name.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await addDoc(collection(db, "users", user.uid, "habits"), {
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
        category,
        reminderTime: reminderTime || null,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        notes,
        isArchived: false,
        createdAt: serverTimestamp(),
      });

      soundFX.playHabitComplete();
      setSuccessAnimation(true);
      setTimeout(() => {
        onClose();
      }, 650);
    } catch {
      setError("Failed to create habit. Please try again.");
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
      aria-label="New Daily Habit"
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
        {successAnimation && (
          <div className="absolute inset-0 bg-[#111524]/70 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#161B2A] rounded-xl p-6 border border-[#111524]/25 dark:border-[#F3F6FA]/25 shadow-lg text-center max-w-xs w-full">
              <div className="w-12 h-12 bg-[#C53024] text-white rounded-lg flex items-center justify-center mx-auto mb-3">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-display font-bold text-[#111524] dark:text-[#F3F6FA] mb-1">
                Habit Registered
              </h3>
              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                Added to your Today board.
              </p>
            </div>
          </div>
        )}

        <div className="bg-[#EEF3F8] dark:bg-[#121726] border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 px-5 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
              New Daily Habit
            </h2>
            <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
              Keep the action concrete and easy to stamp each day.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-11 h-11 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] hover:border-[#C53024] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 custom-scrollbar">
          {/* Quick Inline Presets */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E449E] dark:text-[#6B94FF]">
              <Zap className="w-3.5 h-3.5" />
              <span>Quick fill preset</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] text-[11px] font-semibold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="new-habit-name"
              className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block"
            >
              Habit Name
            </label>
            <input
              id="new-habit-name"
              type="text"
              placeholder="e.g. Morning walk, Read 20 pages, Drink water"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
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
                className={`p-2.5 rounded-lg border flex flex-col items-center text-center gap-1 transition-colors min-h-[56px] ${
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
                className={`p-2.5 rounded-lg border flex flex-col items-center text-center gap-1 transition-colors min-h-[56px] ${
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
                className={`p-2.5 rounded-lg border flex flex-col items-center text-center gap-1 transition-colors min-h-[56px] ${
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
                  placeholder="glasses, pages, mins"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-white dark:bg-[#161B2A] px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>
          )}

          {habitType === "negative" && (
            <div className="p-3.5 rounded-lg bg-[#FEF3C7]/60 dark:bg-[#F5B942]/10 border border-[#B45309]/30 dark:border-[#F5B942]/30 space-y-2">
              <label className="text-xs font-bold text-[#B45309] dark:text-[#F5B942] block">
                Estimated Daily Cost Avoided (Optional USD)
              </label>
              <input
                type="number"
                min={0}
                placeholder="e.g. 12"
                value={costPerDay || ""}
                onChange={(e) => setCostPerDay(Number(e.target.value))}
                className="w-full rounded-lg border border-[#B45309]/30 bg-white dark:bg-[#161B2A] px-3 py-2 text-sm font-mono outline-none"
              />
              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                Ritualis logs clean days and calculates cumulative savings.
              </p>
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
                    className={`py-2 px-1 rounded-lg border text-xs font-bold flex flex-col items-center gap-1 transition-colors min-h-[48px] ${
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
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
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
                  aria-label={`Select ink color ${c}`}
                  onClick={() => setColor(c)}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center transition-transform ${
                    color === c
                      ? "ring-2 ring-offset-2 ring-[#111524] dark:ring-[#F3F6FA] dark:ring-offset-[#161B2A] scale-105"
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
                  className={`py-2 rounded-lg border text-xs font-mono font-bold transition-colors min-h-[40px] ${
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
            <label
              htmlFor="new-habit-notes"
              className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block"
            >
              Personal Cue or Note (Optional)
            </label>
            <textarea
              id="new-habit-notes"
              placeholder="e.g. Right after morning coffee, complete 10 minutes before opening email."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] resize-none min-h-[64px]"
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
            className="flex-1 py-2.5 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-white dark:bg-[#161B2A] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:bg-[#E3EAF2] dark:hover:bg-[#1D2437] min-h-[44px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || !name.trim()}
            className="flex-1 py-2.5 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] font-bold text-xs shadow-[2px_2px_0px_#111524] riso-stamp-btn disabled:opacity-50 min-h-[44px]"
          >
            {loading ? "Saving..." : "Create Habit"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
