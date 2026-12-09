"use client";

import { useTheme } from "next-themes";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import {
  Award,
  Flame,
  PieChart as PieIcon,
  Target,
  Crosshair,
  Trophy,
  ArrowUpRight,
} from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import ChartCard, { AnalyticsTooltip } from "./ChartCard";
import { getRisoChartPalette } from "./types";

export interface HabitBreakdownItem {
  id: string;
  name: string;
  fullName: string;
  category: string;
  timeOfDay: string;
  completed: number;
  percent: number;
  color: string;
  streak: number;
  bestStreak: number;
  [key: string]: string | number;
}

interface HabitDeepDiveTabProps {
  habitBreakdown: HabitBreakdownItem[];
  categoryData: { name: string; completed: number; total: number; rate: number }[];
  rangeLength: number;
  selectedHabitId: string;
  onSelectHabit: (habitId: string) => void;
}

const ScatterCustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload?: HabitBreakdownItem }[];
}) => {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div
      style={{
        backgroundColor: "var(--surface)",
        color: "var(--foreground)",
      }}
      className="rounded-xl border border-[#111524]/25 dark:border-[#F3F6FA]/25 p-3 shadow-md text-xs min-w-[176px]"
    >
      <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12">
        <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: item.color }} />
        <span className="font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
          {item.fullName}
        </span>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-[#4A5568] dark:text-[#98A4BE]">Rate</span>
          <span className="font-mono font-bold font-numeric">{item.percent}%</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#4A5568] dark:text-[#98A4BE]">Best Streak</span>
          <span className="font-mono font-bold font-numeric text-[#B45309] dark:text-[#F5B942]">
            {item.bestStreak}d
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#4A5568] dark:text-[#98A4BE]">Check-Ins</span>
          <span className="font-mono font-bold font-numeric text-[#C53024] dark:text-[#F26457]">
            {item.completed}
          </span>
        </div>
      </div>
    </div>
  );
};

