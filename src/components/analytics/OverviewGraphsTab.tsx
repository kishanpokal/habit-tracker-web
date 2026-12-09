"use client";

import { useMemo, useState } from "react";
import { useTheme } from "next-themes";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Calendar,
  Layers,
  ShieldCheck,
  TrendingUp,
  Clock,
  BarChart2,
} from "lucide-react";
import ChartCard, { AnalyticsTooltip } from "./ChartCard";
import { Habit, HabitLog, addDays, getLocalDateString, getRisoChartPalette } from "./types";

type TrendMode = "volume" | "rate" | "cumulative";

interface OverviewGraphsTabProps {
  habits: Habit[];
  logs: HabitLog[];
  stats: {
    consistencyScore: number;
    completionRate: number;
    streakScore: number;
    perfectScore: number;
  };
  trendData: {
    name: string;
    fullDate: string;
    completed: number;
    rate: number;
    rollingAvg: number;
    cumulative: number;
  }[];
  weeklyRhythmData: { day: string; count: number; avg: number }[];
  weeklyCohortData: { week: string; completed: number; rate: number }[];
  weekOverWeekData: { day: string; thisWeek: number; lastWeek: number }[];
  routineStack14Data: {
    name: string;
    morning: number;
    afternoon: number;
    evening: number;
    anytime: number;
  }[];
}

