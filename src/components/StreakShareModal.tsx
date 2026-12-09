"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { X, Download, Share2, Check, Copy } from "lucide-react";
import { soundFX } from "@/lib/soundEffects";

interface StreakShareModalProps {
  habitName: string;
  streakCount: number;
  userName: string;
  completionRate?: number;
  onClose: () => void;
}

export default function StreakShareModal({
  habitName,
  streakCount,
  userName,
  completionRate = 100,
  onClose,
}: StreakShareModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 800;
    const h = 950;
    canvas.width = w;
    canvas.height = h;

    // Risograph Studio Paper Ground
    ctx.fillStyle = "#EEF3F8";
    ctx.fillRect(0, 0, w, h);

    // Subtle register grid lines
    ctx.strokeStyle = "rgba(30, 68, 158, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 40; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Offset Cobalt Frame Shadow + Crisp Ink Frame
    ctx.fillStyle = "#1E449E";
    ctx.fillRect(48, 48, w - 80, h - 80);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(36, 36, w - 80, h - 80);
    ctx.strokeStyle = "#111524";
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, w - 80, h - 80);

    // Header bar
    ctx.textAlign = "center";
    ctx.fillStyle = "#111524";
    ctx.font = "800 32px sans-serif";
    ctx.fillText("RITUALIS STUDIO LOG", w / 2, 112);

    ctx.fillStyle = "#1E449E";
    ctx.font = "bold 14px monospace";
    ctx.fillText("DAILY PRACTICE STREAK CERTIFICATE", w / 2, 146);

    ctx.strokeStyle = "#111524";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(100, 174);
    ctx.lineTo(700, 174);
    ctx.stroke();

    // Vermilion Print Stamp Seal
    const cx = w / 2;
    const cy = 335;
    ctx.strokeStyle = "#1E449E";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx - 4, cy + 4, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#C53024";
    ctx.beginPath();
    ctx.arc(cx, cy, 104, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 90, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 68px sans-serif";
    ctx.fillText(`${streakCount}`, cx, cy + 16);
    ctx.font = "bold 16px monospace";
    ctx.fillText("DAYS", cx, cy + 46);

    ctx.fillStyle = "#111524";
    ctx.font = "800 42px sans-serif";
    ctx.fillText(`${streakCount}-DAY RECORD`, cx, 508);

    // Habit Plate
    ctx.fillStyle = "#EEF3F8";
    ctx.strokeStyle = "#111524";
    ctx.lineWidth = 2;
    ctx.fillRect(96, 565, 608, 125);
    ctx.strokeRect(96, 565, 608, 125);

    ctx.fillStyle = "#C53024";
    ctx.font = "bold 13px monospace";
    ctx.fillText("VERIFIED DAILY HABIT", cx, 605);

    ctx.fillStyle = "#111524";
    ctx.font = "800 28px sans-serif";
    ctx.fillText(habitName.slice(0, 34), cx, 652);

    ctx.fillStyle = "#4A5568";
    ctx.font = "600 18px sans-serif";
    ctx.fillText(
      `${userName || "Practitioner"}  |  ${completionRate}% Consistency`,
      cx,
      748
    );

    ctx.fillStyle = "#4A5568";
    ctx.font = "14px monospace";
    ctx.fillText(
      `Stamped on ${new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })}`,
      cx,
      838
    );
  }, [habitName, streakCount, userName, completionRate]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setDownloading(true);
    soundFX.playClick();

    const link = document.createElement("a");
    link.download = `ritualis-streak-${habitName.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    setTimeout(() => setDownloading(false), 650);
  };

  const handleCopy = async () => {
    try {
      soundFX.playClick();
      await navigator.clipboard.writeText(
        `Stamped a ${streakCount}-day streak for "${habitName}" in Ritualis (${completionRate}% consistency).`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111524]/55 dark:bg-[#06080F]/75 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Share Streak Card"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 6, scale: 0.98 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-lg rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/22 dark:border-[#F3F6FA]/22 shadow-xl overflow-hidden my-auto flex flex-col max-h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#EEF3F8] dark:bg-[#121726] border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#C53024] text-white flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                Export Streak Print
              </h3>
              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                Shareable Risograph certificate card
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="w-11 h-11 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 flex flex-col items-center space-y-4 overflow-y-auto">
          <div className="w-full max-w-[360px] rounded-xl overflow-hidden border border-[#111524]/20 shadow-md">
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>

          <div className="flex items-center gap-3 w-full max-w-[360px]">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] text-xs font-bold min-h-[44px]"
            >
              {copied ? <Check className="w-4 h-4 text-[#1E449E]" /> : <Copy className="w-4 h-4 text-[#1E449E]" />}
              <span>{copied ? "Copied" : "Copy Summary"}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn disabled:opacity-50 min-h-[44px]"
            >
              <Download className="w-4 h-4" />
              <span>{downloading ? "Saving..." : "Download PNG"}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
