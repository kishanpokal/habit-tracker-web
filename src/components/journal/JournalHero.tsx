"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Flame,
  PenLine,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import AnimatedNumber from "@/components/dashboard/AnimatedNumber";
import { DAILY_WORD_GOAL } from "./types";

interface JournalHeroProps {
  selectedDate: string;
  today: string;
  formattedDateString: string;
  entriesCount: number;
  totalWordsAllTime: number;
  streakDays: number;
  soundActive: boolean;
  last30Days: string[];
  entryWordMap: Record<string, { words: number; mood?: string }>;
  onToggleSound: () => void;
  onOpenZenBook: () => void;
  onSelectDate: (date: string) => void;
  onFlipDay: (dir: -1 | 1) => void;
}

export default function JournalHero({
  selectedDate,
  today,
  formattedDateString,
  entriesCount,
  totalWordsAllTime,
  streakDays,
  soundActive,
  last30Days,
  entryWordMap,
  onToggleSound,
  onOpenZenBook,
  onSelectDate,
  onFlipDay,
}: JournalHeroProps) {
  const [hoveredDay, setHoveredDay] = useState<{ date: string; words: number } | null>(null);
  const hitCount30d = last30Days.filter((d) => (entryWordMap[d]?.words || 0) >= DAILY_WORD_GOAL).length;

  return (
    <div className="space-y-4">
      {/* ━━━━━ HERO STUDIO HEADER ━━━━━ */}
      <SpotlightCard className="p-5 sm:p-7 relative" spotlightOpacity={0.08}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20 dark:opacity-25 bg-gradient-to-br from-[#FF5C4A] via-[#F5B942] to-transparent"
        />

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-1 rounded-2xl sm:rounded-full bg-[#F5F4F0] dark:bg-[#191920] border border-[#E2DFD7] dark:border-[#26262F]">
              <PenLine className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A]" />
              <span className="text-[11px] font-bold text-[#141416] dark:text-[#FAFAFA]">
                Codex Ritualis Studio
              </span>
              <span className="text-[#D4D4D8] dark:text-[#3F3F46]">•</span>
              <span className="text-[11px] font-semibold text-[#71717A] dark:text-[#A1A1AA] font-numeric">
                <AnimatedNumber value={entriesCount} /> entries ·{" "}
                <AnimatedNumber value={totalWordsAllTime} /> words
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold font-display tracking-tight leading-[1.1] text-[#141416] dark:text-[#FAFAFA]">
                {selectedDate === today ? (
                  <>
                    Today&apos;s <span className="text-gradient-brand">Journal Page</span>
                  </>
                ) : (
                  <>
                    Archive:{" "}
                    <span className="text-gradient-brand">{formattedDateString}</span>
                  </>
                )}
              </h1>

              {selectedDate !== today && (
                <button
                  type="button"
                  onClick={() => onSelectDate(today)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/20 hover:bg-[#E54837]/15 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Jump to Today</span>
                </button>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA]">
              Capture your unfiltered thoughts, mood, and daily gratitude — seal each page into your archive.
            </p>
          </div>

          {/* Right Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Writing Streak Pill */}
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E54837]/10 dark:bg-[#FF5C4A]/14 border border-[#E54837]/25 text-xs font-extrabold font-numeric text-[#E54837] dark:text-[#FF5C4A]">
              <Flame className="w-4 h-4 fill-current" />
              <span>{streakDays}d streak</span>
            </div>

            {/* Key Audio Toggle */}
            <button
              type="button"
              onClick={onToggleSound}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                soundActive
                  ? "bg-[#D99B26]/15 border-[#D99B26]/40 text-[#B45309] dark:text-[#F5B942]"
                  : "bg-[#FAF9F6] dark:bg-[#16161C] border-[#E2DFD7] dark:border-[#26262F] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
              }`}
              title="Toggle pen & mechanical typewriter sound"
            >
              {soundActive ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{soundActive ? "Audio On" : "Audio"}</span>
            </button>

            {/* Open Fullscreen Zen Book Spread */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={onOpenZenBook}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] text-xs font-bold shadow-sm hover:opacity-90 transition-all cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#FF5C4A] dark:text-[#E54837]" />
              <span>Zen Book View</span>
            </motion.button>

            {/* Day Stepper + Date Picker */}
            <div className="inline-flex items-center bg-[#FAF9F6] dark:bg-[#16161C] p-1 rounded-xl border border-[#E2DFD7] dark:border-[#26262F]">
              <button
                type="button"
                onClick={() => onFlipDay(-1)}
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#24242E] text-[#52525B] dark:text-[#A1A1AA] transition-colors cursor-pointer"
                title="Previous day"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center gap-1.5 px-2">
                <Calendar className="w-3.5 h-3.5 text-[#71717A]" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => onSelectDate(e.target.value)}
                  className="bg-transparent text-xs font-bold outline-none cursor-pointer dark:[color-scheme:dark]"
                />
              </div>
              <button
                type="button"
                onClick={() => onFlipDay(1)}
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#24242E] text-[#52525B] dark:text-[#A1A1AA] transition-colors cursor-pointer"
                title="Next day"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* ━━━━━ 30-DAY WRITING STREAK CHAIN STRIP ━━━━━ */}
      <SpotlightCard className="p-4 sm:p-5" spotlightOpacity={0.05}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
              30-Day Writing Cadence
            </span>
            <span className="text-[11px] font-bold text-[#141416] dark:text-[#FAFAFA] font-numeric">
              • {hitCount30d} goal days hit
            </span>
          </div>

          <span className="text-[11px] font-bold text-[#D99B26] dark:text-[#F5B942] font-numeric">
            {hoveredDay
              ? `${new Date(hoveredDay.date + "T00:00:00").toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}: ${hoveredDay.words} words`
              : `Daily Goal: ${DAILY_WORD_GOAL} words`}
          </span>
        </div>

        <div className="grid grid-cols-[repeat(10,minmax(0,1fr))] sm:grid-cols-[repeat(15,minmax(0,1fr))] md:grid-cols-[repeat(30,minmax(0,1fr))] gap-1.5">
          {last30Days.map((dStr) => {
            const info = entryWordMap[dStr];
            const words = info?.words || 0;
            const isSelected = dStr === selectedDate;
            const isHit = words >= DAILY_WORD_GOAL;
            const hasAny = words > 0;

            return (
              <button
                key={dStr}
                type="button"
                onClick={() => onSelectDate(dStr)}
                onMouseEnter={() => setHoveredDay({ date: dStr, words })}
                onMouseLeave={() => setHoveredDay(null)}
                title={`${dStr}: ${words} words`}
                className={`h-7 rounded-lg transition-all hover:scale-110 flex items-center justify-center text-[9px] font-extrabold font-numeric cursor-pointer ${
                  isHit
                    ? "bg-[#E54837] dark:bg-[#FF5C4A] text-white shadow-xs"
                    : hasAny
                    ? "bg-[#D99B26]/75 dark:bg-[#F5B942]/80 text-[#141416]"
                    : "bg-[#ECEAE4] dark:bg-[#191921] text-[#71717A] border border-[#E2DFD7]/80 dark:border-[#26262F] hover:border-[#71717A]"
                } ${
                  isSelected
                    ? "ring-2 ring-offset-1 ring-[#141416] dark:ring-[#FAFAFA] dark:ring-offset-[#111114]"
                    : ""
                }`}
              >
                {new Date(dStr + "T00:00:00").getDate()}
              </button>
            );
          })}
        </div>
      </SpotlightCard>
    </div>
  );
}
