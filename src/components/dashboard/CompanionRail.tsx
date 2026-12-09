"use client";

import Link from "next/link";
import { Shield, Trophy, Timer, BookOpen, BarChart3, Award, ArrowUpRight } from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { Habit, HabitLogMap, MAX_WEEKLY_SHIELDS, QUOTES, formatDate } from "./types";

interface CompanionRailProps {
  habits: Habit[];
  completedLogs: HabitLogMap;
  frozenLogs: HabitLogMap;
  weekDates: string[];
  selectedDate: string;
  today: string;
  availableShields: number;
  weekPercent: number;
  onToggleStreakFreeze: (habitId: string, date: string) => void;
  onOpenWeeklyReview: () => void;
}

export default function CompanionRail({
  habits,
  completedLogs,
  frozenLogs,
  weekDates,
  selectedDate,
  today,
  availableShields,
  weekPercent,
  onToggleStreakFreeze,
  onOpenWeeklyReview,
}: CompanionRailProps) {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const quote = QUOTES[dayOfYear % QUOTES.length];

  const protectableHabits = habits.filter(
    (h) => selectedDate <= today && !completedLogs[h.id]?.has(selectedDate)
  );

  const weeklyHabits = habits.slice(0, 6).map((h) => {
    const done = weekDates.filter((d) => completedLogs[h.id]?.has(d)).length;
    return {
      ...h,
      done,
      pct: Math.round((done / 7) * 100),
    };
  });

  return (
    <aside className="space-y-4">
      {/* Streak Shields Module */}
      <SpotlightCard className="p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#FEF3C7] dark:bg-[#F5B942]/15 border border-[#B45309]/30 text-[#B45309] dark:text-[#F5B942] flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                Streak Shields
              </h2>
              <p className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                Resets weekly on Monday
              </p>
            </div>
          </div>

          <span className="font-mono text-sm font-bold text-[#B45309] dark:text-[#F5B942]">
            {availableShields}/{MAX_WEEKLY_SHIELDS}
          </span>
        </div>

        {protectableHabits.length > 0 ? (
          <div className="pt-2 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 space-y-2">
            <span className="font-mono text-[11px] font-semibold text-[#4A5568] dark:text-[#98A4BE] block">
              Protect {selectedDate === today ? "today" : formatDate(selectedDate)}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {protectableHabits.slice(0, 4).map((h) => {
                const isFrozen = !!frozenLogs[h.id]?.has(selectedDate);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onToggleStreakFreeze(h.id, selectedDate)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors max-w-full min-h-[36px] ${
                      isFrozen
                        ? "bg-[#B45309] border-[#B45309] text-white"
                        : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#111524] dark:text-[#F3F6FA] hover:border-[#B45309]"
                    }`}
                  >
                    <Shield className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{h.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
            All scheduled habits for this day are stamped. Apply shields anytime from Today, Week Grid, or Month view.
          </p>
        )}
      </SpotlightCard>

      {/* Weekly Pulse Tracker */}
      <SpotlightCard className="p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
            Weekly Pulse
          </h2>
          <button
            type="button"
            onClick={onOpenWeeklyReview}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] font-mono text-xs font-bold hover:bg-[#1E449E] hover:text-white transition-colors"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>{weekPercent}% Scorecard</span>
          </button>
        </div>

        {weeklyHabits.length === 0 ? (
          <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
            Add a habit to inspect your 7-day consistency bars here.
          </p>
        ) : (
          <div className="space-y-2.5">
            {weeklyHabits.map((h) => {
              const color = h.color || "#C53024";
              return (
                <div
                  key={h.id}
                  className="p-2.5 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/10 dark:border-[#F3F6FA]/10 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                      {h.name}
                    </span>
                    <span className="font-mono font-bold text-[#4A5568] dark:text-[#98A4BE] flex-shrink-0">
                      {h.done}/7
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 overflow-hidden">
                    <div
                      className="w-full h-full origin-left transition-transform duration-200"
                      style={{
                        backgroundColor: color,
                        transform: `scaleX(${h.pct / 100})`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SpotlightCard>

      {/* Studio Shortcuts (2x2 Grid) */}
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { href: "/focus", label: "Focus Timer", sub: "25m sprints", icon: Timer },
          { href: "/journal", label: "Codex Journal", sub: "Ruled notes", icon: BookOpen },
          { href: "/analytics", label: "Telemetry", sub: "13 charts", icon: BarChart3 },
          { href: "/badges", label: "Badge Vault", sub: "75 milestones", icon: Award },
        ].map((link) => {
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} className="group block">
              <SpotlightCard hoverLift className="p-3.5 h-full">
                <div className="flex items-center justify-between mb-2">
                  <span className="w-8 h-8 rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] text-[#1E449E] dark:text-[#6B94FF] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#4A5568] group-hover:text-[#C53024] transition-colors" />
                </div>
                <p className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA]">
                  {link.label}
                </p>
                <p className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                  {link.sub}
                </p>
              </SpotlightCard>
            </Link>
          );
        })}
      </div>

      {/* Studio Field Note */}
      <SpotlightCard className="p-4">
        <p className="font-serif italic text-sm leading-relaxed text-[#111524] dark:text-[#F3F6FA]">
          &ldquo;{quote.text}&rdquo;
        </p>
        <p className="font-mono text-xs font-semibold text-[#1E449E] dark:text-[#6B94FF] mt-2">
          {quote.author}
        </p>
      </SpotlightCard>
    </aside>
  );
}
