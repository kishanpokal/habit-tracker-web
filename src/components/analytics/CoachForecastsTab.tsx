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
import { getRisoChartPalette } from "./types";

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
  const isDark = resolvedTheme === "dark";
  const palette = getRisoChartPalette(isDark);

  return (
    <div className="space-y-5">
      {/* Row 1: 30-Day Compounding Forecast (8) + Day/Time Split (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartCard
          className="lg:col-span-8"
          title="30-Day Compounding Forecast"
          description={`Projected from your ${dailyPace.toFixed(1)}/day pace vs a +20% stretch trajectory`}
          badge={`Next Goal: ${nextMilestone} check-ins`}
          accentColor="#C53024"
          icon={<TrendingUp className="w-4 h-4" />}
        >
          <div className="w-full h-[280px] min-h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={forecastData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                  minTickGap={22}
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
                  dataKey="stretch"
                  name="+20% Stretch Pace"
                  stroke={palette.amber}
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill={palette.amber}
                  fillOpacity={0.1}
                />
                <Line
                  type="monotone"
                  dataKey="steady"
                  name="Current Pace Projection"
                  stroke={palette.cobalt}
                  strokeWidth={2.2}
                  strokeDasharray="5 5"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  name="Actual Cumulative"
                  stroke={palette.vermilion}
                  strokeWidth={2.6}
                  fill={palette.vermilion}
                  fillOpacity={0.16}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#4A5568] dark:text-[#98A4BE] font-medium">
              At current pace, you reach{" "}
              <strong className="text-[#111524] dark:text-[#F3F6FA] font-mono font-numeric">
                {projectedTotal30d}
              </strong>{" "}
              cumulative check-ins in 30 days.
            </span>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-bold text-[#4A5568] dark:text-[#98A4BE]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#C53024] dark:bg-[#F26457]" /> Actual
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#1E449E] dark:bg-[#6B94FF]" /> Steady
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#B45309] dark:bg-[#F5B942]" /> +20% Stretch
              </span>
            </div>
          </div>
        </ChartCard>

        {/* Weekday vs Weekend + Routine Efficiency */}
        <ChartCard
          className="lg:col-span-4"
          title="Rhythm Balance"
          description="Weekday vs Weekend output & time-block efficiency"
          accentColor="#1E449E"
          icon={<Compass className="w-4 h-4" />}
        >
          <div className="space-y-4">
            <div className="w-full h-[140px] min-h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weekdayVsWeekend}
                  margin={{ top: 6, right: 8, left: -24, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.grid} />
                  <XAxis
                    dataKey="group"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: palette.tick, fontSize: 10, fontWeight: 700 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: palette.tick, fontSize: 11 }}
                  />
                  <Tooltip content={<AnalyticsTooltip />} cursor={{ fill: palette.cursorFill }} />
                  <Bar dataKey="avgPerDay" name="Avg / Day" radius={[6, 6, 0, 0]}>
                    {weekdayVsWeekend.map((_, idx) => (
                      <Cell key={idx} fill={idx === 0 ? palette.vermilion : palette.cobalt} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12">
              <p className="font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
                Time-Block Consistency
              </p>
              {routineEfficiency.length > 0 ? (
                routineEfficiency.map((item) => {
                  const BlockIcon =
                    item.block === "Morning"
                      ? Sun
                      : item.block === "Afternoon"
                      ? Sunset
                      : item.block === "Evening"
                      ? Moon
                      : Clock;
                  const blockColor =
                    item.block === "Morning"
                      ? palette.vermilion
                      : item.block === "Afternoon"
                      ? palette.amber
                      : item.block === "Evening"
                      ? palette.cobalt
                      : palette.teal;
                  const ratio = Math.min(100, Math.max(0, item.ratePct)) / 100;

                  return (
                    <div key={item.block} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#111524] dark:text-[#F3F6FA] flex items-center gap-1.5">
                          <BlockIcon className="w-3.5 h-3.5" style={{ color: blockColor }} />
                          {item.block}
                        </span>
                        <span className="font-mono font-bold font-numeric text-[#4A5568] dark:text-[#98A4BE]">
                          {item.ratePct}% ({item.completed})
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#E3EAF2] dark:bg-[#1D2437] overflow-hidden">
                        <div
                          className="h-full w-full rounded-full origin-left transition-transform duration-200"
                          style={{ transform: `scaleX(${ratio})`, backgroundColor: blockColor }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                  Add habits with Morning, Afternoon, Evening, or Anytime blocks to view efficiency.
                </p>
              )}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Row 2: Diagnostic Pattern & Coach Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((item, idx) => {
          const isPositive = item.type === "positive";
          const isWarning = item.type === "warning";

          return (
            <SpotlightCard key={idx} hoverLift className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${
                      isPositive
                        ? "bg-[#FDECEB] dark:bg-[#F26457]/15 border-[#C53024]/30 dark:border-[#F26457]/30 text-[#C53024] dark:text-[#F26457]"
                        : isWarning
                        ? "bg-[#FEF3C7] dark:bg-[#F5B942]/15 border-[#B45309]/30 dark:border-[#F5B942]/30 text-[#B45309] dark:text-[#F5B942]"
                        : "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border-[#1E449E]/30 dark:border-[#6B94FF]/30 text-[#1E449E] dark:text-[#6B94FF]"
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
                  <h3 className="font-display font-bold text-sm text-[#111524] dark:text-[#F3F6FA]">
                    {item.title}
                  </h3>
                </div>

                <span
                  className={`font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md border flex-shrink-0 ${
                    isPositive
                      ? "bg-[#FDECEB] dark:bg-[#F26457]/15 border-[#C53024]/25 dark:border-[#F26457]/25 text-[#C53024] dark:text-[#F26457]"
                      : isWarning
                      ? "bg-[#FEF3C7] dark:bg-[#F5B942]/15 border-[#B45309]/25 dark:border-[#F5B942]/25 text-[#B45309] dark:text-[#F5B942]"
                      : "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border-[#1E449E]/25 dark:border-[#6B94FF]/25 text-[#1E449E] dark:text-[#6B94FF]"
                  }`}
                >
                  {isPositive ? "Strength" : isWarning ? "Watch" : "Strategy"}
                </span>
              </div>

              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] leading-relaxed sm:pl-11">
                {item.desc}
              </p>
            </SpotlightCard>
          );
        })}
      </div>

      {insights.length === 0 && (
        <SpotlightCard className="p-8 text-center">
          <Sparkles className="w-7 h-7 mx-auto text-[#C53024] dark:text-[#F26457] mb-2" />
          <p className="text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
            Check in for a few days to unlock personalized coaching patterns.
          </p>
        </SpotlightCard>
      )}
    </div>
  );
}
