"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import TopNav from "@/components/TopNav";
import { useAuth } from "@/context/AuthContext";
import { Play, Pause, RotateCcw, Coffee, Brain, Zap, Settings2, Sparkles } from "lucide-react";

type TimerMode = "focus" | "shortBreak" | "longBreak";

const MODES: Record<TimerMode, { label: string; minutes: number; color: string; icon: React.ReactNode; gradient: string }> = {
  focus: { label: "Deep Focus", minutes: 25, color: "#E54837", icon: <Brain className="w-4 h-4" />, gradient: "from-[#E54837] to-[#D99B26]" },
  shortBreak: { label: "Short Break", minutes: 5, color: "#D97706", icon: <Coffee className="w-4 h-4" />, gradient: "from-[#D97706] to-[#F59E0B]" },
  longBreak: { label: "Long Break", minutes: 15, color: "#D99B26", icon: <Zap className="w-4 h-4" />, gradient: "from-[#D99B26] to-[#C93A2B]" },
};

export default function FocusTimerPage() {
  const { user } = useAuth();
  const [mode, setMode] = useState<TimerMode>("focus");
  const [timeLeft, setTimeLeft] = useState(MODES.focus.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [totalFocusTime, setTotalFocusTime] = useState(0);
  const [customMinutes, setCustomMinutes] = useState<Record<TimerMode, number>>({
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
  });
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      audioRef.current = new Audio(
        "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgkKuslGE+OmaRr62WZj87apKtr5ZnQT5uk66vlmhDP3KUra+WaEQ/c5Str5ZoRD9zlK2vlmhEP3OUra+WaEQ/c5Str5ZoRD9zlK2vlmhEP3OUra+WaEQ/c5Str5ZoRA=="
      );
    }
  }, []);

  const switchMode = useCallback((newMode: TimerMode) => {
    setMode(newMode);
    setTimeLeft(customMinutes[newMode] * 60);
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [customMinutes]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
            audioRef.current?.play().catch(() => {});
            if (mode === "focus") {
              setSessions((s) => s + 1);
              setTotalFocusTime((t) => t + customMinutes.focus);
              const nextSessions = sessions + 1;
              if (nextSessions % 4 === 0) switchMode("longBreak");
              else switchMode("shortBreak");
            } else {
              switchMode("focus");
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, timeLeft, mode, sessions, customMinutes, switchMode]);

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(customMinutes[mode] * 60);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const totalTime = customMinutes[mode] * 60;
  const progress = totalTime > 0 ? (totalTime - timeLeft) / totalTime : 0;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const circumference = 2 * Math.PI * 135;
  const strokeDashoffset = circumference - progress * circumference;

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] lg:pl-64">
      <TopNav />

      <main className="pt-18 lg:pt-8 pb-32 lg:pb-12 px-4 sm:px-6 max-w-xl mx-auto space-y-6">
        <div className="flex gap-2 justify-center flex-wrap">
          {(Object.entries(MODES) as [TimerMode, typeof MODES.focus][]).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => switchMode(key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                mode === key
                  ? `bg-gradient-to-r ${cfg.gradient} text-white shadow-md`
                  : "bg-white dark:bg-[#111114] text-[#52525B] dark:text-[#A1A1AA] border border-[#E2DFD7] dark:border-[#24242A] hover:border-[#E54837]/40"
              }`}
            >
              {cfg.icon}
              <span>{cfg.label}</span>
            </button>
          ))}
        </div>

        <div className="flex justify-center my-4">
          <div className="relative w-64 h-64 sm:w-76 sm:h-76">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 300 300">
              <circle
                cx="150"
                cy="150"
                r="135"
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                className="text-[#E2DFD7] dark:text-[#1A1A20]"
              />
              <circle
                cx="150"
                cy="150"
                r="135"
                fill="none"
                strokeWidth="7"
                strokeLinecap="round"
                style={{
                  stroke: MODES[mode].color,
                  strokeDasharray: circumference,
                  strokeDashoffset,
                  transition: "stroke-dashoffset 0.5s ease",
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-5xl sm:text-6xl font-extrabold font-display font-numeric tracking-tight text-[#141416] dark:text-[#FAFAFA]">
                {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </span>
              <span className="text-eyebrow text-[#52525B] dark:text-[#A1A1AA] mt-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A]" />
                {MODES[mode].label}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            onClick={resetTimer}
            className="w-11 h-11 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] flex items-center justify-center hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20] transition-all active:scale-95 shadow-xs text-[#52525B] dark:text-[#A1A1AA]"
            title="Reset timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={toggleTimer}
            className="w-14 h-14 rounded-2xl bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white flex items-center justify-center shadow-lg shadow-black/20 hover:scale-105 transition-all active:scale-95"
            title={isRunning ? "Pause" : "Start"}
          >
            {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="w-11 h-11 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] flex items-center justify-center hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20] transition-all active:scale-95 shadow-xs text-[#52525B] dark:text-[#A1A1AA]"
            title="Timer options"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>

        {showSettings && (
          <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-5 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] uppercase tracking-wider">
              Durations (Minutes)
            </h3>
            {(Object.entries(MODES) as [TimerMode, typeof MODES.focus][]).map(([key, cfg]) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#141416] dark:text-[#FAFAFA]">{cfg.label}</span>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={customMinutes[key]}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(120, parseInt(e.target.value) || 1));
                    setCustomMinutes((prev) => ({ ...prev, [key]: val }));
                    if (mode === key && !isRunning) setTimeLeft(val * 60);
                  }}
                  className="w-18 rounded-lg border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-3 py-1 text-xs text-center font-bold text-[#141416] dark:text-[#FAFAFA] outline-none focus:border-[#E54837]"
                />
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-4 text-center shadow-xs">
            <div className="text-2xl font-black font-heading text-[#E54837] dark:text-[#FF5C4A]">{sessions}</div>
            <div className="text-[10px] text-[#71717A] font-bold uppercase tracking-wider mt-0.5">Sessions</div>
          </div>
          <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-4 text-center shadow-xs">
            <div className="text-2xl font-black font-heading text-[#D97706] dark:text-[#FBBF24]">{Math.round(totalFocusTime)}</div>
            <div className="text-[10px] text-[#71717A] font-bold uppercase tracking-wider mt-0.5">Min Focused</div>
          </div>
          <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-4 text-center shadow-xs">
            <div className="text-2xl font-black font-heading text-[#D99B26] dark:text-[#F5B942]">
              {sessions > 0 ? Math.floor(sessions / 4) : 0}
            </div>
            <div className="text-[10px] text-[#71717A] font-bold uppercase tracking-wider mt-0.5">Full Cycles</div>
          </div>
        </div>
      </main>
    </div>
  );
}
