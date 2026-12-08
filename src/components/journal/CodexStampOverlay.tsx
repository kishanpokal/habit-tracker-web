"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Check } from "lucide-react";

interface CodexStampOverlayProps {
  visible: boolean;
  pulseKey?: number;
  date: string;
  wordCount: number;
  moodEmoji?: string;
  moodLabel?: string;
  onDismiss?: () => void;
}

// 14 radial ember / wax spark angles for burst animation
const SPARK_ANGLES = Array.from({ length: 14 }, (_, i) => (i * 360) / 14);

/**
 * Dramatic 3-second physical Wax & Ink Seal Stamp animation triggered when saving a journal entry.
 */
export default function CodexStampOverlay({
  visible,
  pulseKey = 0,
  date,
  wordCount,
  moodEmoji,
  moodLabel,
  onDismiss,
}: CodexStampOverlayProps) {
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

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`codex-stamp-stage-${pulseKey}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
          onClick={onDismiss}
          className="absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-3xl cursor-pointer select-none"
          title="Click to dismiss"
        >
          {/* Dramatic Ink & Candlelight Vignette Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/55 dark:bg-black/72 backdrop-blur-[3px]"
          />

          {/* Golden Ink Curing Diagonal Light Sweep */}
          <motion.div
            initial={{ x: "-120%", opacity: 0 }}
            animate={{ x: "140%", opacity: [0, 0.9, 0.7, 0] }}
            transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#F5B942]/35 to-transparent"
          />

          {/* Expanding Impact Shockwave Rings */}
          {[0, 1, 2].map((ring) => (
            <motion.div
              key={ring}
              initial={{ scale: 0.35, opacity: 0.9 }}
              animate={{ scale: 2.5 + ring * 0.55, opacity: 0 }}
              transition={{
                duration: 1.15,
                delay: 0.14 + ring * 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`pointer-events-none absolute w-44 h-44 rounded-full border-2 ${
                ring % 2 === 0
                  ? "border-[#FF5C4A]/70 shadow-[0_0_24px_rgba(255,92,74,0.45)]"
                  : "border-[#F5B942]/75 shadow-[0_0_24px_rgba(245,185,66,0.45)]"
              }`}
            />
          ))}

          {/* Radial Ember & Gold Ink Sparks */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {SPARK_ANGLES.map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const dist = i % 2 === 0 ? 155 : 120;
              const tx = Math.cos(rad) * dist;
              const ty = Math.sin(rad) * dist;
              return (
                <motion.span
                  key={angle}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{
                    x: tx,
                    y: ty,
                    scale: [0, 1.35, 0],
                    opacity: [1, 1, 0],
                  }}
                  transition={{
                    duration: 0.95,
                    delay: 0.16 + (i % 3) * 0.03,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`absolute rounded-full ${
                    i % 2 === 0
                      ? "w-2 h-2 bg-[#FF5C4A] shadow-[0_0_10px_#FF5C4A]"
                      : "w-1.5 h-1.5 bg-[#F5B942] shadow-[0_0_10px_#F5B942]"
                  }`}
                />
              );
            })}
          </div>

          {/* ━━━━━ MAIN SLAMMING WAX & INK SEAL STAMP ━━━━━ */}
          <motion.div
            initial={{ scale: 3.1, rotate: -26, opacity: 0, y: -28 }}
            animate={{
              scale: [3.1, 0.92, 1.04, 1],
              rotate: [-26, -4, -7.5, -5.5],
              opacity: 1,
              y: 0,
            }}
            exit={{ scale: 0.85, opacity: 0, y: 8 }}
            transition={{
              duration: 0.52,
              times: [0, 0.52, 0.78, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex flex-col items-center"
          >
            {/* Ambient Seal Glow Halo */}
            <div
              aria-hidden="true"
              className="absolute -inset-8 rounded-full blur-2xl opacity-65 bg-gradient-to-tr from-[#E54837]/60 via-[#F5B942]/45 to-[#FF5C4A]/50 animate-pulse"
            />

            {/* Sculptural Wax & Brass Seal Medallion */}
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
                  stroke="rgba(245,185,66,0.22)"
                  strokeWidth="3"
                />
                <motion.circle
                  cx="120"
                  cy="120"
                  r="106"
                  fill="none"
                  stroke="url(#stampTimerGrad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: circumference }}
                  transition={{ duration: 3, ease: "linear" }}
                />
                <defs>
                  <linearGradient id="stampTimerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FF5C4A" />
                    <stop offset="100%" stopColor="#F5B942" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Outer Rotating Dashed Ink Ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                className="absolute inset-4 rounded-full border-2 border-dashed border-[#F5B942]/65"
              />

              {/* Inner Stamp Disc */}
              <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-full bg-gradient-to-br from-[#1C1416] via-[#120D0F] to-[#09090B] border-[3px] border-[#E54837] shadow-[0_0_40px_rgba(229,72,55,0.55),inset_0_0_24px_rgba(245,185,66,0.2)] flex flex-col items-center justify-center text-center p-4 overflow-hidden">
                {/* Inner Foil Sheen Sweep */}
                <motion.div
                  initial={{ x: "-140%" }}
                  animate={{ x: "160%" }}
                  transition={{ duration: 1.4, delay: 0.45, ease: "easeInOut" }}
                  className="pointer-events-none absolute inset-y-0 w-16 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />

                {/* Top Curved Micro Header */}
                <div className="flex items-center gap-1 text-[9px] font-mono font-black uppercase tracking-[0.22em] text-[#F5B942]">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>RITUALIS CODEX</span>
                  <Sparkles className="w-2.5 h-2.5" />
                </div>

                {/* Central Emblem */}
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.25, type: "spring", stiffness: 360, damping: 18 }}
                  className="my-2 w-12 h-12 rounded-full bg-gradient-to-br from-[#FF5C4A] to-[#F5B942] flex items-center justify-center shadow-lg shadow-[#FF5C4A]/40"
                >
                  {moodEmoji ? (
                    <span className="text-2xl leading-none">{moodEmoji}</span>
                  ) : (
                    <Check className="w-6 h-6 text-white stroke-[3]" />
                  )}
                </motion.div>

                {/* Bold Stamped Headline */}
                <div className="px-2.5 py-0.5 rounded-md border border-[#FF5C4A]/60 bg-[#FF5C4A]/15">
                  <span className="text-xs sm:text-sm font-black font-display tracking-[0.16em] uppercase text-[#FAFAFA]">
                    ENTRY SEALED
                  </span>
                </div>

                {/* Telemetry Footer inside Stamp */}
                <div className="mt-2 space-y-0.5">
                  <p className="text-[10px] font-mono font-bold text-[#F5B942]">
                    {wordCount} {wordCount === 1 ? "WORD" : "WORDS"}
                    {moodLabel ? ` • ${moodLabel.toUpperCase()}` : ""}
                  </p>
                  <p className="text-[9px] font-mono text-[#A1A1AA] uppercase tracking-wider">
                    {formattedShort}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Whisper Prompt */}
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="mt-3 px-3 py-1 rounded-full bg-black/60 border border-white/15 text-[10px] font-bold uppercase tracking-[0.14em] text-[#FAFAFA]/85"
            >
              Archival Stamp Pressed • Tap anywhere to continue
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