export default function HabitDeepDiveTab({
  habitBreakdown,
  categoryData,
  rangeLength,
  selectedHabitId,
  onSelectHabit,
}: HabitDeepDiveTabProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const palette = getRisoChartPalette(isDark);

  const activeDonutData = habitBreakdown.filter((h) => h.completed > 0);
  const totalCheckIns = activeDonutData.reduce((s, h) => s + h.completed, 0);

  return (
    <div className="space-y-5">
      {/* Row 1: Donut (3) + Category Mastery (5) + Balance Radar (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartCard
          className="lg:col-span-3"
          title="Completion Share"
          description="Proportion of check-ins per habit"
          accentColor="#C53024"
          icon={<PieIcon className="w-4 h-4" />}
        >
          <div className="relative w-full h-[280px] min-h-[280px]">
            {activeDonutData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={activeDonutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={64}
                      outerRadius={94}
                      paddingAngle={3}
                      dataKey="completed"
                      stroke="none"
                    >
                      {activeDonutData.map((e, i) => (
                        <Cell key={i} fill={e.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<AnalyticsTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold font-display font-numeric text-[#111524] dark:text-[#F3F6FA]">
                    {totalCheckIns}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#4A5568] dark:text-[#98A4BE]">
                    Total Logs
                  </span>
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#4A5568] dark:text-[#98A4BE] text-center px-4">
                Complete habits in this range to view share distribution.
              </div>
            )}
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Category Consistency"
          description="Execution rate averaged by life domain"
          accentColor="#1E449E"
          icon={<Target className="w-4 h-4" />}
        >
          <div className="w-full h-[280px] min-h-[280px]">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 5, right: 16, left: 6, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={palette.grid} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: palette.tick, fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={84}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: palette.tick, fontSize: 11, fontWeight: 700 }}
                  />
                  <Tooltip content={<AnalyticsTooltip />} cursor={{ fill: palette.cursorFill }} />
                  <Bar dataKey="rate" name="Rate %" fill={palette.cobalt} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#4A5568] dark:text-[#98A4BE]">
                No category data yet.
              </div>
            )}
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-4"
          title="Habit Balance Radar"
          description="Symmetry across your top 6 habits"
          accentColor="#0F766E"
          icon={<Award className="w-4 h-4" />}
        >
          <div className="w-full h-[280px] min-h-[280px]">
            {habitBreakdown.length >= 3 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="68%" data={habitBreakdown.slice(0, 6)}>
                  <PolarGrid stroke={palette.grid} />
                  <PolarAngleAxis
                    dataKey="name"
                    tick={{ fill: palette.tick, fontSize: 11, fontWeight: 700 }}
                  />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Rate %"
                    dataKey="percent"
                    stroke={palette.vermilion}
                    strokeWidth={2.2}
                    fill={palette.vermilion}
                    fillOpacity={0.22}
                  />
                  <Tooltip content={<AnalyticsTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#4A5568] dark:text-[#98A4BE] text-center px-6">
                Add at least 3 habits to unlock the Habit Balance Radar chart.
              </div>
            )}
          </div>
        </ChartCard>
      </div>

      {/* Row 2: Consistency vs Peak Streak Scatter Matrix */}
      <ChartCard
        title="Habit Stickiness Matrix (Rate vs Peak Streak)"
        description="Top-right bubbles are keystone anchors; bottom-left habits benefit from smaller daily targets"
        badge="Scatter Plot"
        accentColor="#B45309"
        icon={<Crosshair className="w-4 h-4" />}
      >
        <div className="w-full h-[280px] min-h-[280px]">
          {habitBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 14, right: 20, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                <XAxis
                  type="number"
                  dataKey="percent"
                  name="Rate %"
                  domain={[0, 100]}
                  unit="%"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="bestStreak"
                  name="Best Streak"
                  unit="d"
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <ZAxis type="number" dataKey="completed" range={[80, 420]} name="Check-Ins" />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3", stroke: palette.cursorStroke }}
                  content={<ScatterCustomTooltip />}
                />
                <Scatter data={habitBreakdown}>
                  {habitBreakdown.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} fillOpacity={0.85} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-[#4A5568] dark:text-[#98A4BE]">
              No habits available to plot.
            </div>
          )}
        </div>
      </ChartCard>

      {/* Row 3: Interactive Habit Leaderboard */}
      <SpotlightCard className="overflow-hidden">
        <div className="p-5 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#FEF3C7] dark:bg-[#F5B942]/15 border border-[#B45309]/30 dark:border-[#F5B942]/30 text-[#B45309] dark:text-[#F5B942] flex items-center justify-center flex-shrink-0">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#111524] dark:text-[#F3F6FA]">
                Habit Performance Leaderboard
              </h3>
              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                Select any habit to filter all analytics charts to that habit
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-[#4A5568] dark:text-[#98A4BE] font-bold font-numeric">
            {habitBreakdown.length} habits ranked
          </span>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#F7FAFD] dark:bg-[#121726] font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE] border-b border-[#111524]/15 dark:border-[#F3F6FA]/14">
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Habit</th>
                <th className="px-5 py-3">Rate</th>
                <th className="px-5 py-3">Check-Ins</th>
                <th className="px-5 py-3">Current Streak</th>
                <th className="px-5 py-3">Best Streak</th>
                <th className="px-5 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111524]/10 dark:divide-[#F3F6FA]/10 text-xs">
              {habitBreakdown.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-[#4A5568] dark:text-[#98A4BE]"
                  >
                    No active habits to rank yet. Create a habit from the Today ledger to track performance.
                  </td>
                </tr>
              ) : (
                habitBreakdown.map((h, i) => {
                  const isSelected = selectedHabitId === h.id;
                  const ratio = Math.min(100, Math.max(0, h.percent)) / 100;
                  return (
                    <tr
                      key={h.id}
                      onClick={() => onSelectHabit(isSelected ? "all" : h.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[#FDECEB] dark:bg-[#F26457]/12"
                          : "hover:bg-[#F7FAFD] dark:hover:bg-[#121726]"
                      }`}
                    >
                      <td className="px-5 py-3.5 font-mono font-bold font-numeric">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs border ${
                            i === 0
                              ? "bg-[#FEF3C7] dark:bg-[#F5B942]/15 text-[#B45309] dark:text-[#F5B942] border-[#B45309]/30 dark:border-[#F5B942]/30"
                              : i === 1
                              ? "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border-[#1E449E]/30 dark:border-[#6B94FF]/30"
                              : i === 2
                              ? "bg-[#FDECEB] dark:bg-[#F26457]/15 text-[#C53024] dark:text-[#F26457] border-[#C53024]/30 dark:border-[#F26457]/30"
                              : "bg-[#EEF3F8] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE] border-[#111524]/15 dark:border-[#F3F6FA]/14"
                          }`}
                        >
                          #{i + 1}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#111524] dark:text-[#F3F6FA]">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                            style={{ backgroundColor: h.color }}
                          />
                          <span className="truncate max-w-[200px]">{h.fullName}</span>
                          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 text-[#4A5568] dark:text-[#98A4BE]">
                            {h.category}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold font-numeric w-10 text-[#111524] dark:text-[#F3F6FA]">
                            {h.percent}%
                          </span>
                          <div className="w-24 h-2 bg-[#E3EAF2] dark:bg-[#1D2437] rounded-full overflow-hidden">
                            <div
                              className="h-full w-full rounded-full origin-left transition-transform duration-200"
                              style={{ transform: `scaleX(${ratio})`, backgroundColor: h.color }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono font-semibold text-[#4A5568] dark:text-[#98A4BE] font-numeric">
                        {h.completed} / {rangeLength}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-[#C53024] dark:text-[#F26457] font-numeric">
                          <Flame className="w-3.5 h-3.5 fill-current" />
                          {h.streak}d
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono font-bold text-[#B45309] dark:text-[#F5B942] font-numeric">
                        {h.bestStreak}d
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectHabit(isSelected ? "all" : h.id);
                          }}
                          className={`min-h-[44px] inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[#C53024] text-white dark:bg-[#F26457] dark:text-[#0E121E]"
                              : "text-[#1E449E] dark:text-[#6B94FF] hover:bg-[#E9EFFC] dark:hover:bg-[#6B94FF]/15"
                          }`}
                        >
                          <span>{isSelected ? "Active" : "Focus"}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </SpotlightCard>
    </div>
  );
}
