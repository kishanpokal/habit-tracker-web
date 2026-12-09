"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Minimize2, Stamp, CheckCircle2 } from "lucide-react";
import CodexStampOverlay from "./CodexStampOverlay";
import {
  DAILY_WORD_GOAL,
  FontMode,
  MOODS,
  PaperMode,
  getFontClass,
  getMoodInfo,
  getPaperClass,
  normalizeMood,
} from "./types";

interface ZenBookModalProps {
  isOpen: boolean;
  selectedDate: string;
  formattedDateString: string;
  entriesCount: number;
  mood: string;
  content: string;
  gratitude: string;
  paperMode: PaperMode;
  fontMode: FontMode;
  saving: boolean;
  saveStatus: "idle" | "saved" | "error";
  isFlipping: boolean;
  isInkCuring: boolean;
  showCodexStamp: boolean;
  stampPulseKey: number;
  stats: { words: number; readTime: number };
  bookContentRef: React.RefObject<HTMLTextAreaElement | null>;
  onClose: () => void;
  onSave: () => void;
  onSelectMood: (m: string) => void;
  onChangeContent: (val: string) => void;
  onChangeGratitude: (val: string) => void;
  onFlipPage: (dir: -1 | 1) => void;
  onDismissStamp: () => void;
}

export default function ZenBookModal({
  isOpen,
  selectedDate,
  formattedDateString,
  entriesCount,
  mood,
  content,
  gratitude,
  paperMode,
  fontMode,
  saving,
  saveStatus,
  isFlipping,
  isInkCuring,
  showCodexStamp,
  stampPulseKey,
  stats,
  bookContentRef,
  onClose,
  onSave,
  onSelectMood,
  onChangeContent,
  onChangeGratitude,
  onFlipPage,
  onDismissStamp,
}: ZenBookModalProps) {
  const [mobileBookPage, setMobileBookPage] = useState<"left" | "right">("right");

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const activeMoodInfo = getMoodInfo(mood);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Zen Book View"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] flex flex-col p-3 sm:p-6 overflow-y-auto custom-scrollbar"
        >
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between pb-3 mb-3 border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 flex-wrap gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#C53024] dark:bg-[#F26457]" />
          <span className="font-display text-sm font-extrabold text-[#111524] dark:text-[#F3F6FA]">
            Zen Book View
          </span>
          <span className="hidden sm:inline font-mono text-xs font-semibold text-[#1E449E] dark:text-[#6B94FF]">
            {formattedDateString}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <span className="text-xs font-mono text-[#4A5568] dark:text-[#98A4BE] font-numeric">
            {stats.words} words
          </span>

          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="riso-stamp-btn inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-xs font-bold text-white dark:text-[#0E121E] shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] transition-colors cursor-pointer disabled:opacity-50"
          >
            {saveStatus === "saved" ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Sealed</span>
              </>
            ) : (
              <>
                <Stamp className="w-4 h-4" />
                <span>{saving ? "Sealing..." : "Save & Seal"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors cursor-pointer"
          >
            <Minimize2 className="w-4 h-4" />
            <span>Exit (Esc)</span>
          </button>
        </div>
      </div>

      {/* Mobile Page Toggle */}
      <div className="lg:hidden max-w-6xl w-full mx-auto flex items-center justify-center mb-3">
        <div className="flex items-center bg-white dark:bg-[#161B2A] p-1 rounded-xl border border-[#111524]/15 dark:border-[#F3F6FA]/14 text-xs font-bold gap-1">
          <button
            type="button"
            onClick={() => setMobileBookPage("left")}
            className={`min-h-[44px] px-3.5 rounded-lg cursor-pointer transition-colors ${
              mobileBookPage === "left"
                ? "bg-[#1E449E] dark:bg-[#6B94FF] text-white dark:text-[#0E121E]"
                : "text-[#4A5568] dark:text-[#98A4BE]"
            }`}
          >
            Mood &amp; Gratitude
          </button>
          <button
            type="button"
            onClick={() => setMobileBookPage("right")}
            className={`min-h-[44px] px-3.5 rounded-lg cursor-pointer transition-colors ${
              mobileBookPage === "right"
                ? "bg-[#C53024] dark:bg-[#F26457] text-white dark:text-[#0E121E]"
                : "text-[#4A5568] dark:text-[#98A4BE]"
            }`}
          >
            Writing Page
          </button>
        </div>
      </div>

      {/* Open Tome Spread */}
      <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col my-auto">
        <motion.div
          animate={
            showCodexStamp
              ? { scale: [1, 0.985, 1.005, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.4 }}
          className={`relative flex-1 flex flex-col rounded-xl border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#121726] folio-tome-spread p-2 transition-transform duration-300 ${
            isFlipping ? "scale-[0.99]" : ""
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 flex-1 rounded-lg overflow-hidden relative bg-white dark:bg-[#161B2A] text-[#111524] dark:text-[#F3F6FA]">
            <div className="hidden lg:block folio-spine-gutter" />

            {/* Left Page */}
            <div
              className={`p-5 sm:p-8 lg:pr-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#111524]/15 dark:border-[#F3F6FA]/14 ${
                mobileBookPage === "left" ? "flex" : "hidden lg:flex"
              }`}
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 font-mono text-xs text-[#4A5568] dark:text-[#98A4BE]">
                  <span className="font-bold text-[#1E449E] dark:text-[#6B94FF]">
                    PAGE 1 · CONTEXT
                  </span>
                  <span>{formattedDateString}</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {MOODS.map((m) => {
                    const active = normalizeMood(mood) === m.key;
                    const MoodIcon = m.icon;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => onSelectMood(m.key)}
                        className={`min-h-[52px] p-2.5 rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          active
                            ? "bg-[#111524] dark:bg-[#F3F6FA] border-[#111524] dark:border-[#F3F6FA] text-white dark:text-[#0E121E]"
                            : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#4A5568] dark:text-[#98A4BE] hover:border-[#1E449E]"
                        }`}
                      >
                        <MoodIcon className="w-4 h-4" />
                        <div className="text-[11px] font-bold">{m.label}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-display font-bold text-[#111524] dark:text-[#F3F6FA] block">
                    3 Gratitudes
                  </label>
                  <textarea
                    value={gratitude}
                    onChange={(e) => onChangeGratitude(e.target.value)}
                    rows={4}
                    placeholder={"1. ...\n2. ...\n3. ..."}
                    className="w-full bg-transparent outline-none p-2 text-sm text-[#111524] dark:text-[#F3F6FA] placeholder:text-[#4A5568]/60 dark:placeholder:text-[#98A4BE]/60 font-serif paper-mode-ruled folio-recto-editor resize-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between text-xs font-mono text-[#4A5568] dark:text-[#98A4BE] relative">
                <button
                  type="button"
                  onClick={() => onFlipPage(-1)}
                  className="min-h-[44px] px-2 hover:text-[#1E449E] dark:hover:text-[#6B94FF] flex items-center gap-1 font-bold cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> PREV DAY
                </button>
                <span>ENTRY #{String(entriesCount + 1).padStart(3, "0")}</span>
                <div
                  onClick={() => onFlipPage(-1)}
                  className="page-corner-curl-left"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Right Page */}
            <div
              className={`p-5 sm:p-8 lg:pl-10 flex flex-col relative overflow-hidden ${
                mobileBookPage === "right" ? "flex" : "hidden lg:flex"
              }`}
            >
              <div className="relative z-20 flex items-center justify-between pb-3 mb-2 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 font-mono text-xs text-[#4A5568] dark:text-[#98A4BE]">
                <span className="font-bold text-[#C53024] dark:text-[#F26457]">
                  PAGE 2 · FREE WRITE
                </span>
                <span className="font-numeric">
                  {stats.words} / {DAILY_WORD_GOAL} words
                </span>
              </div>

              <div className="relative flex-1 flex flex-col border-l border-[#C53024]/30 dark:border-[#F26457]/30 pl-4 z-20">
                <textarea
                  ref={bookContentRef}
                  autoFocus
                  value={content}
                  onChange={(e) => onChangeContent(e.target.value)}
                  placeholder="Write without distractions..."
                  className={`w-full flex-1 min-h-[280px] bg-transparent outline-none p-1 resize-none folio-recto-editor ${getPaperClass(
                    paperMode
                  )} ${getFontClass(fontMode)} placeholder:text-[#4A5568]/60 dark:placeholder:text-[#98A4BE]/60`}
                />
                {isInkCuring && <div className="animate-ink-curing" />}
              </div>

              <div className="relative z-20 pt-3 mt-2 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
                <span>{stats.readTime} min read</span>
                <button
                  type="button"
                  onClick={() => onFlipPage(1)}
                  className="min-h-[44px] px-2 hover:text-[#C53024] dark:hover:text-[#F26457] transition-colors flex items-center gap-1 font-bold cursor-pointer"
                >
                  NEXT DAY <ChevronRight className="w-4 h-4" />
                </button>
                <div
                  onClick={() => onFlipPage(1)}
                  className="page-corner-curl-right"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* 3-Second Risograph Seal Stamp Overlay on Zen Book Spread */}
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
      </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
