"use client";

import { useState } from "react";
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
      {/* Hero Focal Print Plate */}
      <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight leading-[1.08] text-[#111524] dark:text-[#F3F6FA]">
                {selectedDate === today ? (
                  <>
                    Today&apos;s{" "}
                    <span className="text-[#C53024] dark:text-[#F26457]">Journal Page</span>
                  </>
                ) : (
                  <>
                    Archive:{" "}
                    <span className="text-[#1E449E] dark:text-[#6B94FF]">
                      {formattedDateString}
                    </span>
                  </>
                )}
              </h1>

              <span className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 dark:border-[#6B94FF]/35 font-mono text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] font-numeric">
                <PenLine className="w-3.5 h-3.5" />
                <span>
                  <AnimatedNumber value={entriesCount} /> entries ·{" "}
                  <AnimatedNumber value={totalWordsAllTime} /> words
                </span>
              </span>

              {selectedDate !== today && (
                <button
                  type="button"
                  onClick={() => onSelectDate(today)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/16 text-[#C53024] dark:text-[#F26457] border border-[#C53024]/30 dark:border-[#F26457]/35 text-xs font-bold hover:bg-[#C53024] hover:text-white dark:hover:bg-[#F26457] dark:hover:text-[#0E121E] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Jump to Today</span>
                </button>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
              Capture your unfiltered thoughts, mood, and daily gratitude, and seal each page into your archive.
            </p>
          </div>

          {/* Right Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Writing Streak Badge */}
            <div className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg bg-[#FEF3C7] dark:bg-[#F5B942]/16 border border-[#B45309]/35 dark:border-[#F5B942]/35 font-mono text-xs font-extrabold font-numeric text-[#B45309] dark:text-[#F5B942]">
              <Flame className="w-4 h-4" />
              <span>{streakDays}d streak</span>
            </div>

            {/* Key Audio Toggle */}
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundActive ? "Mute writing audio" : "Enable writing audio"}
              className={`inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                soundActive
                  ? "bg-[#FEF3C7] dark:bg-[#F5B942]/16 border-[#B45309] dark:border-[#F5B942] text-[#B45309] dark:text-[#F5B942]"
                  : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] hover:border-[#1E449E]/45"
              }`}
              title="Toggle pen & mechanical typewriter sound"
            >
              {soundActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{soundActive ? "Audio On" : "Audio"}</span>
            </button>

            {/* Open Fullscreen Zen Book Spread */}
            <button
              type="button"
              onClick={onOpenZenBook}
              className="riso-stamp-btn inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-xs font-bold shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Zen Book View</span>
            </button>

            {/* Day Stepper + Date Picker */}
            <div className="inline-flex items-center max-w-full bg-[#F7FAFD] dark:bg-[#0E121E] rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/14">
              <button
                type="button"
                onClick={() => onFlipDay(-1)}
                aria-label="Previous day"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-l-lg hover:bg-white dark:hover:bg-[#1D2437] text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors cursor-pointer"
                title="Previous day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 px-1.5 border-x border-[#111524]/12 dark:border-[#F3F6FA]/12 min-w-0">
                <Calendar className="w-3.5 h-3.5 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => onSelectDate(e.target.value)}
                  aria-label="Select journal date"
                  className="min-h-[44px] max-w-[132px] bg-transparent font-mono text-base sm:text-xs font-bold text-[#111524] dark:text-[#F3F6FA] outline-none cursor-pointer dark:[color-scheme:dark]"
                />
              </div>
              <button
                type="button"
                onClick={() => onFlipDay(1)}
                aria-label="Next day"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-r-lg hover:bg-white dark:hover:bg-[#1D2437] text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors cursor-pointer"
                title="Next day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 30-Day Writing Cadence Strip */}
      <SpotlightCard className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
              30-Day Writing Cadence
            </h2>
            <span className="font-mono text-xs font-semibold text-[#1E449E] dark:text-[#6B94FF] font-numeric">
              · {hitCount30d} goal days hit
            </span>
          </div>

          <span className="font-mono text-xs font-bold text-[#B45309] dark:text-[#F5B942] font-numeric">
            {hoveredDay
              ? `${new Date(hoveredDay.date + "T00:00:00").toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}: ${hoveredDay.words} words`
              : `Daily Goal: ${DAILY_WORD_GOAL} words`}
          </span>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-[repeat(15,minmax(0,1fr))] xl:grid-cols-[repeat(30,minmax(0,1fr))] gap-1.5">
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
                className={`min-h-[44px] rounded-lg transition-colors flex items-center justify-center font-mono text-[11px] font-bold font-numeric cursor-pointer ${
                  isHit
                    ? "bg-[#C53024] dark:bg-[#F26457] text-white dark:text-[#0E121E]"
                    : hasAny
                    ? "bg-[#FEF3C7] dark:bg-[#F5B942]/20 border border-[#B45309]/40 dark:border-[#F5B942]/45 text-[#B45309] dark:text-[#F5B942]"
                    : "bg-[#F7FAFD] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE] border border-[#111524]/15 dark:border-[#F3F6FA]/14 hover:border-[#1E449E] dark:hover:border-[#6B94FF]"
                } ${
                  isSelected
                    ? "ring-2 ring-offset-1 ring-[#1E449E] dark:ring-[#6B94FF] dark:ring-offset-[#161B2A]"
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