/* Consistency Score Ring Gauge */
function ConsistencyScoreGauge({
  score,
  ratePart,
  streakPart,
  perfectPart,
  palette,
}: {
  score: number;
  ratePart: number;
  streakPart: number;
  perfectPart: number;
  palette: ReturnType<typeof getRisoChartPalette>;
}) {
  const circumference = 2 * Math.PI * 42;
  const clampedScore = Math.min(100, Math.max(0, score));
  const offset = circumference - (clampedScore / 100) * circumference;

  const tier =
    score >= 80
      ? {
          label: "Elite Momentum",
          badgeClass:
            "bg-[#FDECEB] dark:bg-[#F26457]/15 text-[#C53024] dark:text-[#F26457] border-[#C53024]/30 dark:border-[#F26457]/30",
        }
      : score >= 60
      ? {
          label: "Strong Rhythm",
          badgeClass:
            "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border-[#1E449E]/30 dark:border-[#6B94FF]/30",
        }
      : score >= 35
      ? {
          label: "Building Pace",
          badgeClass:
            "bg-[#FEF3C7] dark:bg-[#F5B942]/15 text-[#B45309] dark:text-[#F5B942] border-[#B45309]/30 dark:border-[#F5B942]/30",
        }
      : {
          label: "Getting Started",
          badgeClass:
            "bg-[#EEF3F8] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE] border-[#111524]/15 dark:border-[#F3F6FA]/14",
        };

  const ringStroke = score >= 80 ? palette.vermilion : palette.cobalt;

  const factors = [
    { label: "Completion Rate", weight: "50%", value: ratePart, color: palette.vermilion },
    { label: "Streak Depth", weight: "30%", value: streakPart, color: palette.cobalt },
    { label: "Perfect Days", weight: "20%", value: perfectPart, color: palette.amber },
  ];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="relative transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke="currentColor"
            strokeWidth="8.5"
            fill="none"
            className="text-[#E3EAF2] dark:text-[#1D2437]"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke={ringStroke}
            strokeWidth="8.5"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-[stroke-dashoffset] duration-200 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold font-display font-numeric text-[#111524] dark:text-[#F3F6FA]">
            {score}
          </span>
          <span className="font-mono text-[11px] font-semibold text-[#4A5568] dark:text-[#98A4BE]">
            Index
          </span>
        </div>
      </div>

      <span className={`font-mono text-xs font-bold px-3 py-1 rounded-md border ${tier.badgeClass}`}>
        {tier.label}
      </span>

      <div className="w-full space-y-2.5 pt-3 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12">
        {factors.map((f) => {
          const ratio = Math.min(100, Math.max(0, f.value)) / 100;
          return (
            <div key={f.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#4A5568] dark:text-[#98A4BE]">
                  {f.label}{" "}
                  <span className="font-mono text-[11px] opacity-80">({f.weight})</span>
                </span>
                <span className="font-mono font-bold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                  {f.value}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#E3EAF2] dark:bg-[#1D2437] overflow-hidden">
                <div
                  className="h-full w-full rounded-full origin-left transition-transform duration-200"
                  style={{ transform: `scaleX(${ratio})`, backgroundColor: f.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Interactive 16-Week Calendar Activity Heatmap */
function ActivityCalendarMatrix({
  logs,
  habits,
}: {
  logs: HabitLog[];
  habits: Habit[];
}) {
  const today = useMemo(() => getLocalDateString(new Date()), []);
  const [hovered, setHovered] = useState<{
    date: string;
    done: number;
    frozen: number;
  } | null>(null);

  const weeks = useMemo(() => {
    const dt = new Date(today + "T00:00:00");
    const dayOfWeek = dt.getDay() || 7;
    dt.setDate(dt.getDate() - dayOfWeek + 1);
    const currentMonday = getLocalDateString(dt);

    const cols: string[][] = [];
    for (let w = 15; w >= 0; w--) {
      const mon = addDays(currentMonday, -w * 7);
      cols.push(Array.from({ length: 7 }).map((_, d) => addDays(mon, d)));
    }
    return cols;
  }, [today]);

  const getIntensityClass = (intensity: number, frozenCount: number) => {
    if (intensity === 0 && frozenCount > 0) return "bg-[#B45309] dark:bg-[#F5B942]";
    if (intensity === 0)
      return "bg-[#EEF3F8] dark:bg-[#121726] border border-[#111524]/15 dark:border-[#F3F6FA]/14";
    if (intensity <= 0.33) return "bg-[#C53024]/30 dark:bg-[#F26457]/32";
    if (intensity <= 0.66) return "bg-[#C53024]/65 dark:bg-[#F26457]/68";
    return "bg-[#C53024] dark:bg-[#F26457]";
  };

  return (
    <div className="w-full flex flex-col justify-between gap-3">
      <div className="w-full overflow-x-auto pb-1 custom-scrollbar">
        <div className="inline-flex flex-col gap-1.5 min-w-max">
          <div className="flex items-center gap-1.5 pl-6">
            {weeks.map((week, wIdx) => {
              const firstDay = new Date(week[0] + "T00:00:00");
              const prevFirst = wIdx > 0 ? new Date(weeks[wIdx - 1][0] + "T00:00:00") : null;
              const showMonth =
                wIdx === 0 || (prevFirst && firstDay.getMonth() !== prevFirst.getMonth());
              return (
                <div
                  key={wIdx}
                  className="w-4 font-mono text-[10px] font-bold text-[#4A5568] dark:text-[#98A4BE]"
                >
                  {showMonth ? firstDay.toLocaleDateString("en-US", { month: "short" }) : ""}
                </div>
              );
            })}
          </div>

          <div className="flex gap-1.5">
            <div className="flex flex-col justify-between py-0.5 pr-1 font-mono text-[10px] font-bold text-[#4A5568] dark:text-[#98A4BE] w-5">
              <span>M</span>
              <span>W</span>
              <span>F</span>
              <span>S</span>
            </div>

            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1.5">
                {week.map((dateStr) => {
                  const isFuture = dateStr > today;
                  if (isFuture) {
                    return (
                      <div
                        key={dateStr}
                        className="w-4 h-4 rounded-[3px] opacity-30 bg-[#E3EAF2] dark:bg-[#1D2437]"
                      />
                    );
                  }
                  const dayDone = logs.filter((l) => l.date === dateStr && l.completed).length;
                  const dayFrozen = logs.filter((l) => l.date === dateStr && l.isFrozen).length;
                  const intensity = habits.length === 0 ? 0 : Math.min(1, dayDone / habits.length);

                  return (
                    <div
                      key={dateStr}
                      onMouseEnter={() =>
                        setHovered({ date: dateStr, done: dayDone, frozen: dayFrozen })
                      }
                      onClick={() =>
                        setHovered({ date: dateStr, done: dayDone, frozen: dayFrozen })
                      }
                      onMouseLeave={() => setHovered(null)}
                      title={`${new Date(dateStr + "T00:00:00").toLocaleDateString()}: ${dayDone}/${
                        habits.length
                      } completed`}
                      className={`w-4 h-4 rounded-[3px] transition-transform hover:scale-125 cursor-default ${getIntensityClass(
                        intensity,
                        dayFrozen
                      )} ${
                        dateStr === today
                          ? "ring-2 ring-[#1E449E] dark:ring-[#6B94FF]"
                          : ""
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] font-semibold pt-2 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12">
        <span>
          {hovered
            ? `${new Date(hovered.date + "T00:00:00").toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}: ${hovered.done}/${habits.length} completed${
                hovered.frozen > 0 ? ` · ${hovered.frozen} shielded` : ""
              }`
            : "16-Week Daily Density (hover tiles to inspect)"}
        </span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded-[2px] bg-[#EEF3F8] dark:bg-[#121726] border border-[#111524]/20 dark:border-[#F3F6FA]/20" />
          <span className="w-3 h-3 rounded-[2px] bg-[#C53024]/30 dark:bg-[#F26457]/32" />
          <span className="w-3 h-3 rounded-[2px] bg-[#C53024]/65 dark:bg-[#F26457]/68" />
          <span className="w-3 h-3 rounded-[2px] bg-[#C53024] dark:bg-[#F26457]" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

export default function OverviewGraphsTab({
  habits,
  logs,
  stats,
  trendData,
  weeklyRhythmData,
  weeklyCohortData,
  weekOverWeekData,
  routineStack14Data,
}: OverviewGraphsTabProps) {
  const { resolvedTheme } = useTheme();
  const [trendMode, setTrendMode] = useState<TrendMode>("volume");

  const isDark = resolvedTheme === "dark";
  const palette = getRisoChartPalette(isDark);

  const maxWeekdayCount = Math.max(1, ...weeklyRhythmData.map((d) => d.count));

  const thisWeekSum = weekOverWeekData.reduce((s, d) => s + d.thisWeek, 0);
  const lastWeekSum = weekOverWeekData.reduce((s, d) => s + d.lastWeek, 0);
  const wowDelta =
    lastWeekSum > 0
      ? Math.round(((thisWeekSum - lastWeekSum) / lastWeekSum) * 100)
      : thisWeekSum > 0
      ? 100
      : 0;

  return (
    <div className="space-y-5">
      {/* Row 1: Consistency Index (4) + Momentum Trajectory (8) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartCard
          className="lg:col-span-4"
          title="Consistency Index"
          description="Weighted score across rate, streaks & perfect days"
          accentColor="#1E449E"
          icon={<ShieldCheck className="w-4 h-4" />}
        >
          <ConsistencyScoreGauge
            score={stats.consistencyScore}
            ratePart={stats.completionRate}
            streakPart={stats.streakScore}
            perfectPart={stats.perfectScore}
            palette={palette}
          />
        </ChartCard>

        <ChartCard
          className="lg:col-span-8"
          title="Momentum Trajectory"
          description={
            trendMode === "volume"
              ? "Daily completions with 7-day smoothed moving average"
              : trendMode === "rate"
              ? "Daily completion percentage vs 80% consistency target"
              : "Compounding cumulative check-ins across the selected window"
          }
          accentColor="#C53024"
          icon={<TrendingUp className="w-4 h-4" />}
          headerAction={
            <div
              role="group"
              aria-label="Momentum metric view"
              className="flex flex-wrap items-center gap-1 bg-[#EEF3F8] dark:bg-[#0E121E] p-1 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/14"
            >
              {[
                { id: "volume", label: "Volume + Avg" },
                { id: "rate", label: "Rate %" },
                { id: "cumulative", label: "Cumulative" },
              ].map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setTrendMode(m.id as TrendMode)}
                  aria-pressed={trendMode === m.id}
                  className={`min-h-[44px] px-2.5 py-1.5 rounded-md text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                    trendMode === m.id
                      ? "bg-white dark:bg-[#161B2A] text-[#111524] dark:text-[#F3F6FA] border border-[#111524]/25 dark:border-[#F3F6FA]/25 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#6B94FF]"
                      : "text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] border border-transparent"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          }
        >
          <div className="w-full h-[280px] min-h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              {trendMode === "volume" ? (
                <ComposedChart data={trendData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: palette.tick, fontSize: 11 }}
                    minTickGap={24}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: palette.tick, fontSize: 11 }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    content={<AnalyticsTooltip />}
                    cursor={{ stroke: palette.cursorStroke, strokeDasharray: "3 3" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    name="Daily Done"
                    stroke={palette.vermilion}
                    strokeWidth={2.2}
                    fill={palette.vermilion}
                    fillOpacity={0.14}
                  />
                  <Line
                    type="monotone"
                    dataKey="rollingAvg"
                    name="7d Moving Avg"
                    stroke={palette.cobalt}
                    strokeWidth={2.5}
                    dot={false}
                  />
                </ComposedChart>
              ) : trendMode === "rate" ? (
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: palette.tick, fontSize: 11 }}
                    minTickGap={24}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: palette.tick, fontSize: 11 }}
                    domain={[0, 100]}
                  />
                  <Tooltip
                    content={<AnalyticsTooltip />}
                    cursor={{ stroke: palette.cursorStroke, strokeDasharray: "3 3" }}
                  />
                  <ReferenceLine
                    y={80}
                    stroke={palette.amber}
                    strokeDasharray="4 4"
                    strokeOpacity={0.85}
                  />
                  <Area
                    type="monotone"
                    dataKey="rate"
                    name="Execution Rate %"
                    stroke={palette.cobalt}
                    strokeWidth={2.5}
                    fill={palette.cobalt}
                    fillOpacity={0.14}
                  />
                </AreaChart>
              ) : (
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: palette.tick, fontSize: 11 }}
                    minTickGap={24}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: palette.tick, fontSize: 11 }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    content={<AnalyticsTooltip />}
                    cursor={{ stroke: palette.cursorStroke, strokeDasharray: "3 3" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulative"
                    name="Total Check-Ins"
                    stroke={palette.teal}
                    strokeWidth={2.5}
                    fill={palette.teal}
                    fillOpacity={0.14}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 2: Weekday Rhythm (4) + Weekly Cohorts (5) + This vs Last Week (3) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
        <ChartCard
          className="xl:col-span-4"
          title="Weekday Rhythm"
          description="Completions grouped by day of week"
          accentColor="#1E449E"
          icon={<Calendar className="w-4 h-4" />}
        >
          <div className="w-full h-[240px] min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyRhythmData} margin={{ top: 8, right: 8, left: -26, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                  allowDecimals={false}
                />
                <Tooltip content={<AnalyticsTooltip />} cursor={{ fill: palette.cursorFill }} />
                <Bar dataKey="count" name="Completions" radius={[6, 6, 0, 0]}>
                  {weeklyRhythmData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.count === maxWeekdayCount && entry.count > 0
                          ? palette.vermilion
                          : palette.cobalt
                      }
                      fillOpacity={entry.count === maxWeekdayCount ? 1 : 0.82}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="xl:col-span-5"
          title="Weekly Cohort Trajectory"
          description="Week-over-week rate % & volume progression"
          badge="Multi-Week"
          accentColor="#B45309"
          icon={<BarChart2 className="w-4 h-4" />}
        >
          <div className="w-full h-[240px] min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={weeklyCohortData}
                margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />
                <XAxis
                  dataKey="week"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <YAxis
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                  domain={[0, 100]}
                />
                <YAxis yAxisId="right" orientation="right" hide />
                <Tooltip content={<AnalyticsTooltip />} cursor={{ fill: palette.cursorFill }} />
                <Bar
                  yAxisId="right"
                  dataKey="completed"
                  name="Check-Ins"
                  fill={palette.cobalt}
                  fillOpacity={0.28}
                  radius={[5, 5, 0, 0]}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="rate"
                  name="Weekly Rate %"
                  stroke={palette.vermilion}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: palette.vermilion, strokeWidth: 0 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="md:col-span-2 xl:col-span-3"
          title="This Week vs Last Week"
          description="Rolling 7-day direct pace comparison"
          badge={wowDelta >= 0 ? `+${wowDelta}% WoW` : `${wowDelta}% WoW`}
          accentColor="#C53024"
          icon={<Activity className="w-4 h-4" />}
        >
          <div className="w-full h-[240px] min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weekOverWeekData}
                margin={{ top: 8, right: 8, left: -26, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                  allowDecimals={false}
                />
                <Tooltip content={<AnalyticsTooltip />} cursor={{ fill: palette.cursorFill }} />
                <Bar
                  dataKey="lastWeek"
                  name="Last Week"
                  fill={palette.mutedBar}
                  fillOpacity={0.55}
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="thisWeek"
                  name="This Week"
                  fill={palette.vermilion}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 3: 14-Day Routine Stack Flow (6) + 16-Week Matrix (6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartCard
          className="lg:col-span-6"
          title="14-Day Routine Stack Flow"
          description="Morning, Noon, Evening & Anytime completions stacked daily"
          accentColor="#0F766E"
          icon={<Clock className="w-4 h-4" />}
        >
          <div className="w-full h-[230px] min-h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={routineStack14Data}
                margin={{ top: 8, right: 8, left: -26, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                  minTickGap={16}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                  allowDecimals={false}
                />
                <Tooltip content={<AnalyticsTooltip />} cursor={{ fill: palette.cursorFill }} />
                <Bar dataKey="morning" name="Morning" stackId="routine" fill={palette.vermilion} />
                <Bar dataKey="afternoon" name="Afternoon" stackId="routine" fill={palette.amber} />
                <Bar dataKey="evening" name="Evening" stackId="routine" fill={palette.cobalt} />
                <Bar
                  dataKey="anytime"
                  name="Anytime"
                  stackId="routine"
                  fill={palette.teal}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 font-mono text-[11px] font-semibold text-[#4A5568] dark:text-[#98A4BE]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#C53024] dark:bg-[#F26457]" /> Morning
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#B45309] dark:bg-[#F5B942]" /> Afternoon
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#1E449E] dark:bg-[#6B94FF]" /> Evening
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0F766E] dark:bg-[#2DD4BF]" /> Anytime
            </span>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-6"
          title="16-Week Activity Matrix"
          description="Structured 7-day calendar density across all habits"
          accentColor="#C53024"
          icon={<Layers className="w-4 h-4" />}
        >
          <div className="min-h-[250px] flex flex-col justify-center">
            <ActivityCalendarMatrix logs={logs} habits={habits} />
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
