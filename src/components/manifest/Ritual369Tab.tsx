"use client";

import { useState } from "react";
import { ArrowRight, Check, CloudSun, Moon, Pencil, Plus, RotateCcw, Sun, Zap } from "lucide-react";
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
    iconBoxClass: string;
    countClass: string;
    filledCellClass: string;
    btnDoneLabel: string;
    btnAddLabel: string;
  }[] = [
    {
      slot: "morning",
      max: 3,
      title: "1. Morning Focus (3x)",
      desc: "Set your morning direction. Speak or affirm your intention 3 times after waking.",
      icon: Sun,
      iconBoxClass:
        "bg-[#FEF3C7] dark:bg-[#F5B942]/15 text-[#B45309] dark:text-[#F5B942] border border-[#B45309]/30",
      countClass: "text-[#B45309] dark:text-[#F5B942]",
      filledCellClass: "bg-[#B45309] dark:bg-[#F5B942] text-white dark:text-[#0E121E]",
      btnDoneLabel: "Morning Complete (Reset)",
      btnAddLabel: "Log Morning Rep",
    },
    {
      slot: "afternoon",
      max: 6,
      title: "2. Midday Reset (6x)",
      desc: "Re-center mid-afternoon. Pause for 60 seconds and repeat your intention 6 times.",
      icon: CloudSun,
      iconBoxClass:
        "bg-[#FDECEB] dark:bg-[#F26457]/15 text-[#C53024] dark:text-[#F26457] border border-[#C53024]/30",
      countClass: "text-[#C53024] dark:text-[#F26457]",
      filledCellClass: "bg-[#C53024] dark:bg-[#F26457] text-white dark:text-[#0E121E]",
      btnDoneLabel: "Midday Complete (Reset)",
      btnAddLabel: "Log Midday Rep",
    },
    {
      slot: "evening",
      max: 9,
      title: "3. Evening Calm (9x)",
      desc: "Unwind before sleep. Lock your intention into quiet confidence 9 times.",
      icon: Moon,
      iconBoxClass:
        "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border border-[#1E449E]/30",
      countClass: "text-[#1E449E] dark:text-[#6B94FF]",
      filledCellClass: "bg-[#1E449E] dark:bg-[#6B94FF] text-white dark:text-[#0E121E]",
      btnDoneLabel: "Evening Complete (Reset)",
      btnAddLabel: "Log Evening Rep",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Chief Aim / Intention Plate */}
      <SpotlightCard className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] dark:bg-[#F5B942]/15 border border-[#B45309]/30 text-[#B45309] dark:text-[#F5B942] flex items-center justify-center flex-shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                The 3-6-9 Daily Repetition Ritual
              </h2>
              <p className="font-mono text-xs text-[#4A5568] dark:text-[#98A4BE]">
                Cycle Day #{data.currentDay} · 18 intentional repetitions daily
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] hover:underline px-3 py-2 min-h-[44px] cursor-pointer"
            >
              <span>Why this works</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setTempIntention(data.intention);
                setEditing(!editing);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/20 dark:border-[#F3F6FA]/20 text-xs font-bold text-[#C53024] dark:text-[#F26457] hover:border-[#C53024] min-h-[44px] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{editing ? "Cancel" : "Edit Aim"}</span>
            </button>
          </div>
        </div>

        {editing ? (
          <div className="space-y-3">
            <textarea
              value={tempIntention}
              onChange={(e) => setTempIntention(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] p-3.5 text-xs sm:text-sm font-serif font-medium text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
            />
            <button
              type="button"
              onClick={() => {
                if (tempIntention.trim()) {
                  onSaveIntention(tempIntention.trim());
                  setEditing(false);
                }
              }}
              className="px-5 py-2.5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
            >
              Save Chief Aim
            </button>
          </div>
        ) : (
          <div className="p-4 sm:p-5 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 text-center space-y-2">
            <span className="font-mono text-xs font-semibold text-[#1E449E] dark:text-[#6B94FF] block">
              Your Current Focus Intention
            </span>
            <p className="font-serif italic text-base sm:text-xl font-medium text-[#111524] dark:text-[#F3F6FA] leading-relaxed">
              &ldquo;{data.intention}&rdquo;
            </p>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-[#4A5568] dark:text-[#98A4BE] font-mono font-numeric">
            <span>Today&apos;s Repetitions</span>
            <span className="text-[#C53024] dark:text-[#F26457]">
              {totalReps} / 18 ({pct}%)
            </span>
          </div>
          <div className="h-2.5 w-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 rounded-full overflow-hidden">
            <div
              className="h-full w-full bg-[#C53024] dark:bg-[#F26457] origin-left transition-transform duration-200 rounded-full"
              style={{ transform: `scaleX(${pct / 100})` }}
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
              className={`p-5 flex flex-col justify-between space-y-4 ${
                isComplete ? "border-[#1E449E] dark:border-[#6B94FF]" : ""
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${st.iconBoxClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-extrabold font-display text-[#111524] dark:text-[#F3F6FA] truncate">
                      {st.title}
                    </span>
                  </div>
                  <span className={`text-xs font-extrabold font-mono font-numeric ${st.countClass}`}>
                    {val}/{st.max}
                  </span>
                </div>

                <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] leading-relaxed">
                  {st.desc}
                </p>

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
                        className={`h-9 rounded-lg flex items-center justify-center font-bold text-xs font-mono font-numeric transition-colors ${
                          filled
                            ? st.filledCellClass
                            : "bg-[#F7FAFD] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE] border border-[#111524]/15 dark:border-[#F3F6FA]/14"
                        }`}
                      >
                        {filled ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : num}
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onUpdateLog(st.slot, st.max)}
                className={`w-full py-2.5 rounded-lg text-xs font-bold transition-colors min-h-[44px] flex items-center justify-center gap-1.5 riso-stamp-btn cursor-pointer ${
                  isComplete
                    ? "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border border-[#1E449E]/35 dark:border-[#6B94FF]/35"
                    : "bg-[#111524] dark:bg-[#F3F6FA] text-white dark:text-[#0E121E] shadow-[2px_2px_0px_#1E449E]"
                }`}
              >
                {isComplete ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{st.btnDoneLabel}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>{st.btnAddLabel}</span>
                  </>
                )}
              </button>
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
}
