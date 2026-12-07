"use client";

import { useEffect, useRef, useState } from "react";
import { X, Download, Share2, Sparkles, Check } from "lucide-react";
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
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 800;
    const h = 950;
    canvas.width = w;
    canvas.height = h;

    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, "#09090B");
    bgGrad.addColorStop(0.5, "#111114");
    bgGrad.addColorStop(1, "#0B100E");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const radGlow1 = ctx.createRadialGradient(200, 250, 10, 200, 250, 350);
    radGlow1.addColorStop(0, "rgba(22, 163, 74, 0.25)");
    radGlow1.addColorStop(1, "rgba(22, 163, 74, 0)");
    ctx.fillStyle = radGlow1;
    ctx.fillRect(0, 0, w, h);

    const radGlow2 = ctx.createRadialGradient(650, 600, 10, 650, 600, 400);
    radGlow2.addColorStop(0, "rgba(245, 158, 11, 0.2)");
    radGlow2.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = radGlow2;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(34, 197, 94, 0.35)";
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    ctx.strokeStyle = "rgba(20, 184, 166, 0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(38, 38, w - 76, h - 76);

    ctx.textAlign = "center";
    ctx.fillStyle = "#FAFAFA";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText("R I T U A L I S", w / 2, 110);

    ctx.fillStyle = "#FF5C4A";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText("D A I L Y   H A B I T   S A N C T U A R Y", w / 2, 138);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.beginPath();
    ctx.moveTo(180, 165);
    ctx.lineTo(620, 165);
    ctx.stroke();

    const centerX = w / 2;
    const centerY = 340;

    const circleGrad = ctx.createRadialGradient(centerX, centerY, 20, centerX, centerY, 120);
    circleGrad.addColorStop(0, "rgba(34, 197, 94, 0.25)");
    circleGrad.addColorStop(1, "rgba(13, 148, 136, 0.05)");
    ctx.fillStyle = circleGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#FF5C4A";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 90, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#FBBF24";
    ctx.font = "72px sans-serif";
    ctx.fillText("🔥", centerX, centerY + 24);

    ctx.fillStyle = "#FAFAFA";
    ctx.font = "bold 64px sans-serif";
    ctx.fillText(`${streakCount} DAYS`, centerX, 520);

    ctx.fillStyle = "#FF5C4A";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("UNBROKEN DAILY STREAK", centerX, 555);

    ctx.fillStyle = "rgba(21, 28, 25, 0.9)";
    ctx.strokeStyle = "rgba(34, 197, 94, 0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(100, 600, 600, 110, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FBBF24";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("DAILY HABIT", centerX, 638);

    ctx.fillStyle = "#FAFAFA";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(`"${habitName}"`, centerX, 680);

    ctx.fillStyle = "rgba(243, 241, 235, 0.75)";
    ctx.font = "14px sans-serif";
    ctx.fillText(`${userName || "Habit Builder"} • ${completionRate}% Consistency`, centerX, 760);

    ctx.fillStyle = "#A1A1AA";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      `Recorded on ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`,
      centerX,
      860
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

    setTimeout(() => setDownloading(false), 800);
  };

  const handleCopy = async () => {
    try {
      soundFX.playClick();
      await navigator.clipboard.writeText(
        `🔥 I'm on a ${streakCount}-day streak with "${habitName}" on Ritualis!`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] shadow-2xl overflow-hidden my-auto flex flex-col max-h-[95vh]">
        <div className="bg-gradient-to-r from-[#E54837] via-[#C93A2B] to-[#D99B26] p-4 sm:p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Share2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-base font-black font-display leading-tight text-white">Share Your Streak</h3>
              <p className="text-white/80 text-[11px] font-medium">Celebrate your daily consistency</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-black/20 hover:bg-black/30 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 flex flex-col items-center justify-center space-y-4 overflow-y-auto">
          <div className="w-full max-w-[340px] sm:max-w-[380px] rounded-2xl overflow-hidden shadow-2xl border border-[#E2DFD7] dark:border-[#24242A]">
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>

          <div className="flex items-center gap-3 w-full max-w-[380px]">
            <button
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20] text-[#141416] dark:text-[#FAFAFA] text-xs font-bold transition-all active:scale-95"
            >
              {copied ? <Check className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" /> : <Sparkles className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />}
              <span>{copied ? "Copied!" : "Copy Text"}</span>
            </button>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white text-xs font-bold shadow-md hover:brightness-105 transition-all active:scale-95 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{downloading ? "Saving..." : "Download PNG"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
