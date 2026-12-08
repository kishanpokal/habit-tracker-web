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
import { Habit, HabitLog, addDays, getLocalDateString } from "./types";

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

/* ─── Consistency Score Ring Gauge ─── */
function ConsistencyScoreGauge({
  score,
  ratePart,
  streakPart,
  perfectPart,
}: {
  score: number;
  ratePart: number;
  streakPart: number;
  perfectPart: number;
}) {
  const circumference = 2 * Math.PI * 42;
  const offset = circumference - (score / 100) * circumference;

  const tier =
    score >= 80
      ? { label: "Elite Momentum", badgeClass: "bg-[#E54837]/12 text-[#E54837] dark:text-[#FF5C4A] border-[#E54837]/25" }
      : score >= 60
      ? { label: "Strong Rhythm", badgeClass: "bg-[#D99B26]/12 text-[#D99B26] dark:text-[#F5B942] border-[#D99B26]/25" }
      : score >= 35
      ? { label: "Building Pace", badgeClass: "bg-[#F5F4F0] dark:bg-[#1A1A22] text-[#141416] dark:text-[#FAFAFA] border-[#E2DFD7] dark:border-[#2A2A34]" }
      : { label: "Getting Started", badgeClass: "bg-[#F5F4F0] dark:bg-[#1A1A22] text-[#71717A] border-[#E2DFD7] dark:border-[#2A2A34]" };

  const factors = [
    { label: "Completion Rate", weight: "50%", value: ratePart, color: "#FF5C4A" },
    { label: "Streak Depth", weight: "30%", value: streakPart, color: "#F5B942" },
    { label: "Perfect Days", weight: "20%", value: perfectPart, color: "#FB7185" },
  ];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute inset-4 rounded-full blur-xl opacity-25 bg-gradient-to-tr from-[#FF5C4A] to-[#F5B942]"
        />
        <svg className="relative transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
          <defs>
            <linearGradient id="consistencyRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF5C4A" />
              <stop offset="100%" stopColor="#F5B942" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke="currentColor"
            strokeWidth="8.5"
            fill="none"
            className="text-[#ECEAE4] dark:text-[#1D1D24]"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke="url(#consistencyRingGrad)"
            strokeWidth="8.5"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black font-display font-numeric text-[#141416] dark:text-[#FAFAFA]">
            {score}
          </span>
          <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-[0.16em]">
            Index
          </span>
        </div>
      </div>

      <span className={`text-xs font-bold px-3.5 py-1 rounded-full border ${tier.badgeClass}`}>
        {tier.label}
      </span>

      <div className="w-full space-y-2.5 pt-3 border-t border-[#E2DFD7]/70 dark:border-[#24242A]">
        {factors.map((f) => (
          <div key={f.label} className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#52525B] dark:text-[#A1A1AA]">
                {f.label}{" "}
                <span className="text-[10px] text-[#71717A] font-normal">({f.weight})</span>
              </span>
              <span className="font-black font-numeric text-[#141416] dark:text-[#FAFAFA]">
                {f.value}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#ECEAE4] dark:bg-[#1B1B22] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, f.value)}%`, backgroundColor: f.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Interactive 16-Week Calendar Activity Heatmap ─── */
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
    if (intensity === 0 && frozenCount > 0) return "bg-[#F5B942]";
    if (intensity === 0)
      return "bg-[#ECEAE4] dark:bg-[#1B1B22] border border-[#E2DFD7]/70 dark:border-[#26262F]";
    if (intensity <= 0.33) return "bg-[#E54837]/30 dark:bg-[#FF5C4A]/32";
    if (intensity <= 0.66) return "bg-[#E54837]/65 dark:bg-[#FF5C4A]/68";
    return "bg-[#E54837] dark:bg-[#FF5C4A]";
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
                <div key={wIdx} className="w-4 text-[10px] font-bold text-[#71717A]">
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

            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1.5">
                {week.map((dateStr) => {
                  const isFuture = dateStr > today;
                  if (isFuture) {
                    return (
                      <div
                        key={dateStr}
                        className="w-4 h-4 rounded-[4px] opacity-20 bg-[#ECEAE4] dark:bg-[#1A1A20]"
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
                      onMouseLeave={() => setHovered(null)}
                      title={`${new Date(dateStr + "T00:00:00").toLocaleDateString()}: ${dayDone}/${
                        habits.length
                      } completed`}
                      className={`w-4 h-4 rounded-[4px] transition-transform hover:scale-125 cursor-default ${getIntensityClass(
                        intensity,
                        dayFrozen
                      )} ${dateStr === today ? "ring-1 ring-[#141416] dark:ring-[#FAFAFA]" : ""}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#71717A] font-bold pt-2 border-t border-[#E2DFD7]/60 dark:border-[#24242A]">
        <span>
          {hovered
            ? `${new Date(hovered.date + "T00:00:00").toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}: ${hovered.done}/${habits.length} completed${
                hovered.frozen > 0 ? ` • ${hovered.frozen} shielded` : ""
              }`
            : "16-Week Daily Density (hover tiles to inspect)"}
        </span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded-[3px] bg-[#ECEAE4] dark:bg-[#1B1B22] border border-[#E2DFD7] dark:border-[#26262F]" />
          <span className="w-3 h-3 rounded-[3px] bg-[#E54837]/30 dark:bg-[#FF5C4A]/32" />
          <span className="w-3 h-3 rounded-[3px] bg-[#E54837]/65 dark:bg-[#FF5C4A]/68" />
          <span className="w-3 h-3 rounded-[3px] bg-[#E54837] dark:bg-[#FF5C4A]" />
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

  const isDark = resolvedTheme !== "light";
  const gridColor = isDark ? "#24242E" : "#E2DFD7";
  const tickColor = isDark ? "#8E8E98" : "#71717A";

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
      {/* ━━━━━ ROW 1: CONSISTENCY INDEX (4) + INTERACTIVE MOMENTUM TRAJECTORY (8) ━━━━━ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartCard
          className="lg:col-span-4"
          title="Consistency Index"
          description="Weighted score across rate, streaks & perfect days"
          icon={<ShieldCheck className="w-4 h-4" />}
        >
          <ConsistencyScoreGauge
            score={stats.consistencyScore}
            ratePart={stats.completionRate}
            streakPart={stats.streakScore}
            perfectPart={stats.perfectScore}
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
          icon={<TrendingUp className="w-4 h-4" />}
          headerAction={
            <div className="flex items-center bg-[#F5F4F0] dark:bg-[#17171E] p-0.5 rounded-xl border border-[#E2DFD7] dark:border-[#26262F]">
              {[
                { id: "volume", label: "Volume + Avg" },
                { id: "rate", label: "Rate %" },
                { id: "cumulative", label: "Cumulative" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setTrendMode(m.id as TrendMode)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                    trendMode === m.id
                      ? "bg-white dark:bg-[#24242E] text-[#141416] dark:text-[#FAFAFA] shadow-xs"
                      : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          }
        >
          <div className="w-full h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              {trendMode === "volume" ? (
                <ComposedChart data={trendData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="vermilionArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF5C4A" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#FF5C4A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickColor, fontSize: 10 }}
                    minTickGap={24}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickColor, fontSize: 10 }}
                    allowDecimals={false}
                  />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    name="Daily Done"
                    stroke="#FF5C4A"
                    strokeWidth={2.2}
                    fill="url(#vermilionArea)"
                  />
                  <Line
                    type="monotone"
                    dataKey="rollingAvg"
                    name="7d Moving Avg"
                    stroke="#F5B942"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </ComposedChart>
              ) : trendMode === "rate" ? (
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="champagneRateArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F5B942" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#F5B942" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickColor, fontSize: 10 }}
                    minTickGap={24}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickColor, fontSize: 10 }}
                    domain={[0, 100]}
                  />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <ReferenceLine
                    y={80}
                    stroke="#E54837"
                    strokeDasharray="4 4"
                    strokeOpacity={0.65}
                  />
                  <Area
                    type="monotone"
                    dataKey="rate"
                    name="Execution Rate %"
                    stroke="#F5B942"
                    strokeWidth={2.5}
                    fill="url(#champagneRateArea)"
                  />
                </AreaChart>
              ) : (
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cumulArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E54837" stopOpacity={0.36} />
                      <stop offset="95%" stopColor="#D99B26" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickColor, fontSize: 10 }}
                    minTickGap={24}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickColor, fontSize: 10 }}
                    allowDecimals={false}
                  />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="cumulative"
                    name="Total Check-Ins"
                    stroke="#FF5C4A"
                    strokeWidth={2.5}
                    fill="url(#cumulArea)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* ━━━━━ ROW 2: WEEKDAY RHYTHM + WEEKLY COHORTS + THIS VS LAST WEEK ━━━━━ */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <ChartCard
          title="Weekday Rhythm"
          description="Completions grouped by day of week"
          icon={<Calendar className="w-4 h-4" />}
        >
          <div className="w-full h-[225px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyRhythmData} margin={{ top: 8, right: 8, left: -26, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                  allowDecimals={false}
                />
                <Tooltip content={<AnalyticsTooltip />} />
                <Bar dataKey="count" name="Completions" radius={[8, 8, 2, 2]}>
                  {weeklyRhythmData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.count === maxWeekdayCount && entry.count > 0 ? "#F5B942" : "#FF5C4A"}
                      fillOpacity={entry.count === maxWeekdayCount ? 1 : 0.78}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Weekly Cohort Trajectory"
          description="Week-over-week rate % & volume progression"
          badge="Multi-Week"
          accentColor="#F5B942"
          icon={<BarChart2 className="w-4 h-4" />}
        >
          <div className="w-full h-[225px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={weeklyCohortData}
                margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="week"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                />
                <YAxis
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                  domain={[0, 100]}
                />
                <YAxis yAxisId="right" orientation="right" hide />
                <Tooltip content={<AnalyticsTooltip />} />
                <Bar
                  yAxisId="right"
                  dataKey="completed"
                  name="Check-Ins"
                  fill="#FF5C4A"
                  fillOpacity={0.3}
                  radius={[6, 6, 0, 0]}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="rate"
                  name="Weekly Rate %"
                  stroke="#F5B942"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#F5B942", strokeWidth: 0 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="This Week vs Last Week"
          description="Rolling 7-day direct pace comparison"
          badge={wowDelta >= 0 ? `+${wowDelta}% WoW` : `${wowDelta}% WoW`}
          icon={<Activity className="w-4 h-4" />}
        >
          <div className="w-full h-[225px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weekOverWeekData}
                margin={{ top: 8, right: 8, left: -26, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                  allowDecimals={false}
                />
                <Tooltip content={<AnalyticsTooltip />} />
                <Bar dataKey="lastWeek" name="Last Week" fill="#71717A" fillOpacity={0.45} radius={[4, 4, 0, 0]} />
                <Bar dataKey="thisWeek" name="This Week" fill="#FF5C4A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* ━━━━━ ROW 3: 14-DAY ROUTINE STACK FLOW (6) + 16-WEEK MATRIX (6) ━━━━━ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartCard
          className="lg:col-span-6"
          title="14-Day Routine Stack Flow"
          description="Morning, Noon, Evening & Anytime completions stacked daily"
          icon={<Clock className="w-4 h-4" />}
        >
          <div className="w-full h-[215px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={routineStack14Data}
                margin={{ top: 8, right: 8, left: -26, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                  minTickGap={16}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                  allowDecimals={false}
                />
                <Tooltip content={<AnalyticsTooltip />} />
                <Bar dataKey="morning" name="Morning" stackId="routine" fill="#FF5C4A" />
                <Bar dataKey="afternoon" name="Afternoon" stackId="routine" fill="#F5B942" />
                <Bar dataKey="evening" name="Evening" stackId="routine" fill="#A855F7" />
                <Bar
                  dataKey="anytime"
                  name="Anytime"
                  stackId="routine"
                  fill="#71717A"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#E2DFD7]/60 dark:border-[#24242A] text-[10px] font-bold text-[#71717A]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FF5C4A]" /> Morning
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#F5B942]" /> Afternoon
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#A855F7]" /> Evening
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#71717A]" /> Anytime
            </span>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-6"
          title="16-Week Activity Matrix"
          description="Structured 7-day calendar density across all habits"
          icon={<Layers className="w-4 h-4" />}
        >
          <ActivityCalendarMatrix logs={logs} habits={habits} />
        </ChartCard>
      </div>
    </div>
  );
}
