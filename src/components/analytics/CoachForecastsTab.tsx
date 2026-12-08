"use client";

import { useTheme } from "next-themes";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Compass,
  Flame,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Clock,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import ChartCard, { AnalyticsTooltip } from "./ChartCard";

export interface CoachInsight {
  title: string;
  desc: string;
  type: "positive" | "warning" | "tip";
}

interface CoachForecastsTabProps {
  forecastData: {
    label: string;
    actual?: number;
    steady?: number;
    stretch?: number;
  }[];
  nextMilestone: number;
  projectedTotal30d: number;
  dailyPace: number;
  weekdayVsWeekend: { group: string; avgPerDay: number; sharePct: number }[];
  routineEfficiency: { block: string; completed: number; ratePct: number; color: string }[];
  insights: CoachInsight[];
}

export default function CoachForecastsTab({
  forecastData,
  nextMilestone,
  projectedTotal30d,
  dailyPace,
  weekdayVsWeekend,
  routineEfficiency,
  insights,
}: CoachForecastsTabProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";
  const gridColor = isDark ? "#24242E" : "#E2DFD7";
  const tickColor = isDark ? "#8E8E98" : "#71717A";

  return (
    <div className="space-y-5">
      {/* ━━━━━ ROW 1: 30-DAY COMPOUNDING FORECAST (8) + DAY/TIME SPLIT (4) ━━━━━ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartCard
          className="lg:col-span-8"
          title="30-Day Compounding Forecast"
          description={`Projected from your ${dailyPace.toFixed(1)}/day pace vs a +20% stretch trajectory`}
          badge={`Next Goal: ${nextMilestone} check-ins`}
          accentColor="#F5B942"
          icon={<TrendingUp className="w-4 h-4" />}
        >
          <div className="w-full h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={forecastData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="forecastStretchGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F5B942" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#F5B942" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="forecastActualGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5C4A" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#FF5C4A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: tickColor, fontSize: 10 }}
                  minTickGap={22}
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
                  dataKey="stretch"
                  name="+20% Stretch Pace"
                  stroke="#F5B942"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="url(#forecastStretchGrad)"
                />
                <Line
                  type="monotone"
                  dataKey="steady"
                  name="Current Pace Projection"
                  stroke="#FF5C4A"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  name="Actual Cumulative"
                  stroke="#FF5C4A"
                  strokeWidth={2.8}
                  fill="url(#forecastActualGrad)"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-[#E2DFD7]/60 dark:border-[#24242A] flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="text-[#52525B] dark:text-[#A1A1AA] font-medium">
              At current pace, you reach{" "}
              <strong className="text-[#141416] dark:text-[#FAFAFA] font-numeric">
                {projectedTotal30d}
              </strong>{" "}
              cumulative check-ins in 30 days.
            </span>
            <div className="flex items-center gap-3 text-[10px] font-bold text-[#71717A]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-[#FF5C4A]" /> Actual / Steady
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-[#F5B942]" /> +20% Stretch
              </span>
            </div>
          </div>
        </ChartCard>

        {/* Weekday vs Weekend + Routine Efficiency */}
        <ChartCard
          className="lg:col-span-4"
          title="Rhythm Balance"
          description="Weekday vs Weekend output & time-block efficiency"
          icon={<Compass className="w-4 h-4" />}
        >
          <div className="space-y-4">
            <div className="w-full h-[125px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weekdayVsWeekend}
                  margin={{ top: 6, right: 8, left: -24, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis
                    dataKey="group"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickColor, fontSize: 10, fontWeight: 700 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickColor, fontSize: 10 }}
                  />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Bar dataKey="avgPerDay" name="Avg / Day" radius={[8, 8, 2, 2]}>
                    {weekdayVsWeekend.map((_, idx) => (
                      <Cell key={idx} fill={idx === 0 ? "#FF5C4A" : "#F5B942"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#E2DFD7]/70 dark:border-[#24242A]">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                Time-Block Consistency
              </p>
              {routineEfficiency.map((item) => {
                const BlockIcon =
                  item.block === "Morning"
                    ? Sun
                    : item.block === "Afternoon"
                    ? Sunset
                    : item.block === "Evening"
                    ? Moon
                    : Clock;
                return (
                  <div key={item.block} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#141416] dark:text-[#FAFAFA] flex items-center gap-1.5">
                        <BlockIcon className="w-3 h-3" style={{ color: item.color }} />
                        {item.block}
                      </span>
                      <span className="font-black font-numeric text-[#52525B] dark:text-[#A1A1AA]">
                        {item.ratePct}% ({item.completed})
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#ECEAE4] dark:bg-[#1B1B22] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${item.ratePct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* ━━━━━ ROW 2: DIAGNOSTIC PATTERN & COACH CARDS ━━━━━ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((item, idx) => {
          const isPositive = item.type === "positive";
          const isWarning = item.type === "warning";
          const accent = isPositive ? "#E54837" : isWarning ? "#D99B26" : "#71717A";

          return (
            <SpotlightCard
              key={idx}
              hoverLift
              accentColor={accent}
              spotlightOpacity={0.08}
              className="p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      isPositive
                        ? "bg-[#E54837]/12 text-[#E54837] dark:text-[#FF5C4A]"
                        : isWarning
                        ? "bg-[#D99B26]/12 text-[#D99B26] dark:text-[#F5B942]"
                        : "bg-[#F5F4F0] dark:bg-[#1A1A22] text-[#71717A]"
                    }`}
                  >
                    {isPositive ? (
                      <Flame className="w-4 h-4" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <Lightbulb className="w-4 h-4" />
                    )}
                  </div>
                  <h3 className="font-extrabold font-display text-sm text-[#141416] dark:text-[#FAFAFA]">
                    {item.title}
                  </h3>
                </div>

                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    isPositive
                      ? "bg-[#E54837]/10 text-[#E54837] dark:text-[#FF5C4A]"
                      : isWarning
                      ? "bg-[#D99B26]/10 text-[#D99B26] dark:text-[#F5B942]"
                      : "bg-[#ECEAE4] dark:bg-[#1D1D24] text-[#71717A]"
                  }`}
                >
                  {isPositive ? "Strength" : isWarning ? "Watch" : "Strategy"}
                </span>
              </div>

              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed pl-10.5">
                {item.desc}
              </p>
            </SpotlightCard>
          );
        })}
      </div>

      {insights.length === 0 && (
        <SpotlightCard className="p-8 text-center">
          <Sparkles className="w-7 h-7 mx-auto text-[#E54837] dark:text-[#FF5C4A] mb-2" />
          <p className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA]">
            Check in for a few days to unlock personalized coaching patterns.
          </p>
        </SpotlightCard>
      )}
    </div>
  );
}
