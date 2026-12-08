"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, CloudSun, Moon, Pencil, Sun, Zap } from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import { ThreeSixNineData } from "./types";

interface Ritual369TabProps {
  data: ThreeSixNineData;
  todayStr: string;
  onUpdateLog: (slot: "morning" | "afternoon" | "evening", max: number) => void;
  onSaveIntention: (intention: string) => void;
  onOpenGuide: () => void;
}

export default function Ritual369Tab({
  data,
  todayStr,
  onUpdateLog,
  onSaveIntention,
  onOpenGuide,
}: Ritual369TabProps) {
  const [editing, setEditing] = useState(false);
  const [tempIntention, setTempIntention] = useState(data.intention);

  const todayLogs = data.logs[todayStr] || {
    morning: 0,
    afternoon: 0,
    evening: 0,
    completed: false,
  };
  const totalReps = (todayLogs.morning || 0) + (todayLogs.afternoon || 0) + (todayLogs.evening || 0);
  const pct = Math.min(100, Math.round((totalReps / 18) * 100));

  const stations: {
    slot: "morning" | "afternoon" | "evening";
    max: number;
    title: string;
    desc: string;
    icon: typeof Sun;
    accent: string;
    btnDoneLabel: string;
    btnAddLabel: string;
  }[] = [
    {
      slot: "morning",
      max: 3,
      title: "1. Morning Focus (3×)",
      desc: "Set your morning direction. Speak or affirm your intention 3 times after waking.",
      icon: Sun,
      accent: "#F5B942",
      btnDoneLabel: "Morning Complete (Reset ↺)",
      btnAddLabel: "+ Log Morning Rep",
    },
    {
      slot: "afternoon",
      max: 6,
      title: "2. Midday Reset (6×)",
      desc: "Re-center mid-afternoon. Pause for 60 seconds and repeat your intention 6 times.",
      icon: CloudSun,
      accent: "#FF5C4A",
      btnDoneLabel: "Midday Complete (Reset ↺)",
      btnAddLabel: "+ Log Midday Rep",
    },
    {
      slot: "evening",
      max: 9,
      title: "3. Evening Calm (9×)",
      desc: "Unwind before sleep. Lock your intention into quiet confidence 9 times.",
      icon: Moon,
      accent: "#D99B26",
      btnDoneLabel: "Evening Complete (Reset ↺)",
      btnAddLabel: "+ Log Evening Rep",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Chief Aim / Intention Hero */}
      <SpotlightCard className="p-5 sm:p-6 space-y-4" accentColor="#D99B26" spotlightOpacity={0.08}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#D99B26]/14 dark:bg-[#F5B942]/15 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center">
              <Zap className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold font-display">
                The 3-6-9 Daily Repetition Ritual
              </h2>
              <p className="text-[11px] text-[#71717A]">
                Cycle Day #{data.currentDay} • 18 intentional repetitions daily
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenGuide}
              className="text-[11px] font-bold text-[#71717A] hover:text-[#E54837] dark:hover:text-[#FF5C4A] cursor-pointer"
            >
              Why this works →
            </button>
            <button
              onClick={() => {
                setTempIntention(data.intention);
                setEditing(!editing);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAF9F6] dark:bg-[#16161C] border border-[#E2DFD7] dark:border-[#26262F] text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] hover:border-[#E54837]/40 transition-colors cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              <span>{editing ? "Cancel" : "Edit Aim"}</span>
            </button>
          </div>
        </div>

        {editing ? (
          <div className="space-y-2.5">
            <textarea
              value={tempIntention}
              onChange={(e) => setTempIntention(e.target.value)}
              rows={2}
              className="w-full rounded-2xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] p-3.5 text-xs sm:text-sm font-bold outline-none focus:border-[#E54837]"
            />
            <button
              onClick={() => {
                if (tempIntention.trim()) {
                  onSaveIntention(tempIntention.trim());
                  setEditing(false);
                }
              }}
              className="px-5 py-2 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Save Chief Aim
            </button>
          </div>
        ) : (
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF9F6] dark:bg-[#15151B] border border-[#E2DFD7] dark:border-[#26262F] text-center space-y-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D99B26] dark:text-[#F5B942] block">
              Your Current Focus Intention
            </span>
            <p className="font-serif italic text-base sm:text-xl font-medium text-[#141416] dark:text-[#FAFAFA] leading-relaxed">
              &ldquo;{data.intention}&rdquo;
            </p>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-[#71717A] font-numeric">
            <span>Today&apos;s Repetitions</span>
            <span className="text-[#E54837] dark:text-[#FF5C4A] font-black">{totalReps} / 18 ({pct}%)</span>
          </div>
          <div className="h-2.5 bg-[#ECEAE4] dark:bg-[#1C1C24] rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="h-full bg-gradient-to-r from-[#E54837] to-[#F5B942] rounded-full"
            />
          </div>
        </div>
      </SpotlightCard>

      {/* 3 Stations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stations.map((st) => {
          const Icon = st.icon;
          const val = todayLogs[st.slot] || 0;
          const isComplete = val >= st.max;

          return (
            <SpotlightCard
              key={st.slot}
              hoverLift
              accentColor={st.accent}
              className={`p-5 flex flex-col justify-between space-y-4 ${
                isComplete ? "border-[#D99B26]/50 dark:border-[#F5B942]/45" : ""
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${st.accent}20`, color: st.accent }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
                      {st.title}
                    </span>
                  </div>
                  <span className="text-xs font-black font-numeric" style={{ color: st.accent }}>
                    {val}/{st.max}
                  </span>
                </div>

                <p className="text-[11px] text-[#71717A] leading-relaxed">{st.desc}</p>

                <div
                  className={`grid gap-1.5 py-2 ${
                    st.max === 3 ? "grid-cols-3" : st.max === 6 ? "grid-cols-6" : "grid-cols-5"
                  }`}
                >
                  {Array.from({ length: st.max }, (_, idx) => idx + 1).map((num) => {
                    const filled = val >= num;
                    return (
                      <div
                        key={num}
                        className={`h-8 rounded-xl flex items-center justify-center font-bold text-xs font-numeric transition-all ${
                          filled
                            ? "text-white shadow-xs"
                            : "bg-[#F5F4F0] dark:bg-[#191921] text-[#71717A] border border-[#E2DFD7]/80 dark:border-[#26262F]"
                        }`}
                        style={filled ? { backgroundColor: st.accent } : {}}
                      >
                        {filled ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : num}
                      </div>
                    );
                  })}
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => onUpdateLog(st.slot, st.max)}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isComplete
                    ? "bg-[#D99B26]/14 text-[#B45309] dark:text-[#F5B942] border border-[#D99B26]/30"
                    : "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] hover:opacity-90"
                }`}
              >
                {isComplete ? st.btnDoneLabel : st.btnAddLabel}
              </motion.button>
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
}
