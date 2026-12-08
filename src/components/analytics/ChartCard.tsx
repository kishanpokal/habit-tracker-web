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
    <div className="bg-white/95 dark:bg-[#111114]/95 backdrop-blur-xl border border-[#E2DFD7] dark:border-[#2A2A34] rounded-2xl p-3 shadow-2xl text-xs min-w-[140px]">
      {label && (
        <p className="text-[#141416] dark:text-[#FAFAFA] font-extrabold font-display mb-2 border-b border-[#E2DFD7]/80 dark:border-[#24242C] pb-1.5">
          {label}
        </p>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center gap-3 justify-between">
            <div className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: entry.color || entry.fill || "#E54837" }}
              />
              <span className="text-[#52525B] dark:text-[#A1A1AA] font-medium">{entry.name}</span>
            </div>
            <span className="text-[#141416] dark:text-[#FAFAFA] font-black font-numeric">
              {entry.value}
              {entry.unit || (entry.name?.includes("%") || entry.name?.includes("Rate") ? "%" : "")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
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
  accentColor = "#E54837",
  headerAction,
}: ChartCardProps) {
  return (
    <SpotlightCard
      hoverLift
      accentColor={accentColor}
      spotlightOpacity={0.06}
      className={`p-5 sm:p-6 flex flex-col ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-2xl bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/20 flex items-center justify-center flex-shrink-0">
            {icon}
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold font-display text-[#141416] dark:text-[#FAFAFA] truncate">
              {title}
            </h2>
            {description && (
              <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] font-normal truncate">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {headerAction}
          {badge && (
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#F5F4F0] dark:bg-[#191920] text-[#52525B] dark:text-[#A1A1AA] border border-[#E2DFD7] dark:border-[#26262F]">
              {badge}
            </span>
          )}
        </div>
      </div>

      <div className="w-full flex-1 flex flex-col justify-center min-w-0">{children}</div>
    </SpotlightCard>
  );
}
