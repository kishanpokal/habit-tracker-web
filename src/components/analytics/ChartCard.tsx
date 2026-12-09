"use client";

import React from "react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  fill?: string;
  unit?: string;
}

export function AnalyticsTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div
      style={{
        backgroundColor: "var(--surface)",
        color: "var(--foreground)",
      }}
      className="rounded-xl border border-[#111524]/25 dark:border-[#F3F6FA]/25 p-3 shadow-md text-xs min-w-[152px]"
    >
      {label && (
        <p className="font-display font-bold text-[#111524] dark:text-[#F3F6FA] mb-2 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 pb-1.5">
          {label}
        </p>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center gap-3 justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                style={{ backgroundColor: entry.color || entry.fill || "#C53024" }}
              />
              <span className="text-[#4A5568] dark:text-[#98A4BE] font-medium truncate">
                {entry.name}
              </span>
            </div>
            <span className="font-mono font-bold font-numeric text-[#111524] dark:text-[#F3F6FA]">
              {entry.value}
              {entry.unit || (entry.name?.includes("%") || entry.name?.includes("Rate") ? "%" : "")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const ACCENT_PLATES: Record<string, string> = {
  cobalt:
    "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border-[#1E449E]/30 dark:border-[#6B94FF]/30",
  amber:
    "bg-[#FEF3C7] dark:bg-[#F5B942]/15 text-[#B45309] dark:text-[#F5B942] border-[#B45309]/30 dark:border-[#F5B942]/30",
  teal:
    "bg-[#CCFBF1] dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] border-[#0F766E]/30 dark:border-[#2DD4BF]/30",
  vermilion:
    "bg-[#FDECEB] dark:bg-[#F26457]/15 text-[#C53024] dark:text-[#F26457] border-[#C53024]/30 dark:border-[#F26457]/30",
};

function resolveAccentPlate(accentColor?: string) {
  if (!accentColor) return ACCENT_PLATES.cobalt;
  const normalized = accentColor.toLowerCase();
  if (normalized === "#b45309" || normalized === "#f5b942" || normalized === "#d99b26") {
    return ACCENT_PLATES.amber;
  }
  if (normalized === "#0f766e" || normalized === "#2dd4bf") {
    return ACCENT_PLATES.teal;
  }
  if (normalized === "#c53024" || normalized === "#f26457" || normalized === "#e54837" || normalized === "#ff5c4a") {
    return ACCENT_PLATES.vermilion;
  }
  return ACCENT_PLATES.cobalt;
}

interface ChartCardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  description?: string;
  badge?: string;
  accentColor?: string;
  headerAction?: React.ReactNode;
}

export default function ChartCard({
  title,
  icon,
  children,
  className = "",
  description,
  badge,
  accentColor = "#1E449E",
  headerAction,
}: ChartCardProps) {
  const iconPlateClass = resolveAccentPlate(accentColor);

  return (
    <SpotlightCard hoverLift className={`p-5 sm:p-6 flex flex-col ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <div
            className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${iconPlateClass}`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
              {title}
            </h2>
            {description && (
              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] mt-0.5 leading-snug">
                {description}
              </p>
            )}
          </div>
        </div>

        {(headerAction || badge) && (
          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            {headerAction}
            {badge && (
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-md bg-[#EEF3F8] dark:bg-[#0E121E] text-[#1E449E] dark:text-[#6B94FF] border border-[#111524]/15 dark:border-[#F3F6FA]/14">
                {badge}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="w-full flex-1 flex flex-col justify-center min-w-0">{children}</div>
    </SpotlightCard>
  );
}
