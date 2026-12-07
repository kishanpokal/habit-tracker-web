"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Flame, Plus, Minus, Shield, Sun, BookOpen, Droplets, Moon } from "lucide-react";
import { soundFX } from "@/lib/soundEffects";

interface DemoHabit {
  id: string;
  name: string;
  block: "Morning" | "Afternoon" | "Evening";
  icon: React.ReactNode;
  streak: number;
  completed: boolean;
  isNumeric?: boolean;
  value?: number;
  target?: number;
  unit?: string;
  history: number[]; // 1 = done, 2 = shielded, 0 = missed (last 11 days)
}

const INITIAL_HABITS: DemoHabit[] = [
  {
    id: "h1",
    name: "Morning Sunlight & Stretch",
    block: "Morning",
    icon: <Sun className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />,
    streak: 18,
    completed: true,
    history: [1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1],
  },
  {
    id: "h2",
    name: "Drink Water",
    block: "Afternoon",
    icon: <Droplets className="w-3.5 h-3.5 text-[#D99B26] dark:text-[#F5B942]" />,
    streak: 9,
    completed: false,
    isNumeric: true,
    value: 6,
    target: 8,
    unit: "glasses",
    history: [1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1],
  },
  {
    id: "h3",
    name: "Read 20 Pages",
    block: "Evening",
    icon: <BookOpen className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A]" />,
    streak: 14,
    completed: false,
    history: [1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1],
  },
  {
    id: "h4",
    name: "Screens Off by 10 PM",
    block: "Evening",
    icon: <Moon className="w-3.5 h-3.5 text-[#D99B26] dark:text-[#F5B942]" />,
    streak: 6,
    completed: false,
    history: [0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
  },
];

