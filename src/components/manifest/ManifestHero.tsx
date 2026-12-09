"use client";

import {
  BookOpen,
  Flame,
  Heart,
  PenTool,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import AnimatedNumber from "@/components/dashboard/AnimatedNumber";
import { ManifestTab } from "./types";

interface ManifestHeroProps {
  activeTab: ManifestTab;
  onSelectTab: (tab: ManifestTab) => void;
  isMuted: boolean;
  onToggleAudio: () => void;
  onOpenWizard: () => void;
  onOpenGuide: () => void;
  stats: {
    completedTechniques: number;
    totalPractices: number;
    totalProofs: number;
  };
  counts: {
    affirmations: number;
    scripts: number;
    vision: number;
    gratitude: number;
    ritual369: string;
  };
}

export default function ManifestHero({
  activeTab,
  onSelectTab,
  isMuted,
  onToggleAudio,
  onOpenWizard,
  onOpenGuide,
  stats,
  counts,
}: ManifestHeroProps) {
  const alignmentRate = Math.min(1, stats.completedTechniques / 5);
  const ringCircumference = 2 * Math.PI * 26;
  const ringOffset = ringCircumference - ringCircumference * alignmentRate;

  const tabs: {
    key: ManifestTab;
    label: string;
    icon: typeof Sparkles;
    count: number | string;
  }[] = [
    { key: "affirmations", label: "Affirmations", icon: Sparkles, count: counts.affirmations },
    { key: "scripting", label: "Future Scripting", icon: PenTool, count: counts.scripts },
    { key: "vision", label: "Vision Board", icon: Target, count: counts.vision },
    { key: "gratitude", label: "Gratitude & Proofs", icon: Heart, count: counts.gratitude },
    { key: "369", label: "3-6-9 Ritual", icon: Zap, count: counts.ritual369 },
  ];

  return (
    <div className="space-y-4">
      {/* Hero Print Plate */}
      <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left 8 cols: Identity & Studio Actions */}
          <div className="lg:col-span-8 space-y-3.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-[#111524] dark:text-[#F3F6FA]">
                Manifestation <span className="text-[#1E449E] dark:text-[#6B94FF]">Sanctuary</span>
              </h1>
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 dark:border-[#6B94FF]/35 text-[#1E449E] dark:text-[#6B94FF]">
                3-Step System
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-xl leading-relaxed">
              Clarify what you desire, anchor it through a quiet daily pause, and back it
              with one small daily action. No complex rituals. Just focused intention and steady habits.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenWizard}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                <span>Open Quickstart Wizard</span>
              </button>

              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/20 dark:border-[#F3F6FA]/20 hover:border-[#1E449E] dark:hover:border-[#6B94FF] text-xs sm:text-sm font-bold text-[#111524] dark:text-[#F3F6FA] transition-colors min-h-[44px] cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
                <span>Why It&apos;s Easy (101 Guide)</span>
              </button>

              <button
                type="button"
                onClick={onToggleAudio}
                title={isMuted ? "Unmute sound effects" : "Mute sound effects"}
                aria-label={isMuted ? "Unmute sound effects" : "Mute sound effects"}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-xs font-bold transition-colors min-h-[44px] min-w-[44px] cursor-pointer ${
                  !isMuted
                    ? "bg-[#FEF3C7] dark:bg-[#F5B942]/15 border-[#B45309]/35 dark:border-[#F5B942]/40 text-[#B45309] dark:text-[#F5B942]"
                    : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/18 dark:border-[#F3F6FA]/18 text-[#4A5568] dark:text-[#98A4BE]"
                }`}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span className="hidden sm:inline">{isMuted ? "Muted" : "Sound On"}</span>
              </button>
            </div>
          </div>

          {/* Right 4 cols: Alignment Telemetry Plate */}
          <div className="lg:col-span-4 rounded-xl bg-[#F7FAFD] dark:bg-[#121726] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-4 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] block">
                  Today&apos;s Alignment
                </span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <AnimatedNumber
                    value={stats.completedTechniques}
                    className="text-2xl sm:text-3xl font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]"
                  />
                  <span className="font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
                    / 5 rituals
                  </span>
                </div>
              </div>

              <div className="relative w-16 h-16 flex-shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5.5"
                    className="text-[#111524]/10 dark:text-[#F3F6FA]/12"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="text-[#1E449E] dark:text-[#6B94FF] transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[11px] font-bold font-mono font-numeric text-[#1E449E] dark:text-[#6B94FF]">
                    {Math.round(alignmentRate * 100)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12">
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/12 dark:border-[#F3F6FA]/12">
                <span className="font-mono text-[11px] font-medium text-[#4A5568] dark:text-[#98A4BE] block">
                  Spoken Reps
                </span>
                <AnimatedNumber
                  value={stats.totalPractices}
                  className="text-lg font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]"
                />
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/12 dark:border-[#F3F6FA]/12">
                <span className="font-mono text-[11px] font-medium text-[#4A5568] dark:text-[#98A4BE] flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F5B942]" />
                  <span>Proofs</span>
                </span>
                <AnimatedNumber
                  value={stats.totalProofs}
                  className="text-lg font-extrabold font-display text-[#B45309] dark:text-[#F5B942]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Tab Register Bar */}
      <nav
        aria-label="Manifestation studio modules"
        className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-1.5"
      >
        <div className="flex gap-1.5 overflow-x-auto custom-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onSelectTab(tab.key)}
                className={`flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap min-h-[44px] riso-stamp-btn cursor-pointer ${
                  isActive
                    ? "bg-[#1E449E] text-white dark:bg-[#6B94FF] dark:text-[#0E121E] shadow-[2px_2px_0px_#111524]"
                    : "text-[#4A5568] dark:text-[#98A4BE] hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded font-mono text-[11px] font-bold font-numeric leading-none ${
                    isActive
                      ? "bg-white/20 dark:bg-[#0E121E]/18 text-white dark:text-[#0E121E]"
                      : "bg-[#EEF3F8] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE] border border-[#111524]/12 dark:border-[#F3F6FA]/12"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
