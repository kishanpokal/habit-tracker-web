"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { soundFX } from "@/lib/soundEffects";
import { Check, Flame, Shield, Plus, Minus, ArrowRight, RotateCcw } from "lucide-react";

export type DemoHabitItem = {
  id: string;
  name: string;
  block: "Morning" | "Afternoon" | "Evening" | "Anytime";
  habitType: "boolean" | "numeric" | "negative";
  completed: boolean;
  shielded: boolean;
  value?: number;
  target?: number;
  unit?: string;
  streak: number;
  history: (0 | 1 | 2)[];
};

export const DEMO_STORAGE_KEY = "ritualis_demo_v1";

const INITIAL_DEMO_HABITS: DemoHabitItem[] = [
  {
    id: "sunlight",
    name: "Morning Sunlight & Mobility",
    block: "Morning",
    habitType: "boolean",
    completed: true,
    shielded: false,
    streak: 14,
    history: [1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1],
  },
  {
    id: "hydration",
    name: "Drink 8 glasses mineral water",
    block: "Anytime",
    habitType: "numeric",
    completed: false,
    shielded: false,
    value: 6,
    target: 8,
    unit: "glasses",
    streak: 8,
    history: [1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
  },
  {
    id: "deep-focus",
    name: "Zero social scroll before 11 AM",
    block: "Morning",
    habitType: "negative",
    completed: false,
    shielded: false,
    streak: 11,
    history: [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1],
  },
  {
    id: "reading",
    name: "Read 20 pages of non-fiction",
    block: "Evening",
    habitType: "numeric",
    completed: false,
    shielded: false,
    value: 10,
    target: 20,
    unit: "pages",
    streak: 6,
    history: [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
];

export default function LiveHabitLab() {
  const [habits, setHabits] = useState<DemoHabitItem[]>(INITIAL_DEMO_HABITS);
  const [statusNote, setStatusNote] = useState<string>(
    "Tap any row to stamp today, step a counter, or shield a busy day."
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHabits(parsed);
        }
      }
    } catch {
      // Ignore storage parsing issues
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(habits));
    } catch {
      // Ignore quota errors
    }
  }, [habits]);

  const completedCount = habits.filter((h) => h.completed || h.shielded).length;
  const pct = habits.length ? Math.round((completedCount / habits.length) * 100) : 0;
  const shieldsUsed = habits.filter((h) => h.shielded).length;
  const shieldsRemaining = Math.max(0, 2 - shieldsUsed);

  const toggleStamp = (id: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id || h.habitType === "numeric") return h;
        const nextCompleted = !h.completed;
        if (nextCompleted) {
          soundFX.playHabitComplete();
          setStatusNote(`Stamped "${h.name}" (${h.streak + 1}d streak).`);
        } else {
          soundFX.playHabitUndo();
          setStatusNote(`Unchecked "${h.name}".`);
        }
        return {
          ...h,
          completed: nextCompleted,
          shielded: false,
          streak: nextCompleted
            ? h.streak + (h.shielded ? 0 : 1)
            : Math.max(0, h.streak - (h.completed ? 1 : 0)),
        };
      })
    );
  };

  const stepCounter = (id: string, delta: number) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id || h.habitType !== "numeric") return h;
        const target = h.target || 8;
        const nextVal = Math.max(0, (h.value || 0) + delta);
        const nowDone = nextVal >= target;
        const wasDone = h.completed;
        soundFX.playCounterTick(delta > 0);
        if (nowDone && !wasDone) {
          soundFX.playHabitComplete();
          setStatusNote(`Target reached for "${h.name}".`);
        } else {
          setStatusNote(`${h.name}: ${nextVal}/${target} ${h.unit || "units"}.`);
        }
        return {
          ...h,
          value: nextVal,
          completed: nowDone,
          shielded: false,
          streak:
            nowDone && !wasDone
              ? h.streak + 1
              : !nowDone && wasDone
              ? Math.max(0, h.streak - 1)
              : h.streak,
        };
      })
    );
  };

  const toggleShield = (id: string) => {
    setHabits((prev) => {
      const current = prev.find((x) => x.id === id);
      if (!current) return prev;
      if (!current.shielded && shieldsRemaining <= 0) {
        setStatusNote("Weekly allowance is 2 Streak Shields.");
        return prev;
      }
      const nextShield = !current.shielded;
      soundFX.playStreakShield();
      setStatusNote(
        nextShield
          ? `Streak Shield applied to "${current.name}".`
          : `Removed Streak Shield from "${current.name}".`
      );
      return prev.map((h) =>
        h.id === id
          ? {
              ...h,
              shielded: nextShield,
              completed: nextShield ? false : h.completed,
            }
          : h
      );
    });
  };

  const resetDemo = () => {
    setHabits(INITIAL_DEMO_HABITS);
    setStatusNote("Workbench reset to default studio morning.");
  };

  return (
    <div
      id="live-workbench"
      className="w-full rounded-xl border border-[#1E449E]/45 dark:border-[#6B94FF]/40 bg-white dark:bg-[#161B2A] shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] overflow-hidden"
    >
      {/* Top Plate Header */}
      <div className="px-4 sm:px-5 py-3 border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#EEF3F8] dark:bg-[#121726] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-[#C53024] dark:bg-[#F26457] flex-shrink-0" />
          <span className="font-mono text-xs font-bold text-[#111524] dark:text-[#F3F6FA]">
            <span className="hidden sm:inline">STUDIO LOG · </span>TODAY DEMO
          </span>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded border border-[#1E449E]/35 bg-white dark:bg-[#161B2A] text-[#1E449E] dark:text-[#6B94FF] font-numeric">
            {completedCount}/{habits.length} ({pct}%)
          </span>
          <button
            type="button"
            onClick={resetDemo}
            aria-label="Reset demo habits"
            title="Reset demo"
            className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-white dark:bg-[#161B2A] flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Habit Rows */}
      <div className="p-3.5 sm:p-4 space-y-2.5">
        {habits.map((h) => {
          const isNumeric = h.habitType === "numeric";
          const isQuit = h.habitType === "negative";
          return (
            <div
              key={h.id}
              className={`rounded-lg border p-3 transition-colors ${
                h.completed
                  ? "bg-[#FDECEB]/65 dark:bg-[#F26457]/12 border-[#C53024]/45 dark:border-[#F26457]/45"
                  : h.shielded
                  ? "bg-[#FEF3C7]/70 dark:bg-[#F5B942]/12 border-[#B45309]/45 dark:border-[#F5B942]/45"
                  : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/14"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {!isNumeric ? (
                    <button
                      type="button"
                      onClick={() => toggleStamp(h.id)}
                      aria-label={`Toggle ${h.name}`}
                      className={`w-11 h-11 rounded-lg border flex items-center justify-center flex-shrink-0 riso-stamp-btn ${
                        h.completed
                          ? "bg-[#C53024] border-[#C53024] text-white dark:bg-[#F26457] dark:border-[#F26457] dark:text-[#0E121E]"
                          : h.shielded
                          ? "bg-[#B45309] border-[#B45309] text-white dark:bg-[#F5B942] dark:text-[#0E121E]"
                          : "bg-white dark:bg-[#161B2A] border-[#111524]/30 dark:border-[#F3F6FA]/25 text-transparent hover:border-[#C53024]"
                      }`}
                    >
                      {h.shielded ? (
                        <Shield className="w-4 h-4 fill-current" />
                      ) : (
                        <Check
                          className={`w-4 h-4 stroke-[3] ${
                            h.completed ? "animate-check-pop" : "opacity-0"
                          }`}
                        />
                      )}
                    </button>
                  ) : (
                    <div className="w-11 h-11 rounded-lg border border-[#1E449E]/30 bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] flex flex-col items-center justify-center flex-shrink-0 font-mono leading-none">
                      <span className="text-xs font-extrabold font-numeric">
                        {h.value}
                      </span>
                      <span className="text-[11px] opacity-85">/{h.target}</span>
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#111524] dark:text-[#F3F6FA] leading-snug">
                        {h.name}
                      </span>
                      {isQuit && (
                        <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF]">
                          Abstinence (45m/d saved)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 mt-1">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#C53024] dark:text-[#F26457] font-numeric">
                        <Flame className="w-3 h-3 fill-current" />
                        {h.streak}d
                      </span>
                      <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                        {h.block}
                      </span>
                      <div className="hidden sm:flex items-center gap-1 ml-1">
                        {h.history.slice(-8).map((st, idx) => (
                          <span
                            key={idx}
                            className={`w-2 h-2 rounded-[2px] ${
                              st === 1
                                ? "bg-[#1E449E] dark:bg-[#6B94FF]"
                                : st === 2
                                ? "bg-[#B45309] dark:bg-[#F5B942]"
                                : "bg-[#111524]/15 dark:bg-[#F3F6FA]/15"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Controls */}
                <div className="flex items-center justify-end gap-2 flex-shrink-0 pl-14 sm:pl-0">
                  {isNumeric ? (
                    <div className="flex items-center gap-1 bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/20 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => stepCounter(h.id, -1)}
                        aria-label={`Decrease ${h.name}`}
                        className="w-11 h-11 rounded flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437] transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepCounter(h.id, 1)}
                        aria-label={`Increase ${h.name}`}
                        className="w-11 h-11 rounded bg-[#1E449E] dark:bg-[#6B94FF] text-white dark:text-[#0E121E] flex items-center justify-center riso-stamp-btn"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ) : null}

                  {!h.completed && (
                    <button
                      type="button"
                      onClick={() => toggleShield(h.id)}
                      aria-label={`Toggle Streak Shield for ${h.name}`}
                      className={`px-3 min-h-[44px] rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                        h.shielded
                          ? "bg-[#B45309] border-[#B45309] text-white dark:bg-[#F5B942] dark:border-[#F5B942] dark:text-[#0E121E]"
                          : "bg-white dark:bg-[#161B2A] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE] hover:border-[#B45309]"
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>{h.shielded ? "Shielded" : "Shield"}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Status Feedback Caption */}
        <p className="px-1 pt-0.5 text-xs font-medium text-[#4A5568] dark:text-[#98A4BE]">
          {statusNote}
        </p>
      </div>

      {/* Bottom Progress & Carryover Bar */}
      <div className="px-4 sm:px-5 py-3 bg-[#F7FAFD] dark:bg-[#121726] border-t border-[#111524]/15 dark:border-[#F3F6FA]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold text-[#C53024] dark:text-[#F26457] whitespace-nowrap font-numeric">
              {completedCount}/{habits.length} done
            </span>
            <div className="w-20 h-2 rounded-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 overflow-hidden">
              <div
                className="w-full h-full bg-[#C53024] dark:bg-[#F26457] origin-left transition-transform duration-200 ease-out"
                style={{ transform: `scaleX(${pct / 100})` }}
              />
            </div>
          </div>

          <span className="w-px h-3.5 bg-[#111524]/15 dark:bg-[#F3F6FA]/15" />

          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#B45309] dark:text-[#F5B942] whitespace-nowrap font-numeric">
            <Shield className="w-3.5 h-3.5" />
            {shieldsRemaining}/2 shields
          </span>
        </div>

        <Link
          href="/register?from=demo"
          className="inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-[44px] text-xs font-mono font-bold text-[#1E449E] dark:text-[#6B94FF] hover:text-[#C53024] dark:hover:text-[#F26457] transition-colors whitespace-nowrap"
        >
          <span>Save demo in workspace</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