export default function LiveHabitLab() {
  const [habits, setHabits] = useState<DemoHabit[]>(INITIAL_HABITS);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const completedCount = habits.filter((h) => h.completed).length;
  const pct = Math.round((completedCount / habits.length) * 100);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2200);
  };

  const toggleHabit = (id: string, idx: number) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id || h.isNumeric) return h;
        const next = !h.completed;
        if (next) {
          soundFX.playStepChime(idx + 1);
          notify(`${h.name} checked! Streak → ${h.streak + 1}d`);
        } else {
          soundFX.playClick();
        }
        return {
          ...h,
          completed: next,
          streak: next ? h.streak + 1 : Math.max(0, h.streak - 1),
        };
      })
    );
  };

  const stepCounter = (id: string, delta: number) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id || !h.isNumeric) return h;
        const target = h.target || 8;
        const nextVal = Math.max(0, (h.value || 0) + delta);
        const nowDone = nextVal >= target;
        const wasDone = h.completed;
        soundFX.playCounterTick(delta > 0);
        if (nowDone && !wasDone) {
          soundFX.playHabitComplete();
          notify(`Water goal hit! Streak → ${h.streak + 1}d`);
        }
        return {
          ...h,
          value: nextVal,
          completed: nowDone,
          streak: nowDone && !wasDone ? h.streak + 1 : !nowDone && wasDone ? Math.max(0, h.streak - 1) : h.streak,
        };
      })
    );
  };

  return (
    <div className="w-full rounded-3xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] shadow-2xl shadow-black/10 dark:shadow-black/50 overflow-hidden select-none">
      {/* Mock App Window Chrome */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#E2DFD7] dark:border-[#24242A] bg-[#FAF9F6] dark:bg-[#111114] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E2DFD7] dark:bg-[#24242A]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#E2DFD7] dark:bg-[#24242A]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#E2DFD7] dark:bg-[#24242A]" />
          </div>
          <span className="text-[11px] font-bold text-[#52525B] dark:text-[#A1A1AA] ml-1.5">
            Today&apos;s Board · Interactive
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] font-numeric">
            {completedCount}/{habits.length} done ({pct}%)
          </span>
        </div>
      </div>

      {/* Interactive Habit Board */}
      <div className="p-4 sm:p-5 space-y-2.5">
        {habits.map((h, idx) => (
          <div
            key={h.id}
            onClick={() => !h.isNumeric && toggleHabit(h.id, idx)}
            className={`group rounded-2xl border p-3.5 transition-all ${
              !h.isNumeric ? "cursor-pointer" : ""
            } ${
              h.completed
                ? "bg-[#E54837]/[0.06] dark:bg-[#FF5C4A]/[0.08] border-[#E54837]/35 dark:border-[#FF5C4A]/35"
                : "bg-[#F5F4F0]/70 dark:bg-[#09090B]/70 border-[#E2DFD7] dark:border-[#24242A] hover:border-[#E54837]/40"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              {/* Left: Check / Icon / Title */}
              <div className="flex items-center gap-3 min-w-0">
                {!h.isNumeric ? (
                  <button
                    type="button"
                    aria-label={`Toggle ${h.name}`}
                    className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                      h.completed
                        ? "bg-[#E54837] dark:bg-[#FF5C4A] text-white shadow-xs"
                        : "bg-white dark:bg-[#111114] border-2 border-[#D4D4D8] dark:border-[#383842] group-hover:border-[#E54837]"
                    }`}
                  >
                    <Check className={`w-4 h-4 stroke-[3] transition-transform ${h.completed ? "scale-100" : "scale-0"}`} />
                  </button>
                ) : (
                  <div className="w-7 h-7 rounded-xl bg-[#D99B26]/12 dark:bg-[#F5B942]/15 border border-[#D99B26]/25 flex items-center justify-center flex-shrink-0">
                    {h.icon}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[#141416] dark:text-[#FAFAFA] truncate">
                      {h.name}
                    </span>
                    <span className="hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA]">
                      {h.block}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#D97706] dark:text-[#FBBF24] font-numeric">
                      <Flame className="w-3 h-3 text-[#EA580C] dark:text-[#FB923C] fill-current" />
                      {h.streak}d
                    </span>
                    {/* Mini 12-day chain */}
                    <div className="hidden xs:flex sm:flex items-center gap-1 ml-1">
                      {h.history.map((st, i) => (
                        <span
                          key={i}
                          className={`w-2.5 h-2.5 rounded-[3px] ${
                            st === 1
                              ? "bg-[#E54837]/80 dark:bg-[#FF5C4A]/75"
                              : st === 2
                              ? "bg-[#D99B26]"
                              : "bg-[#E2DFD7] dark:bg-[#24242A]"
                          }`}
                          title={st === 2 ? "Protected by Streak Shield" : undefined}
                        />
                      ))}
                      <span
                        className={`w-2.5 h-2.5 rounded-[3px] transition-all ${
                          h.completed
                            ? "bg-[#E54837] dark:bg-[#FF5C4A] ring-2 ring-[#E54837]/25"
                            : "border border-dashed border-[#D97706]"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Counter stepper or Block icon */}
              {h.isNumeric ? (
                <div
                  className="flex items-center gap-1 bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-xl p-1 flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => stepCounter(h.id, -1)}
                    className="w-6 h-6 rounded-lg hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20] flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA]"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs font-black px-1.5 text-[#E54837] dark:text-[#FF5C4A] font-numeric">
                    {h.value}/{h.target}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepCounter(h.id, 1)}
                    className="w-6 h-6 rounded-lg bg-[#E54837] dark:bg-[#FF5C4A] text-white flex items-center justify-center"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="w-7 h-7 rounded-lg bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] flex items-center justify-center flex-shrink-0">
                  {h.icon}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Live Feedback Strip */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="px-3 py-2 rounded-xl bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 border border-[#E54837]/25 text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] text-center"
            >
              {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Strip */}
      <div className="px-5 py-3 bg-[#FAF9F6] dark:bg-[#111114] border-t border-[#E2DFD7] dark:border-[#24242A] flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#D99B26] dark:text-[#F5B942]">
          <Shield className="w-3.5 h-3.5" />
          <span>2 Streak Shields active</span>
        </div>
        <div className="w-28 sm:w-36 h-2 rounded-full bg-[#ECEAE4] dark:bg-[#09090B] overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#E54837] to-[#D99B26]"
            animate={{ width: `${pct}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          />
        </div>
      </div>
    </div>
  );
}
