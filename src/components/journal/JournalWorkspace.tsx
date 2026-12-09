"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bold,
  CheckCircle2,
  Italic,
  List,
  Pause,
  Play,
  Quote,
  RotateCcw,
  Sparkles,
  Stamp,
  Star,
  Timer,
  Trash2,
  X,
} from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import CodexStampOverlay from "./CodexStampOverlay";
import {
  DAILY_WORD_GOAL,
  FontMode,
  GUIDED_TEMPLATES,
  MOODS,
  PaperMode,
  WRITING_PROMPTS,
  getFontClass,
  getMoodInfo,
  getPaperClass,
  normalizeMood,
} from "./types";

interface JournalWorkspaceProps {
  selectedDate: string;
  mood: string;
  content: string;
  gratitude: string;
  tags: string[];
  tagInput: string;
  isBookmarked: boolean;
  saving: boolean;
  saveStatus: "idle" | "saved" | "error";
  hasExistingEntry: boolean;
  promptIndex: number;
  paperMode: PaperMode;
  fontMode: FontMode;
  sprintSeconds: number;
  sprintRunning: boolean;
  isInkCuring: boolean;
  showCodexStamp: boolean;
  stampPulseKey: number;
  stats: { words: number; chars: number; readTime: number; goalPct: number };
  contentRef: React.RefObject<HTMLTextAreaElement | null>;
  onSelectMood: (moodKey: string) => void;
  onChangeContent: (val: string) => void;
  onChangeGratitude: (val: string) => void;
  onChangeTagInput: (val: string) => void;
  onAddTag: () => void;
  onRemoveTag: (t: string) => void;
  onToggleBookmark: () => void;
  onInsertFormatting: (prefix: string, suffix?: string) => void;
  onInsertPrompt: () => void;
  onShufflePrompt: () => void;
  onApplyTemplate: (body: string) => void;
  onChangeFontMode: (f: FontMode) => void;
  onCyclePaperMode: () => void;
  onToggleSprint: () => void;
  onQuickFillGratitude: () => void;
  onSave: () => void;
  onDelete: () => void;
  onDismissStamp: () => void;
}

