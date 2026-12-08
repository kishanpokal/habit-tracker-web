"use client";

import Link from "next/link";
import {
  Shield,
  Timer,
  BookOpen,
  BarChart3,
  Award,
  Sun,
  Sunset,
  Moon,
  Clock,
  ArrowUpRight,
  Sparkles,
  Trophy,
} from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { Habit, HabitLogMap, TimeOfDay } from "./types";

interface CompanionRailProps {
  habits: Habit[];
  completedLogs: HabitLogMap;
  selectedDate: string;
  availableShields: number;
  weekPercent: number;
  activeRoutine: "all" | TimeOfDay;
  onSelectRoutine: (routine: "all" | TimeOfDay) => void;
  onOpenWeeklyReview: () => void;
}

const DAILY_QUOTES = [
  {
    text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    author: "Will Durant",
  },
  {
    text: "You do not rise to the level of your goals. You fall to the level of your systems.",
    author: "James Clear",
  },
  {
    text: "Small disciplines repeated with consistency every day lead to great achievements.",
    author: "John C. Maxwell",
  },
  {
    text: "Never miss twice. One slip is an accident; two is the start of a new habit.",
    author: "Ritualis Principle",
  },
  {
    text: "How we spend our days is, of course, how we spend our lives.",
    author: "Annie Dillard",
  },
];

const BLOCKS: {
  id: TimeOfDay;
  label: string;
  icon: typeof Sun;
  color: string;
}[] = [
  { id: "morning", label: "Morning", icon: Sun, color: "#E54837" },
  { id: "afternoon", label: "Afternoon", icon: Sunset, color: "#D99B26" },
  { id: "evening", label: "Evening", icon: Moon, color: "#A855F7" },
  { id: "anytime", label: "Anytime", icon: Clock, color: "#71717A" },
];

