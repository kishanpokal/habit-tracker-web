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
    <div className="bg-white/95 dark:bg-[#111114]/95 backdrop-blur-xl border border-[#E2DFD7] dark:border-[#2A2A34] rounded-2xl p-3 shadow-2xl text-xs min-w-[170px]">
      <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-[#E2DFD7]/80 dark:border-[#24242C]">
        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        <span className="font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
          {item.fullName}
        </span>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-[#71717A]">Rate</span>
          <span className="font-black font-numeric">{item.percent}%</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#71717A]">Best Streak</span>
          <span className="font-black font-numeric text-[#D99B26] dark:text-[#F5B942]">
            {item.bestStreak}d
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#71717A]">Check-Ins</span>
          <span className="font-black font-numeric text-[#E54837] dark:text-[#FF5C4A]">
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
  const isDark = resolvedTheme !== "light";
  const gridColor = isDark ? "#24242E" : "#E2DFD7";
  const tickColor = isDark ? "#8E8E98" : "#71717A";

  const activeDonutData = habitBreakdown.filter((h) => h.completed > 0);
  const totalCheckIns = activeDonutData.reduce((s, h) => s + h.completed, 0);

  return (
    <div className="space-y-5">
      {/* ━━━━━ ROW 1: DONUT + CATEGORY MASTERY + BALANCE RADAR ━━━━━ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <ChartCard
          title="Completion Share"
          description="Proportion of check-ins per habit"
          icon={<PieIcon className="w-4 h-4" />}
        >
          <div className="relative w-full h-[245px]">
            {activeDonutData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={activeDonutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={88}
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
                  <span className="text-2xl font-black font-display font-numeric text-[#141416] dark:text-[#FAFAFA]">
                    {totalCheckIns}
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#71717A]">
                    Total Logs
                  </span>
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#71717A]">
                Complete habits in this range to view share distribution.
              </div>
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="Category Consistency"
          description="Execution rate averaged by life domain"
          accentColor="#F5B942"
          icon={<Target className="w-4 h-4" />}
        >
          <div className="w-full h-[245px]">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 5, right: 16, left: 6, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickColor, fontSize: 10 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={82}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickColor, fontSize: 10, fontWeight: 700 }}
                  />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Bar dataKey="rate" name="Rate %" fill="#F5B942" radius={[0, 7, 7, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#71717A]">
                No category data yet.
              </div>
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="Habit Balance Radar"
          description="Symmetry across your top 6 habits"
          icon={<Award className="w-4 h-4" />}
        >
          <div className="w-full h-[245px]">
            {habitBreakdown.length >= 3 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="68%" data={habitBreakdown.slice(0, 6)}>
                  <PolarGrid stroke={gridColor} />
                  <PolarAngleAxis
                    dataKey="name"
                    tick={{ fill: tickColor, fontSize: 10, fontWeight: 700 }}
                  />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Rate %"
                    dataKey="percent"
                    stroke="#FF5C4A"
                    strokeWidth={2.2}
                    fill="#FF5C4A"
                    fillOpacity={0.26}
                  />
                  <Tooltip content={<AnalyticsTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#71717A] text-center px-6">
                Add at least 3 habits to unlock the Habit Balance Radar chart.
              </div>
            )}
          </div>
        </ChartCard>
      </div>

      {/* ━━━━━ ROW 2: CONSISTENCY VS PEAK STREAK SCATTER MATRIX ━━━━━ */}
      <ChartCard
        title="Habit Stickiness Matrix (Rate vs Peak Streak)"
        description="Top-right bubbles are keystone anchors; bottom-left habits benefit from smaller daily targets"
        badge="Scatter Plot"
        accentColor="#F5B942"
        icon={<Crosshair className="w-4 h-4" />}
      >
        <div className="w-full h-[260px]">
          {habitBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 14, right: 20, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  type="number"
                  dataKey="percent"
                  name="Rate %"
                  domain={[0, 100]}
                  unit="%"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                />
                <YAxis
                  type="number"
                  dataKey="bestStreak"
                  name="Best Streak"
                  unit="d"
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                />
                <ZAxis type="number" dataKey="completed" range={[80, 420]} name="Check-Ins" />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} content={<ScatterCustomTooltip />} />
                <Scatter data={habitBreakdown}>
                  {habitBreakdown.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} fillOpacity={0.85} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-[#71717A]">
              No habits available to plot.
            </div>
          )}
        </div>
      </ChartCard>

      {/* ━━━━━ ROW 3: INTERACTIVE HABIT LEADERBOARD ━━━━━ */}
      <SpotlightCard className="overflow-hidden" spotlightOpacity={0.05}>
        <div className="p-5 border-b border-[#E2DFD7] dark:border-[#24242A] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#D99B26]/12 dark:bg-[#F5B942]/15 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold font-display text-sm text-[#141416] dark:text-[#FAFAFA]">
                Habit Performance Leaderboard
              </h3>
              <p className="text-[11px] text-[#71717A]">
                Click any habit to filter all analytics charts to that habit
              </p>
            </div>
          </div>
          <span className="text-xs text-[#71717A] font-bold font-numeric">
            {habitBreakdown.length} habits ranked
          </span>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#FAF9F6] dark:bg-[#15151A] text-[10px] uppercase tracking-wider font-bold text-[#71717A] border-b border-[#E2DFD7] dark:border-[#24242A]">
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Habit</th>
                <th className="px-5 py-3">Rate</th>
                <th className="px-5 py-3">Check-Ins</th>
                <th className="px-5 py-3">Current Streak</th>
                <th className="px-5 py-3">Best Streak</th>
                <th className="px-5 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DFD7]/60 dark:divide-[#24242A] text-xs">
              {habitBreakdown.map((h, i) => {
                const isSelected = selectedHabitId === h.id;
                return (
                  <tr
                    key={h.id}
                    onClick={() => onSelectHabit(isSelected ? "all" : h.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[#E54837]/[0.07] dark:bg-[#FF5C4A]/[0.1]"
                        : "hover:bg-[#FAF9F6] dark:hover:bg-[#15151A]"
                    }`}
                  >
                    <td className="px-5 py-3.5 font-extrabold font-numeric">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] ${
                          i === 0
                            ? "bg-[#D99B26]/18 text-[#B45309] dark:text-[#F5B942]"
                            : i === 1
                            ? "bg-[#71717A]/15 text-[#52525B] dark:text-[#D4D4D8]"
                            : i === 2
                            ? "bg-[#E54837]/15 text-[#E54837] dark:text-[#FF5C4A]"
                            : "text-[#71717A]"
                        }`}
                      >
                        #{i + 1}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#141416] dark:text-[#FAFAFA]">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: h.color }}
                        />
                        <span className="truncate max-w-[200px]">{h.fullName}</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F5F4F0] dark:bg-[#1B1B22] text-[#71717A]">
                          {h.category}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold font-numeric w-9">{h.percent}%</span>
                        <div className="w-24 h-1.5 bg-[#ECEAE4] dark:bg-[#1B1B22] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${h.percent}%`, backgroundColor: h.color }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#52525B] dark:text-[#A1A1AA] font-numeric">
                      {h.completed} / {rangeLength}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 font-bold text-[#E54837] dark:text-[#FF5C4A] font-numeric">
                        <Flame className="w-3 h-3 fill-current" />
                        {h.streak}d
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#D99B26] dark:text-[#F5B942] font-numeric">
                      {h.bestStreak}d
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E54837] dark:text-[#FF5C4A]">
                        {isSelected ? "Active" : "Focus"}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SpotlightCard>
    </div>
  );
}