export default function JournalWorkspace({
  selectedDate,
  mood,
  content,
  gratitude,
  tags,
  tagInput,
  isBookmarked,
  saving,
  saveStatus,
  hasExistingEntry,
  promptIndex,
  paperMode,
  fontMode,
  sprintSeconds,
  sprintRunning,
  isInkCuring,
  showCodexStamp,
  stampPulseKey,
  stats,
  contentRef,
  onSelectMood,
  onChangeContent,
  onChangeGratitude,
  onChangeTagInput,
  onAddTag,
  onRemoveTag,
  onToggleBookmark,
  onInsertFormatting,
  onInsertPrompt,
  onShufflePrompt,
  onApplyTemplate,
  onChangeFontMode,
  onCyclePaperMode,
  onToggleSprint,
  onQuickFillGratitude,
  onSave,
  onDelete,
  onDismissStamp,
}: JournalWorkspaceProps) {
  const activeMoodInfo = getMoodInfo(mood);
  const ActiveMoodIcon = activeMoodInfo?.icon;
  const sprintMin = String(Math.floor(sprintSeconds / 60)).padStart(1, "0");
  const sprintSec = String(sprintSeconds % 60).padStart(2, "0");

  return (
    <div className="lg:col-span-8 space-y-4 min-w-0">
      {/* 1. Mood Check-In Strip */}
      <SpotlightCard className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
            How does today feel?
          </h2>
          {activeMoodInfo && ActiveMoodIcon ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 dark:border-[#6B94FF]/35 text-xs font-bold text-[#1E449E] dark:text-[#6B94FF]">
              <ActiveMoodIcon className="w-3.5 h-3.5" />
              <span>{activeMoodInfo.label}</span>
            </span>
          ) : (
            <span className="font-mono text-xs font-medium text-[#4A5568] dark:text-[#98A4BE]">
              Select a mood seal
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {MOODS.map((m) => {
            const active = normalizeMood(mood) === m.key;
            const MoodIcon = m.icon;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => onSelectMood(m.key)}
                className={`min-h-[56px] py-2.5 px-2 rounded-xl border text-center transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  active
                    ? "bg-[#111524] dark:bg-[#F3F6FA] border-[#111524] dark:border-[#F3F6FA] text-white dark:text-[#0E121E] shadow-[2px_2px_0px_#C53024] dark:shadow-[2px_2px_0px_#F26457]"
                    : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#4A5568] dark:text-[#98A4BE] hover:border-[#1E449E]/50 hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                }`}
              >
                <MoodIcon className="w-4 h-4" />
                <span className="text-[11px] font-bold">{m.label}</span>
              </button>
            );
          })}
        </div>
      </SpotlightCard>

      {/* 2. Guided Frameworks + Daily Prompt */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <SpotlightCard className="md:col-span-5 p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
            Guided Frameworks
          </h2>
          <div className="flex flex-wrap gap-2">
            {GUIDED_TEMPLATES.map((tpl) => {
              const Icon = tpl.icon;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onApplyTemplate(tpl.body)}
                  className="min-h-[44px] px-3 py-2 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 hover:border-[#1E449E] hover:text-[#1E449E] dark:hover:border-[#6B94FF] dark:hover:text-[#6B94FF] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-[#1E449E] dark:text-[#6B94FF]" />
                  <span>{tpl.label}</span>
                </button>
              );
            })}
          </div>
        </SpotlightCard>

        <SpotlightCard className="md:col-span-7 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <h2 className="text-sm font-extrabold font-display text-[#B45309] dark:text-[#F5B942] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 flex-shrink-0" />
              <span>Today&apos;s Reflection Prompt</span>
            </h2>
            <p className="text-xs sm:text-sm font-serif italic text-[#111524] dark:text-[#F3F6FA] leading-relaxed">
              &ldquo;{WRITING_PROMPTS[promptIndex]}&rdquo;
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0 self-end sm:self-start">
            <button
              type="button"
              onClick={onInsertPrompt}
              className="min-h-[44px] px-3 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/16 text-[#C53024] dark:text-[#F26457] border border-[#C53024]/30 dark:border-[#F26457]/35 text-xs font-bold hover:bg-[#C53024] hover:text-white dark:hover:bg-[#F26457] dark:hover:text-[#0E121E] transition-colors cursor-pointer"
            >
              Use
            </button>
            <button
              type="button"
              onClick={onShufflePrompt}
              aria-label="Shuffle reflection prompt"
              className="min-w-[44px] min-h-[44px] rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] hover:border-[#1E449E]/45 flex items-center justify-center transition-colors cursor-pointer"
              title="Shuffle prompt"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </SpotlightCard>
      </div>

      {/* 3. Tactile Editorial Notebook Sheet + 3-Second Stamp Recoil */}
      <motion.div
        animate={
          showCodexStamp
            ? {
                scale: [1, 0.986, 1.004, 1],
                y: [0, 4, -2, 0],
              }
            : { scale: 1, y: 0 }
        }
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="relative rounded-xl border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-white dark:bg-[#161B2A] shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] overflow-hidden"
      >
        {/* Physical Bookmark Ribbon (transform-only y offset, min 44x44 hit target) */}
        <button
          type="button"
          onClick={onToggleBookmark}
          aria-label={isBookmarked ? "Starred Entry" : "Bookmark this entry"}
          title={isBookmarked ? "Starred Entry" : "Bookmark this entry"}
          className="absolute top-0 right-3 z-20 min-w-[44px] min-h-[44px] flex items-start justify-center cursor-pointer"
        >
          <motion.span
            animate={{ y: isBookmarked ? 0 : -6 }}
            whileHover={{ y: isBookmarked ? 2 : -2 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            className={`w-7 h-10 rounded-b-lg border-x border-b flex items-end justify-center pb-1.5 transition-colors ${
              isBookmarked
                ? "bg-[#C53024] dark:bg-[#F26457] border-[#111524] text-white dark:text-[#0E121E]"
                : "bg-[#E9EFFC] dark:bg-[#1D2437] border-[#1E449E]/40 dark:border-[#6B94FF]/40 text-[#1E449E] dark:text-[#6B94FF]"
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isBookmarked ? "fill-current" : ""}`} />
          </motion.span>
        </button>

        {/* Studio Editor Toolbar */}
        <div className="px-3 sm:px-5 py-2.5 border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#121726] flex flex-wrap items-center justify-between gap-2 pr-14">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Markdown Format Chips */}
            <div className="flex items-center gap-0.5 bg-white dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => onInsertFormatting("**", "**")}
                aria-label="Bold"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-[#111524] dark:text-[#F3F6FA] hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437] transition-colors cursor-pointer"
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onInsertFormatting("*", "*")}
                aria-label="Italic"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-[#111524] dark:text-[#F3F6FA] hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437] transition-colors cursor-pointer"
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onInsertFormatting("- ")}
                aria-label="Bullet List"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-[#111524] dark:text-[#F3F6FA] hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437] transition-colors cursor-pointer"
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onInsertFormatting("> ")}
                aria-label="Quote"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-[#111524] dark:text-[#F3F6FA] hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437] transition-colors cursor-pointer"
                title="Quote"
              >
                <Quote className="w-4 h-4" />
              </button>
            </div>

            {/* Font Nib Switcher */}
            <div className="flex flex-wrap items-center gap-0.5 bg-white dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 rounded-lg p-0.5">
              {(["serif", "typewriter", "handwriting", "mono"] as FontMode[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => onChangeFontMode(f)}
                  className={`min-h-[44px] px-2.5 rounded-md text-xs font-bold capitalize transition-colors cursor-pointer ${
                    fontMode === f
                      ? "bg-[#111524] dark:bg-[#F3F6FA] text-white dark:text-[#0E121E]"
                      : "text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                  }`}
                >
                  {f === "handwriting" ? "Script" : f}
                </button>
              ))}
            </div>

            {/* Paper Surface Cycle */}
            <button
              type="button"
              onClick={onCyclePaperMode}
              className="min-h-[44px] px-3 rounded-lg bg-white dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] dark:hover:border-[#6B94FF] transition-colors cursor-pointer"
            >
              {paperMode === "ruled" && "Ruled Paper"}
              {paperMode === "dotgrid" && "Dot Grid"}
              {paperMode === "grid" && "Square Grid"}
              {paperMode === "blank" && "Blank Sheet"}
            </button>
          </div>

          {/* 3-Min Writing Sprint Timer */}
          <button
            type="button"
            onClick={onToggleSprint}
            className={`min-h-[44px] flex items-center gap-1.5 px-3 rounded-lg border font-mono text-xs font-bold font-numeric transition-colors cursor-pointer ${
              sprintRunning
                ? "bg-[#FDECEB] dark:bg-[#F26457]/16 border-[#C53024] dark:border-[#F26457] text-[#C53024] dark:text-[#F26457]"
                : "bg-white dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
            }`}
            title="3-Minute Focus Writing Sprint"
          >
            <Timer className="w-3.5 h-3.5" />
            <span>
              {sprintMin}:{sprintSec}
            </span>
            {sprintRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Pure Daylight / Inkwell Paper Sheet */}
        <div className="flex relative min-h-[370px] bg-white dark:bg-[#161B2A]">
          {/* Left Margin Guide */}
          <div className="hidden sm:flex flex-col items-center pt-6 gap-7 w-11 border-r border-[#C53024]/30 dark:border-[#F26457]/30 bg-[#F7FAFD] dark:bg-[#121726] flex-shrink-0">
            <span className="w-3 h-3 rounded-full bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/20 dark:border-[#F3F6FA]/20" />
            <span className="w-3 h-3 rounded-full bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/20 dark:border-[#F3F6FA]/20" />
          </div>

          <div className="flex-1 p-4 sm:p-6 relative z-10 min-w-0">
            <textarea
              ref={contentRef}
              value={content}
              onChange={(e) => onChangeContent(e.target.value)}
              placeholder="Write freely... Capture what moved you today, lessons learned, or clear out your mind."
              className={`w-full min-h-[330px] bg-transparent outline-none p-1 resize-none folio-recto-editor ${getPaperClass(
                paperMode
              )} ${getFontClass(
                fontMode
              )} placeholder:text-[#4A5568]/60 dark:placeholder:text-[#98A4BE]/60`}
            />
            {isInkCuring && <div className="animate-ink-curing" />}
          </div>
        </div>

        {/* Word Goal Progress Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#121726] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono text-xs font-extrabold font-numeric text-[#111524] dark:text-[#F3F6FA]">
              {stats.words} / {DAILY_WORD_GOAL} words
            </span>
            <div className="w-32 h-2 rounded-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 overflow-hidden">
              <div
                className="h-full w-full rounded-full bg-[#C53024] dark:bg-[#F26457] origin-left transition-transform duration-200"
                style={{ transform: `scaleX(${stats.goalPct / 100})` }}
              />
            </div>
            {stats.words >= DAILY_WORD_GOAL && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309] dark:text-[#F5B942]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Daily Goal Hit</span>
              </span>
            )}
            {hasExistingEntry && saveStatus !== "saved" && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Archived</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] font-numeric">
            <span>{stats.readTime} min read</span>
            <span>·</span>
            <span>{stats.chars} chars</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Ctrl/Cmd + S</span>
          </div>
        </div>

        {/* 3-Second Risograph Seal Stamp Overlay */}
        <CodexStampOverlay
          visible={showCodexStamp}
          pulseKey={stampPulseKey}
          date={selectedDate}
          wordCount={stats.words}
          moodKey={activeMoodInfo?.key}
          moodLabel={activeMoodInfo?.label}
          onDismiss={onDismissStamp}
        />
      </motion.div>

      {/* 4. Gratitude + Tags Bento Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SpotlightCard className="p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
              3 Things I&apos;m Grateful For
            </h2>
            <button
              type="button"
              onClick={onQuickFillGratitude}
              className="min-h-[44px] px-2 text-xs font-bold text-[#C53024] dark:text-[#F26457] hover:underline cursor-pointer"
            >
              + Fill 1-2-3
            </button>
          </div>
          <textarea
            value={gratitude}
            onChange={(e) => onChangeGratitude(e.target.value)}
            placeholder={"1. ...\n2. ...\n3. ..."}
            rows={3}
            className="w-full rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] p-3 text-base sm:text-sm text-[#111524] dark:text-[#F3F6FA] placeholder:text-[#4A5568]/60 dark:placeholder:text-[#98A4BE]/60 outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] resize-none font-serif"
          />
        </SpotlightCard>

        <SpotlightCard className="p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
            Entry Tags
          </h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => onChangeTagInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), onAddTag())}
              placeholder="e.g. clarity, gratitude, wins"
              className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] px-3 py-2 text-base sm:text-xs text-[#111524] dark:text-[#F3F6FA] placeholder:text-[#4A5568]/60 dark:placeholder:text-[#98A4BE]/60 outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
            />
            <button
              type="button"
              onClick={onAddTag}
              className="min-h-[44px] px-4 bg-[#1E449E] hover:bg-[#173680] dark:bg-[#6B94FF] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold cursor-pointer transition-colors"
            >
              Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1 min-h-[44px]">
            <AnimatePresence>
              {tags.map((t) => (
                <motion.span
                  key={t}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  className="inline-flex items-center min-h-[44px] pl-3 pr-0.5 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/25 dark:border-[#F26457]/30 text-[#C53024] dark:text-[#F26457] font-mono text-xs font-bold"
                >
                  <span>#{t}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveTag(t)}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md hover:bg-[#C53024]/10 dark:hover:bg-[#F26457]/15 cursor-pointer"
                    aria-label={`Remove ${t}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </SpotlightCard>
      </div>

      {/* 5. Save & Seal Command Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="riso-stamp-btn flex-1 min-h-[48px] py-3 px-5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] font-extrabold font-display text-sm rounded-xl border-2 border-[#111524] dark:border-[#F3F6FA]/25 shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white dark:border-[#0E121E]/30 dark:border-t-[#0E121E] rounded-full animate-spin" />
              <span>Sealing entry...</span>
            </>
          ) : saveStatus === "saved" ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Sealed in Codex!</span>
            </>
          ) : (
            <>
              <Stamp className="w-4 h-4" />
              <span>Save &amp; Seal Entry</span>
            </>
          )}
        </button>

        {hasExistingEntry && (
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete this entry"
            className="min-w-[48px] min-h-[48px] p-3 rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#4A5568] dark:text-[#98A4BE] hover:text-[#C53024] dark:hover:text-[#F26457] hover:border-[#C53024] dark:hover:border-[#F26457] flex items-center justify-center transition-colors cursor-pointer"
            title="Delete this entry"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