export default function CompanionRail({
  habits,
  completedLogs,
  selectedDate,
  availableShields,
  weekPercent,
  activeRoutine,
  onSelectRoutine,
  onOpenWeeklyReview,
}: CompanionRailProps) {
  const daySeed = Number(selectedDate.replace(/-/g, "")) || 0;
  const quote = DAILY_QUOTES[daySeed % DAILY_QUOTES.length];

  const populatedBlocks = BLOCKS.map((b) => {
    const items = habits.filter((h) => (h.timeOfDay || "anytime") === b.id);
    const done = items.filter((h) => completedLogs[h.id]?.has(selectedDate)).length;
    return { ...b, total: items.length, done };
  }).filter((b) => b.total > 0);

  return (
    <aside className="xl:col-span-4 space-y-4">
      {/* ━━━━━ DAILY RHYTHM BY TIME BLOCK ━━━━━ */}
      <SpotlightCard className="p-5" spotlightOpacity={0.07}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
              Daily Rhythm
            </span>
            <h2 className="text-base font-extrabold font-display text-[#141416] dark:text-[#FAFAFA] mt-0.5">
              Routine Breakdown
            </h2>
          </div>

          <button
            onClick={onOpenWeeklyReview}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] text-[11px] font-bold hover:bg-[#E54837]/15 transition-colors cursor-pointer font-numeric"
          >
            <Trophy className="w-3 h-3" />
            <span>{weekPercent}% wk</span>
          </button>
        </div>

        {populatedBlocks.length === 0 ? (
          <p className="text-xs text-[#71717A] py-2">
            Add habits to Morning, Afternoon, or Evening blocks to see your daily rhythm here.
          </p>
        ) : (
          <div className="space-y-2.5">
            {populatedBlocks.map((block) => {
              const Icon = block.icon;
              const pct = Math.round((block.done / block.total) * 100);
              const isAll = block.done >= block.total;
              const isSelected = activeRoutine === block.id;

              return (
                <button
                  key={block.id}
                  onClick={() => onSelectRoutine(isSelected ? "all" : block.id)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#141416]/[0.04] dark:bg-white/[0.06] border-[#E54837]/40 dark:border-[#FF5C4A]/40"
                      : "bg-[#FAF9F6] dark:bg-[#15151B] border-[#E2DFD7]/80 dark:border-[#24242C] hover:border-[#D4CFC4] dark:hover:border-[#32323C]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-xl flex items-center justify-center"
                        style={{
                          backgroundColor: `${block.color}18`,
                          color: block.color,
                        }}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA]">
                        {block.label}
                      </span>
                    </div>

                    <span
                      className={`text-[11px] font-extrabold font-numeric ${
                        isAll
                          ? "text-[#E54837] dark:text-[#FF5C4A]"
                          : "text-[#52525B] dark:text-[#A1A1AA]"
                      }`}
                    >
                      {block.done}/{block.total}
                    </span>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-[#ECEAE4] dark:bg-[#22222A] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: block.color,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </SpotlightCard>

      {/* ━━━━━ STREAK SHIELDS VAULT ━━━━━ */}
      <SpotlightCard accentColor="#D99B26" className="p-5 space-y-3.5" spotlightOpacity={0.09}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#D99B26]/14 dark:bg-[#F5B942]/15 border border-[#D99B26]/30 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center">
              <Shield className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
                Streak Shields
              </h3>
              <p className="text-[11px] text-[#71717A]">2 safeguards • Resets Monday</p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-[#D99B26]/12 dark:bg-[#F5B942]/15 text-xs font-black font-numeric text-[#D99B26] dark:text-[#F5B942]">
            {availableShields}/2
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[0, 1].map((idx) => {
            const active = idx < availableShields;
            return (
              <div
                key={idx}
                className={`relative py-2.5 px-3 rounded-2xl border text-center text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  active
                    ? "bg-gradient-to-br from-[#D99B26]/14 to-[#E54837]/10 border-[#D99B26]/35 text-[#B45309] dark:text-[#F5B942] shadow-xs"
                    : "bg-[#F5F4F0] dark:bg-[#16161C] border-[#E2DFD7] dark:border-[#24242C] text-[#71717A] opacity-75"
                }`}
              >
                <Shield className={`w-3.5 h-3.5 ${active ? "fill-current opacity-85" : ""}`} />
                <span>{active ? `Shield #${idx + 1}` : "Deployed"}</span>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-[#71717A] dark:text-[#8E8E98] leading-relaxed">
          Tap the <Shield className="w-3 h-3 inline text-[#D99B26] dark:text-[#F5B942] mx-0.5" />{" "}
          icon on any pending habit to freeze your streak on busy days.
        </p>
      </SpotlightCard>

      {/* ━━━━━ SANCTUARY SHORTCUTS (2×2 BENTO) ━━━━━ */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/focus" className="group">
          <SpotlightCard hoverLift accentColor="#E54837" className="p-4 h-full">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#E54837]/12 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Timer className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#E54837] dark:group-hover:text-[#FF5C4A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA]">Focus Timer</p>
            <p className="text-[11px] text-[#71717A] mt-0.5">25m deep sprint</p>
          </SpotlightCard>
        </Link>

        <Link href="/journal" className="group">
          <SpotlightCard hoverLift accentColor="#D99B26" className="p-4 h-full">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#D99B26]/12 dark:bg-[#F5B942]/15 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center group-hover:scale-105 transition-transform">
                <BookOpen className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#D99B26] dark:group-hover:text-[#F5B942] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA]">Daily Journal</p>
            <p className="text-[11px] text-[#71717A] mt-0.5">Codex reflection</p>
          </SpotlightCard>
        </Link>

        <Link href="/analytics" className="group">
          <SpotlightCard hoverLift accentColor="#E54837" className="p-4 h-full">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#141416]/8 dark:bg-white/10 text-[#141416] dark:text-[#FAFAFA] flex items-center justify-center group-hover:scale-105 transition-transform">
                <BarChart3 className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#E54837] dark:group-hover:text-[#FF5C4A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA]">Analytics</p>
            <p className="text-[11px] text-[#71717A] mt-0.5">Charts &amp; exports</p>
          </SpotlightCard>
        </Link>

        <Link href="/badges" className="group">
          <SpotlightCard hoverLift accentColor="#F5B942" className="p-4 h-full">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#D99B26]/12 dark:bg-[#F5B942]/15 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Award className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#D99B26] dark:group-hover:text-[#F5B942] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA]">Badges</p>
            <p className="text-[11px] text-[#71717A] mt-0.5">Milestone seals</p>
          </SpotlightCard>
        </Link>
      </div>

      {/* ━━━━━ EDITORIAL DAILY WISDOM ━━━━━ */}
      <SpotlightCard className="p-5" spotlightOpacity={0.05}>
        <div className="flex items-start gap-3">
          <div className="w-7 h-7 rounded-lg bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] flex items-center justify-center flex-shrink-0 mt-0.5">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="space-y-1.5">
            <p className="font-serif italic text-sm leading-relaxed text-[#141416] dark:text-[#EAEAEF]">
              &ldquo;{quote.text}&rdquo;
            </p>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#D99B26] dark:text-[#F5B942]">
              — {quote.author}
            </p>
          </div>
        </div>
      </SpotlightCard>
    </aside>
  );
}
