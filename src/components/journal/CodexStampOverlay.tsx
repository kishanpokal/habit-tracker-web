"use client";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { getMoodInfo } from "./types";

interface CodexStampOverlayProps {
  visible: boolean;
  pulseKey?: number;
  date: string;
  wordCount: number;
  moodKey?: string;
  moodEmoji?: string;
  moodLabel?: string;
  onDismiss?: () => void;
}

const SPARK_ANGLES = Array.from({ length: 14 }, (_, i) => (i * 360) / 14);

/**
 * 3-second physical Risograph Ink Seal Stamp animation triggered when saving a journal entry.
 */
export default function CodexStampOverlay({
  visible,
  pulseKey = 0,
  date,
  wordCount,
  moodKey,
  moodEmoji,
  moodLabel,
  onDismiss,
}: CodexStampOverlayProps) {
  const shouldReduceMotion = useReducedMotion();
  const formattedShort = (() => {
    try {
      return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return date;
    }
  })();

  const circumference = 2 * Math.PI * 106;
  const resolvedMood = getMoodInfo(moodKey || moodEmoji);
  const MoodIcon = resolvedMood?.icon;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`codex-stamp-stage-${pulseKey}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          onClick={onDismiss}
          className="absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-xl cursor-pointer select-none"
          title="Click to dismiss"
        >
          {/* Solid Crisp Scrim Backdrop (no blur) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 bg-[#111524]/72 dark:bg-[#06080F]/84"
          />

          {/* Expanding Impact Registration Rings */}
          {[0, 1, 2].map((ring) => (
            <motion.div
              key={ring}
              initial={{ scale: 0.35, opacity: 0.9 }}
              animate={{ scale: 2.4 + ring * 0.5, opacity: 0 }}
              transition={{
                duration: 1.05,
                delay: 0.12 + ring * 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`pointer-events-none absolute w-44 h-44 rounded-full border-2 ${
                ring % 2 === 0
                  ? "border-[#C53024] dark:border-[#F26457]"
                  : "border-[#1E449E] dark:border-[#6B94FF]"
              }`}
            />
          ))}

          {/* Radial Risograph Ink Flecks */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {SPARK_ANGLES.map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const dist = i % 2 === 0 ? 150 : 118;
              const tx = Math.cos(rad) * dist;
              const ty = Math.sin(rad) * dist;
              return (
                <motion.span
                  key={angle}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{
                    x: tx,
                    y: ty,
                    scale: [0, 1.3, 0],
                    opacity: [1, 1, 0],
                  }}
                  transition={{
                    duration: 0.9,
                    delay: 0.15 + (i % 3) * 0.03,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`absolute rounded-full ${
                    i % 2 === 0
                      ? "w-2 h-2 bg-[#C53024] dark:bg-[#F26457]"
                      : "w-1.5 h-1.5 bg-[#1E449E] dark:bg-[#6B94FF]"
                  }`}
                />
              );
            })}
          </div>

          {/* Main Slamming Risograph Seal Stamp */}
          <motion.div
            initial={{ scale: 2.8, rotate: -22, opacity: 0, y: -24 }}
            animate={{
              scale: [2.8, 0.94, 1.03, 1],
              rotate: [-22, -3, -6, -4],
              opacity: 1,
              y: 0,
            }}
            exit={{ scale: 0.88, opacity: 0, y: 8 }}
            transition={{
              duration: 0.48,
              times: [0, 0.52, 0.78, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex flex-col items-center"
          >
            {/* Seal Medallion */}
            <div className="relative w-56 h-56 sm:w-60 sm:h-60 flex items-center justify-center">
              {/* 3-Second Depleting Countdown Ring */}
              <svg
                className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                viewBox="0 0 240 240"
              >
                <circle
                  cx="120"
                  cy="120"
                  r="106"
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="3"
                />
                <motion.circle
                  cx="120"
                  cy="120"
                  r="106"
                  fill="none"
                  stroke="#F26457"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: circumference }}
                  transition={{ duration: 3, ease: "linear" }}
                />
              </svg>

              {/* Outer Dashed Register Ring — settles cleanly into register */}
              <motion.div
                initial={shouldReduceMotion ? false : { rotate: -35 }}
                animate={{ rotate: 0 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-4 rounded-full border-2 border-dashed border-[#6B94FF]"
              />

              {/* Inner Print Disc */}
              <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-full bg-white dark:bg-[#161B2A] border-2 border-[#C53024] dark:border-[#F26457] shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] flex flex-col items-center justify-center text-center p-4 overflow-hidden">
                {/* Studio Register Label */}
                <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-[#1E449E] dark:text-[#6B94FF]">
                  <Sparkles className="w-3 h-3" />
                  <span>Ritualis Codex</span>
                </div>

                {/* Central Emblem */}
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.22, type: "spring", stiffness: 360, damping: 18 }}
                  className="my-2 w-12 h-12 rounded-full bg-[#C53024] dark:bg-[#F26457] text-white dark:text-[#0E121E] border-2 border-[#111524] flex items-center justify-center shadow-[2px_2px_0px_#111524]"
                >
                  {MoodIcon ? (
                    <MoodIcon className="w-6 h-6" />
                  ) : (
                    <Check className="w-6 h-6 stroke-[3]" />
                  )}
                </motion.div>

                {/* Stamped Headline */}
                <div className="px-2.5 py-0.5 rounded bg-[#111524] dark:bg-[#F3F6FA] text-white dark:text-[#0E121E]">
                  <span className="text-xs font-extrabold font-display tracking-wide">
                    ENTRY SEALED
                  </span>
                </div>

                {/* Telemetry Footer inside Stamp */}
                <div className="mt-2 space-y-0.5">
                  <p className="text-[11px] font-mono font-bold font-numeric text-[#1E449E] dark:text-[#6B94FF]">
                    {wordCount} {wordCount === 1 ? "word" : "words"}
                    {moodLabel ? ` · ${moodLabel}` : ""}
                  </p>
                  <p className="text-[10px] font-mono text-[#4A5568] dark:text-[#98A4BE]">
                    {formattedShort}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Dismiss Prompt */}
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42 }}
              className="mt-3 px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#161B2A] border-2 border-[#111524] dark:border-[#F3F6FA]/25 shadow-[2px_2px_0px_#1E449E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA]"
            >
              Archival Stamp Pressed · Tap anywhere to continue
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
