"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Minimize2, Stamp, CheckCircle2 } from "lucide-react";
import CodexStampOverlay from "./CodexStampOverlay";
import {
  DAILY_WORD_GOAL,
  FontMode,
  MOODS,
  PaperMode,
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
  const [candlePos, setCandlePos] = useState({ x: 320, y: 220 });

  if (!isOpen) return null;

  const activeMoodInfo = getMoodInfo(mood);

  return (
    <div className="fixed inset-0 z-50 bg-[#09090B]/95 backdrop-blur-xl text-[#FAFAFA] flex flex-col p-3 sm:p-6 overflow-y-auto custom-scrollbar">
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between pb-3 mb-3 border-b border-[#24242A] flex-wrap gap-2.5">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5C4A] animate-pulse" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#F5B942]">
            ZEN BOOK VIEW
          </span>
          <span className="hidden sm:inline font-mono text-xs text-[#A1A1AA]">
            {formattedDateString}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <span className="text-xs font-mono text-[#A1A1AA] font-numeric">
            {stats.words} words
          </span>

          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#E54837] to-[#D99B26] text-xs font-bold text-white transition-all hover:brightness-110 cursor-pointer"
          >
            {saveStatus === "saved" ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Sealed ✓</span>
              </>
            ) : (
              <>
                <Stamp className="w-3.5 h-3.5" />
                <span>{saving ? "Sealing..." : "Save & Seal"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111114] border border-[#24242A] text-xs font-bold text-[#FAFAFA] hover:border-[#71717A] cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Exit (Esc)</span>
          </button>
        </div>
      </div>

      {/* Mobile Page Toggle */}
      <div className="lg:hidden max-w-6xl w-full mx-auto flex items-center justify-center mb-3">
        <div className="flex items-center bg-[#111114] p-1 rounded-xl border border-[#24242A] text-xs font-bold">
          <button
            type="button"
            onClick={() => setMobileBookPage("left")}
            className={`px-3 py-1.5 rounded-lg cursor-pointer ${
              mobileBookPage === "left" ? "bg-[#24242A] text-[#F5B942]" : "text-[#71717A]"
            }`}
          >
            Mood &amp; Gratitude
          </button>
          <button
            type="button"
            onClick={() => setMobileBookPage("right")}
            className={`px-3 py-1.5 rounded-lg cursor-pointer ${
              mobileBookPage === "right" ? "bg-[#24242A] text-[#FF5C4A]" : "text-[#71717A]"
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
          className={`relative flex-1 flex flex-col rounded-3xl border-4 border-[#1A1A20] bg-[#111114] folio-tome-spread p-2 transition-transform duration-300 ${
            isFlipping ? "scale-[0.99]" : ""
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 flex-1 rounded-2xl overflow-hidden relative bg-[#141418] text-[#FAFAFA]">
            <div className="hidden lg:block folio-spine-gutter" />

            {/* Left Page */}
            <div
              className={`p-6 sm:p-8 lg:pr-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#24242A] ${
                mobileBookPage === "left" ? "flex" : "hidden lg:flex"
              }`}
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#24242A] font-mono text-xs text-[#A1A1AA]">
                  <span className="font-bold text-[#FF5C4A]">PAGE 1 • CONTEXT</span>
                  <span>{formattedDateString}</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {MOODS.map((m) => {
                    const active = normalizeMood(mood) === m.key;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => onSelectMood(m.key)}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          active
                            ? "border-[#F5B942] bg-[#F5B942]/15 text-[#F5B942]"
                            : "border-[#24242A] text-[#A1A1AA] hover:bg-[#1A1A20]"
                        }`}
                      >
                        <div className="text-lg">{m.emoji}</div>
                        <div className="text-[10px] font-bold mt-0.5">{m.label}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#71717A]">
                    3 Gratitudes
                  </span>
                  <textarea
                    value={gratitude}
                    onChange={(e) => onChangeGratitude(e.target.value)}
                    rows={4}
                    placeholder={"1. ...\n2. ...\n3. ..."}
                    className="w-full bg-transparent outline-none p-2 text-sm text-[#FAFAFA] font-serif italic paper-mode-ruled folio-recto-editor resize-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#24242A] flex items-center justify-between text-[11px] font-mono text-[#71717A] relative">
                <button
                  type="button"
                  onClick={() => onFlipPage(-1)}
                  className="hover:text-[#F5B942] flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> PREV DAY
                </button>
                <span>ENTRY #{String(entriesCount + 1).padStart(3, "0")}</span>
                <div onClick={() => onFlipPage(-1)} className="page-corner-curl-left" />
              </div>
            </div>

            {/* Right Page */}
            <div
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setCandlePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
              }}
              className={`p-6 sm:p-8 lg:pl-10 flex flex-col relative overflow-hidden ${
                mobileBookPage === "right" ? "flex" : "hidden lg:flex"
              }`}
            >
              <div
                className="absolute inset-0 pointer-events-none z-10"
                style={{
                  background: `radial-gradient(500px circle at ${candlePos.x}px ${candlePos.y}px, rgba(255, 92, 74, 0.06), transparent 70%)`,
                }}
              />

              <div className="relative z-20 flex items-center justify-between pb-3 mb-2 border-b border-[#24242A] font-mono text-xs text-[#A1A1AA]">
                <span className="font-bold text-[#FF5C4A]">PAGE 2 • FREE WRITE</span>
                <span>
                  {stats.words} / {DAILY_WORD_GOAL} words
                </span>
              </div>

              <div className="relative flex-1 flex flex-col border-l-2 border-[#FF5C4A]/30 pl-4 z-20">
                <textarea
                  ref={bookContentRef}
                  autoFocus
                  value={content}
                  onChange={(e) => onChangeContent(e.target.value)}
                  placeholder="Write without distractions..."
                  className={`w-full flex-1 bg-transparent outline-none p-1 resize-none folio-recto-editor ${getPaperClass(
                    paperMode
                  )} text-[#FAFAFA] ${
                    fontMode === "serif"
                      ? "font-serif text-lg italic"
                      : fontMode === "typewriter"
                      ? "font-typewriter text-base"
                      : fontMode === "handwriting"
                      ? "font-handwriting text-2xl"
                      : "font-mono text-sm"
                  }`}
                />
                {isInkCuring && <div className="animate-ink-curing" />}
              </div>

              <div className="relative z-20 pt-3 mt-2 border-t border-[#24242A] flex items-center justify-between text-[11px] font-mono text-[#71717A]">
                <span>{stats.readTime} min read</span>
                <button
                  type="button"
                  onClick={() => onFlipPage(1)}
                  className="hover:text-[#F5B942] flex items-center gap-1 cursor-pointer"
                >
                  NEXT DAY <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <div onClick={() => onFlipPage(1)} className="page-corner-curl-right" />
              </div>
            </div>
          </div>

          {/* 3-Second Crazy Stamp Overlay on Zen Book Spread */}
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
      </div>
    </div>
  );
}
