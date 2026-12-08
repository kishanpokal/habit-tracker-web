"use client";

import { useState } from "react";
import { Flame, Shield } from "lucide-react";
import SpotlightCard from "./SpotlightCard";
import { Habit, HabitLogMap, formatDate } from "./types";

interface HeatmapMatrixViewProps {
  habits: Habit[];
  calendarWeeks13: string[][];
  today: string;
  completedLogs: HabitLogMap;
  frozenLogs: HabitLogMap;
  getStreak: (habitId: string, asOfDate: string) => number;
  onToggleHabit: (habitId: string, date: string, checked: boolean) => void;
}

export default function HeatmapMatrixView({
  habits,
  calendarWeeks13,
  today,
  completedLogs,
  frozenLogs,
  getStreak,
  onToggleHabit,
}: HeatmapMatrixViewProps) {
  const [hoveredTile, setHoveredTile] = useState<{
    habitId: string;
    date: string;
    status: "done" | "frozen" | "missed";
  } | null>(null);

  return (
    <div className="space-y-4">
      {habits.map((h) => {
        const allMatrixDays = calendarWeeks13.flat().filter((d) => d <= today);
        const cnt = allMatrixDays.filter((d) => completedLogs[h.id]?.has(d)).length;
        const rate = allMatrixDays.length === 0 ? 0 : Math.round((cnt / allMatrixDays.length) * 100);
        const currentStreak = getStreak(h.id, today);
        const habitColor = h.color || "#E54837";

        const activeHover = hoveredTile?.habitId === h.id ? hoveredTile : null;

        return (
          <SpotlightCard
            key={h.id}
            hoverLift
            accentColor={habitColor}
            spotlightOpacity={0.07}
            className="p-5 sm:p-6"
          >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-3.5 h-3.5 rounded-full flex-shrink-0 shadow-xs"
                  style={{
                    backgroundColor: habitColor,
                    boxShadow: `0 0 10px ${habitColor}66`,
                  }}
                />
                <h3 className="font-bold font-display text-sm sm:text-base truncate text-[#141416] dark:text-[#FAFAFA]">
                  {h.name}
                </h3>
                {h.category && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5F4F0] dark:bg-[#191920] text-[#71717A] border border-[#E2DFD7] dark:border-[#26262F]">
                    {h.category}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 text-xs font-bold font-numeric flex-wrap">
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: `${habitColor}16`,
                    color: habitColor,
                  }}
                >
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  {currentStreak}d streak
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#F5F4F0] dark:bg-[#18181F] text-[#52525B] dark:text-[#A1A1AA] border border-[#E2DFD7] dark:border-[#24242C]">
                  {cnt} / {allMatrixDays.length} days ({rate}%)
                </span>
              </div>
            </div>

            {/* 7-Row x 13-Column Calendar Matrix */}
            <div className="overflow-x-auto pb-2 custom-scrollbar">
              <div className="inline-flex flex-col gap-1.5 min-w-max">
                <div className="flex items-center gap-1.5 pl-6">
                  {calendarWeeks13.map((week, wIdx) => {
                    const firstDay = new Date(week[0] + "T00:00:00");
                    const prevFirst =
                      wIdx > 0 ? new Date(calendarWeeks13[wIdx - 1][0] + "T00:00:00") : null;
                    const showMonth =
                      wIdx === 0 || (prevFirst && firstDay.getMonth() !== prevFirst.getMonth());
                    return (
                      <div key={wIdx} className="w-4.5 text-[10px] font-bold text-[#71717A]">
                        {showMonth ? firstDay.toLocaleDateString("en-US", { month: "short" }) : ""}
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-1.5">
                  <div className="flex flex-col justify-between py-0.5 pr-1 text-[9px] font-bold text-[#71717A] w-5">
                    <span>M</span>
                    <span>W</span>
                    <span>F</span>
                    <span>S</span>
                  </div>

                  {calendarWeeks13.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1.5">
                      {week.map((dayStr) => {
                        const isFuture = dayStr > today;
                        const dDone = !!completedLogs[h.id]?.has(dayStr);
                        const dFrozen = !!frozenLogs[h.id]?.has(dayStr);
                        const isDayToday = dayStr === today;

                        if (isFuture) {
                          return (
                            <div
                              key={dayStr}
                              className="w-4.5 h-4.5 rounded-[5px] opacity-20 bg-[#ECEAE4] dark:bg-[#1A1A20]"
                            />
                          );
                        }

                        const status = dDone ? "done" : dFrozen ? "frozen" : "missed";

                        return (
                          <button
                            key={dayStr}
                            onClick={() => onToggleHabit(h.id, dayStr, !dDone)}
                            onMouseEnter={() =>
                              setHoveredTile({ habitId: h.id, date: dayStr, status })
                            }
                            onMouseLeave={() => setHoveredTile(null)}
                            title={`${formatDate(dayStr)}${
                              dDone ? " • Done" : dFrozen ? " • Shielded" : " • Missed"
                            }`}
                            className={`w-4.5 h-4.5 rounded-[5px] transition-all hover:scale-125 cursor-pointer flex items-center justify-center ${
                              dDone
                                ? ""
                                : dFrozen
                                ? "bg-[#F5B942] text-[#09090B]"
                                : "bg-[#ECEAE4] dark:bg-[#1B1B22] border border-[#E2DFD7]/80 dark:border-[#26262F] hover:border-[#71717A]"
                            } ${
                              isDayToday
                                ? "ring-[1.5px] ring-offset-1 ring-[#141416] dark:ring-[#FAFAFA] dark:ring-offset-[#111114]"
                                : ""
                            }`}
                            style={
                              dDone
                                ? {
                                    backgroundColor: habitColor,
                                    boxShadow: `0 2px 6px -1px ${habitColor}66`,
                                  }
                                : {}
                            }
                          >
                            {dFrozen && <Shield className="w-2.5 h-2.5" />}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Matrix Footer */}
            <div className="mt-3 pt-3 border-t border-[#E2DFD7]/60 dark:border-[#24242A] flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-[#71717A]">
              <span>
                {activeHover
                  ? `${formatDate(activeHover.date)} — ${
                      activeHover.status === "done"
                        ? "Completed (click to undo)"
                        : activeHover.status === "frozen"
                        ? "Protected by Streak Shield"
                        : "Missed (click to check in)"
                    }`
                  : "Last 13 Weeks • Click any tile to toggle"}
              </span>

              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-[3px] bg-[#ECEAE4] dark:bg-[#1B1B22] border border-[#E2DFD7] dark:border-[#26262F]" />
                  Missed
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-[3px] bg-[#F5B942]" />
                  Shielded
                </span>
                <span className="flex items-center gap-1">
                  <span
                    className="w-2.5 h-2.5 rounded-[3px]"
                    style={{ backgroundColor: habitColor }}
                  />
                  Completed
                </span>
              </div>
            </div>
          </SpotlightCard>
        );
      })}
    </div>
  );
}
