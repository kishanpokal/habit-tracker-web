"use client";

import { motion } from "framer-motion";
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
import SpotlightCard from "@/components/dashboard/SpotlightCard";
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
      {/* ━━━━━ HERO COMMAND CENTER ━━━━━ */}
      <SpotlightCard className="p-5 sm:p-7 relative" spotlightOpacity={0.09}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 w-80 h-80 rounded-full blur-3xl opacity-22 dark:opacity-28 bg-gradient-to-br from-[#FF5C4A] via-[#F5B942] to-transparent"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left 8 cols: Identity & Actions */}
          <div className="lg:col-span-8 space-y-3.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F4F0] dark:bg-[#191920] border border-[#E2DFD7] dark:border-[#26262F]">
              <Sparkles className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A]" />
              <span className="text-[11px] font-bold text-[#141416] dark:text-[#FAFAFA]">
                The 3-Step Manifestation System
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-extrabold font-display tracking-tight leading-[1.08] text-[#141416] dark:text-[#FAFAFA]">
              Manifestation <span className="text-gradient-brand">Sanctuary</span>
            </h1>

            <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] max-w-xl leading-relaxed">
              Clarify what you desire, feel it with calm certainty for 30 seconds a day, and anchor it
              with one small daily action. No complex rituals — just focused intention and steady habits.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={onOpenWizard}
                className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-xl bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white text-xs font-extrabold shadow-md shadow-[#E54837]/20 hover:brightness-105 transition-all cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                <span>Start in 60s (Quickstart Wizard)</span>
              </motion.button>

              <button
                onClick={onOpenGuide}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#16161C] border border-[#E2DFD7] dark:border-[#26262F] hover:border-[#D99B26]/50 text-xs font-bold text-[#141416] dark:text-[#FAFAFA] transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#D99B26] dark:text-[#F5B942]" />
                <span>Why It&apos;s Easy (101 Guide)</span>
              </button>

              <button
                onClick={onToggleAudio}
                title={isMuted ? "Unmute sound effects" : "Mute sound effects"}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  !isMuted
                    ? "bg-[#D99B26]/12 border-[#D99B26]/30 text-[#B45309] dark:text-[#F5B942]"
                    : "bg-[#FAF9F6] dark:bg-[#16161C] border-[#E2DFD7] dark:border-[#26262F] text-[#71717A]"
                }`}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{isMuted ? "Muted" : "Sound On"}</span>
              </button>
            </div>
          </div>

          {/* Right 4 cols: Alignment Telemetry Dock */}
          <div className="lg:col-span-4 rounded-2xl bg-[#FAF9F6] dark:bg-[#15151B] border border-[#E2DFD7] dark:border-[#26262F] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                  Today&apos;s Alignment
                </span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <AnimatedNumber
                    value={stats.completedTechniques}
                    className="text-2xl sm:text-3xl font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]"
                  />
                  <span className="text-xs font-bold text-[#71717A]">/ 5 rituals</span>
                </div>
              </div>

              <div className="relative w-16 h-16 flex-shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5.5"
                    className="text-[#ECEAE4] dark:text-[#23232C]"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="url(#manifestAlignGrad)"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700 ease-out"
                  />
                  <defs>
                    <linearGradient id="manifestAlignGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FF5C4A" />
                      <stop offset="100%" stopColor="#F5B942" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[11px] font-extrabold font-numeric text-[#E54837] dark:text-[#FF5C4A]">
                    {Math.round(alignmentRate * 100)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#E2DFD7]/80 dark:border-[#24242C]">
              <div className="p-2.5 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7]/80 dark:border-[#24242C]">
                <span className="text-[10px] font-bold text-[#71717A] block">Spoken Reps</span>
                <AnimatedNumber
                  value={stats.totalPractices}
                  className="text-base font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]"
                />
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7]/80 dark:border-[#24242C]">
                <span className="text-[10px] font-bold text-[#71717A] flex items-center gap-1">
                  <Flame className="w-3 h-3 text-[#D99B26] dark:text-[#F5B942]" />
                  Proofs
                </span>
                <AnimatedNumber
                  value={stats.totalProofs}
                  className="text-base font-extrabold font-display text-[#D99B26] dark:text-[#F5B942]"
                />
              </div>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* ━━━━━ ANIMATED TAB NAVIGATION ━━━━━ */}
      <SpotlightCard className="p-1.5" spotlightOpacity={0.04}>
        <div className="flex gap-1.5 overflow-x-auto custom-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => onSelectTab(tab.key)}
                className={`relative flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "text-white dark:text-[#09090B]"
                    : "text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="manifestNavPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-2xl bg-[#141416] dark:bg-[#FAFAFA] shadow-sm"
                  />
                )}
                <Icon
                  className={`w-3.5 h-3.5 relative z-10 ${
                    isActive ? "text-[#FF5C4A] dark:text-[#E54837]" : ""
                  }`}
                />
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold font-numeric leading-none ${
                    isActive
                      ? "bg-white/18 dark:bg-black/12 text-white dark:text-[#09090B]"
                      : "bg-[#ECEAE4] dark:bg-[#1E1E26] text-[#71717A]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </SpotlightCard>
    </div>
  );
}
