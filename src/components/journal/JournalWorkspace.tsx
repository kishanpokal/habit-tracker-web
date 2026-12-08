"use client";

import React, { useState } from "react";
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
  const [sheetCandle, setSheetCandle] = useState({ x: 300, y: 180, active: false });
  const activeMoodInfo = getMoodInfo(mood);
  const sprintMin = String(Math.floor(sprintSeconds / 60)).padStart(1, "0");
  const sprintSec = String(sprintSeconds % 60).padStart(2, "0");

  return (
    <div className="lg:col-span-8 space-y-4">
      {/* ━━━━━ 1. MOOD CHECK-IN STRIP ━━━━━ */}
      <SpotlightCard
        className="p-4 sm:p-5"
        accentColor={activeMoodInfo?.color || "#E54837"}
        spotlightOpacity={0.07}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
            How does today feel?
          </span>
          {activeMoodInfo ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E54837]/10 dark:bg-[#FF5C4A]/14 text-xs font-bold text-[#E54837] dark:text-[#FF5C4A]">
              <span>{activeMoodInfo.emoji}</span>
              <span>{activeMoodInfo.label}</span>
            </span>
          ) : (
            <span className="text-[11px] font-medium text-[#71717A]">Select a mood seal</span>
          )}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {MOODS.map((m) => {
            const active = normalizeMood(mood) === m.key;
            return (
              <motion.button
                key={m.key}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onSelectMood(m.key)}
                className={`relative py-2.5 px-2 rounded-2xl border text-center transition-colors flex flex-col items-center gap-1 cursor-pointer ${
                  active
                    ? "border-transparent text-white dark:text-[#09090B]"
                    : "bg-[#FAF9F6] dark:bg-[#15151B] border-[#E2DFD7] dark:border-[#24242C] text-[#52525B] dark:text-[#A1A1AA] hover:border-[#71717A]/50"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="journalMoodPill"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-2xl bg-[#141416] dark:bg-[#FAFAFA] shadow-md"
                  />
                )}
                <span className="relative z-10 text-xl leading-none">{m.emoji}</span>
                <span className="relative z-10 text-[10px] font-bold">{m.label}</span>
              </motion.button>
            );
          })}
        </div>
      </SpotlightCard>

      {/* ━━━━━ 2. GUIDED TEMPLATES + DAILY PROMPT ━━━━━ */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
        <SpotlightCard className="md:col-span-5 p-4 space-y-2.5" spotlightOpacity={0.05}>
          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A] block">
            Guided Frameworks
          </span>
          <div className="flex flex-wrap gap-1.5">
            {GUIDED_TEMPLATES.map((tpl) => {
              const Icon = tpl.icon;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onApplyTemplate(tpl.body)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#F5F4F0] dark:bg-[#191921] border border-[#E2DFD7] dark:border-[#26262F] hover:border-[#E54837]/45 hover:text-[#E54837] dark:hover:text-[#FF5C4A] text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Icon className="w-3 h-3" />
                  <span>{tpl.label}</span>
                </button>
              );
            })}
          </div>
        </SpotlightCard>

        <SpotlightCard
          className="md:col-span-7 p-4 flex items-start justify-between gap-3"
          accentColor="#D99B26"
          spotlightOpacity={0.07}
        >
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#D99B26] dark:text-[#F5B942] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Today&apos;s Reflection Prompt
            </span>
            <p className="text-xs font-serif italic text-[#141416] dark:text-[#FAFAFA] leading-relaxed">
              &ldquo;{WRITING_PROMPTS[promptIndex]}&rdquo;
            </p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              type="button"
              onClick={onInsertPrompt}
              className="px-2.5 py-1.5 rounded-xl bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/20 text-[11px] font-bold hover:brightness-110 cursor-pointer"
            >
              Use
            </button>
            <button
              type="button"
              onClick={onShufflePrompt}
              className="p-1.5 rounded-xl text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] hover:bg-[#F5F4F0] dark:hover:bg-[#1C1C24] transition-colors cursor-pointer"
              title="Shuffle prompt"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </SpotlightCard>
      </div>

      {/* ━━━━━ 3. TACTILE NOTEBOOK SHEET + 3-SECOND STAMP RECOIL ━━━━━ */}
      <motion.div
        animate={
          showCodexStamp
            ? {
                scale: [1, 0.984, 1.005, 1],
                y: [0, 4, -2, 0],
              }
            : { scale: 1, y: 0 }
        }
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="relative rounded-3xl border border-[#E2DFD7] dark:border-[#24242C] bg-white/95 dark:bg-[#111114]/95 shadow-[0_1px_2px_rgba(20,20,22,0.04),0_14px_34px_-16px_rgba(20,20,22,0.1)] dark:shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_20px_48px_-20px_rgba(0,0,0,0.85)] overflow-hidden"
      >
        {/* Physical Bookmark Ribbon */}
        <motion.button
          type="button"
          onClick={onToggleBookmark}
          animate={{ height: isBookmarked ? 48 : 28 }}
          whileHover={{ height: isBookmarked ? 52 : 36 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          className={`absolute top-0 right-8 z-20 w-6 rounded-b-md bg-gradient-to-b from-[#E54837] to-[#D99B26] text-white flex items-end justify-center pb-1.5 shadow-md cursor-pointer ${
            isBookmarked ? "opacity-100" : "opacity-75 hover:opacity-100"
          }`}
          title={isBookmarked ? "Starred Entry" : "Bookmark this entry"}
        >
          <Star className={`w-3 h-3 ${isBookmarked ? "fill-white" : ""}`} />
        </motion.button>

        {/* Studio Editor Toolbar */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#E2DFD7] dark:border-[#24242C] bg-[#FAF9F6] dark:bg-[#15151B] flex flex-wrap items-center justify-between gap-2 pr-16">
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Markdown Format Chips */}
            <div className="flex items-center gap-0.5 bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#26262F] rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => onInsertFormatting("**", "**")}
                className="p-1.5 rounded-lg hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26] transition-colors cursor-pointer"
                title="Bold"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onInsertFormatting("*", "*")}
                className="p-1.5 rounded-lg hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26] transition-colors cursor-pointer"
                title="Italic"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onInsertFormatting("- ")}
                className="p-1.5 rounded-lg hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26] transition-colors cursor-pointer"
                title="Bullet List"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onInsertFormatting("> ")}
                className="p-1.5 rounded-lg hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26] transition-colors cursor-pointer"
                title="Quote"
              >
                <Quote className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Font Nib Switcher */}
            <div className="flex items-center gap-0.5 bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#26262F] rounded-xl p-0.5">
              {(["serif", "typewriter", "handwriting", "mono"] as FontMode[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => onChangeFontMode(f)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold capitalize transition-colors cursor-pointer ${
                    fontMode === f
                      ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
                      : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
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
              className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#26262F] text-[10px] font-bold text-[#52525B] dark:text-[#A1A1AA] hover:border-[#71717A] transition-colors cursor-pointer"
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
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold font-numeric transition-all cursor-pointer ${
              sprintRunning
                ? "bg-[#E54837]/12 border-[#E54837]/40 text-[#E54837] dark:text-[#FF5C4A] shadow-xs"
                : "bg-white dark:bg-[#111114] border-[#E2DFD7] dark:border-[#26262F] text-[#52525B] dark:text-[#A1A1AA]"
            }`}
            title="3-Minute Focus Writing Sprint"
          >
            <Timer className="w-3 h-3" />
            <span>
              {sprintMin}:{sprintSec}
            </span>
            {sprintRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
        </div>

        {/* Paper Sheet with Warm Candlelight Spotlight */}
        <div
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setSheetCandle({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              active: true,
            });
          }}
          onMouseLeave={() => setSheetCandle((prev) => ({ ...prev, active: false }))}
          className="flex relative min-h-[370px]"
        >
          {/* Candlelight radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-10"
            style={{
              background: `radial-gradient(460px circle at ${sheetCandle.x}px ${sheetCandle.y}px, rgba(245,185,66,0.07), transparent 70%)`,
              opacity: sheetCandle.active ? 1 : 0,
            }}
          />

          {/* Left Margin Rule */}
          <div className="hidden sm:flex flex-col items-center pt-5 gap-6 w-11 border-r-2 border-[#E54837]/30 dark:border-[#FF5C4A]/25 bg-[#FAF9F6]/70 dark:bg-[#0D0D11] flex-shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E2DFD7] dark:bg-[#23232C] shadow-inner" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#E2DFD7] dark:bg-[#23232C] shadow-inner" />
          </div>

          <div className="flex-1 p-4 sm:p-6 relative z-20">
            <textarea
              ref={contentRef}
              value={content}
              onChange={(e) => onChangeContent(e.target.value)}
              placeholder="Write freely... Capture what moved you today, lessons learned, or clear out your mind."
              className={`w-full min-h-[330px] bg-transparent outline-none p-1 resize-none folio-recto-editor ${getPaperClass(
                paperMode
              )} ${getFontClass(
                fontMode
              )} placeholder:text-[#A1A1AA] dark:placeholder:text-[#52525B]`}
            />
            {isInkCuring && <div className="animate-ink-curing" />}
          </div>
        </div>

        {/* Word Goal Progress Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-[#E2DFD7] dark:border-[#24242C] bg-[#FAF9F6] dark:bg-[#15151B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-extrabold font-numeric text-[#141416] dark:text-[#FAFAFA]">
              {stats.words} / {DAILY_WORD_GOAL} words
            </span>
            <div className="w-32 h-2 rounded-full bg-[#ECEAE4] dark:bg-[#1E1E26] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E54837] to-[#F5B942] transition-all duration-300"
                style={{ width: `${stats.goalPct}%` }}
              />
            </div>
            {stats.words >= DAILY_WORD_GOAL && (
              <span className="text-[11px] font-bold text-[#D99B26] dark:text-[#F5B942]">
                Daily Goal Hit ✨
              </span>
            )}
            {hasExistingEntry && saveStatus !== "saved" && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ECEAE4] dark:bg-[#1E1E26] text-[#71717A]">
                <CheckCircle2 className="w-3 h-3 text-[#E54837] dark:text-[#FF5C4A]" />
                Archived
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#71717A] font-numeric">
            <span>{stats.readTime} min read</span>
            <span>•</span>
            <span>{stats.chars} chars</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline text-[10px] font-mono">⌘/Ctrl + S</span>
          </div>
        </div>

        {/* ━━━━━ CRAZY 3-SECOND STAMP OVERLAY ━━━━━ */}
        <CodexStampOverlay
          visible={showCodexStamp}
          pulseKey={stampPulseKey}
          date={selectedDate}
          wordCount={stats.words}
          moodEmoji={activeMoodInfo?.emoji}
          moodLabel={activeMoodInfo?.label}
          onDismiss={onDismissStamp}
        />
      </motion.div>

      {/* ━━━━━ 4. GRATITUDE + TAGS BENTO ROW ━━━━━ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SpotlightCard className="p-4 space-y-2.5" spotlightOpacity={0.05}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#71717A] uppercase tracking-[0.12em]">
              3 Things I&apos;m Grateful For
            </span>
            <button
              type="button"
              onClick={onQuickFillGratitude}
              className="text-[11px] font-bold text-[#E54837] dark:text-[#FF5C4A] hover:underline cursor-pointer"
            >
              + Fill 1-2-3
            </button>
          </div>
          <textarea
            value={gratitude}
            onChange={(e) => onChangeGratitude(e.target.value)}
            placeholder={"1. ...\n2. ...\n3. ..."}
            rows={3}
            className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] p-3 text-xs sm:text-sm outline-none focus:border-[#E54837] dark:focus:border-[#FF5C4A] resize-none font-serif italic"
          />
        </SpotlightCard>

        <SpotlightCard className="p-4 space-y-2.5" spotlightOpacity={0.05}>
          <span className="text-[10px] font-bold text-[#71717A] uppercase tracking-[0.12em] block">
            Entry Tags
          </span>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => onChangeTagInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), onAddTag())}
              placeholder="e.g. clarity, gratitude, wins"
              className="flex-1 rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] px-3 py-1.5 text-xs outline-none focus:border-[#E54837]"
            />
            <button
              type="button"
              onClick={onAddTag}
              className="px-3.5 py-1.5 bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] rounded-xl text-xs font-bold cursor-pointer hover:opacity-90"
            >
              Add
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1 min-h-[28px]">
            <AnimatePresence>
              {tags.map((t) => (
                <motion.span
                  key={t}
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] text-[11px] font-bold"
                >
                  #{t}
                  <button
                    type="button"
                    onClick={() => onRemoveTag(t)}
                    className="hover:opacity-70 cursor-pointer"
                    aria-label={`Remove ${t}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </SpotlightCard>
      </div>

      {/* ━━━━━ 5. SAVE & SEAL COMMAND BAR ━━━━━ */}
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          whileHover={{ scale: 1.008, y: -1 }}
          whileTap={{ scale: 0.985 }}
          onClick={onSave}
          disabled={saving}
          className="flex-1 py-3.5 px-5 bg-gradient-to-r from-[#E54837] via-[#D94F35] to-[#D99B26] hover:brightness-105 text-white font-extrabold font-display text-sm rounded-2xl shadow-lg shadow-[#E54837]/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
        </motion.button>

        {hasExistingEntry && (
          <button
            type="button"
            onClick={onDelete}
            className="p-3.5 rounded-2xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242C] text-[#71717A] hover:text-[#E54837] hover:border-[#E54837]/40 transition-colors cursor-pointer"
            title="Delete this entry"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
