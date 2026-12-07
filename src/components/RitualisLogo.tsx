"use client";

import React from "react";

interface LogoProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "hero";
  showText?: boolean;
  animated?: boolean;
  className?: string;
  textClassName?: string;
}

const sizeMap = {
  xs: { box: "w-6 h-6", text: "text-sm", subText: "hidden" },
  sm: { box: "w-8 h-8", text: "text-base", subText: "hidden" },
  md: { box: "w-10 h-10", text: "text-lg", subText: "text-[9px]" },
  lg: { box: "w-12 h-12", text: "text-2xl", subText: "text-[10px]" },
  xl: { box: "w-16 h-16", text: "text-3xl", subText: "text-xs" },
  hero: { box: "w-20 h-20 sm:w-24 sm:h-24", text: "text-4xl sm:text-5xl", subText: "text-xs sm:text-sm" },
};

/**
 * Ritualis Brand Emblem — "The Obsidian Rhythm Seal"
 *
 * Palette:
 * - Matte Obsidian Carbon (#1A1A20 -> #09090B): Precision craft & deep focus.
 * - Warm Vermilion Coral (#FF5C4A / #E54837): Daily momentum & check-in energy.
 * - Burnished Champagne (#F5B942): Milestone spark.
 */
export default function RitualisLogo({
  size = "md",
  showText = true,
  animated = false,
  className = "",
  textClassName = "",
}: LogoProps) {
  const cfg = sizeMap[size];
  const uniqueId = React.useId();
  const gradBg = `ritualis-bg-${uniqueId}`;
  const gradSpark = `ritualis-spark-${uniqueId}`;
  const gradRing = `ritualis-ring-${uniqueId}`;

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 group select-none ${className}`}>
      <div className={`relative ${cfg.box} flex-shrink-0 flex items-center justify-center`}>
        <div
          className={`absolute -inset-1 rounded-2xl bg-gradient-to-tr from-[#FF5C4A]/35 via-[#F5B942]/20 to-transparent blur-md opacity-40 group-hover:opacity-85 transition-opacity duration-500 ${
            animated ? "animate-pulse" : ""
          }`}
        />

        <div className="relative w-full h-full rounded-[28%] overflow-hidden shadow-md shadow-black/25 dark:shadow-black/60 transition-transform duration-300 group-hover:scale-105">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <defs>
              <linearGradient id={gradBg} x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#232329" />
                <stop offset="55%" stopColor="#141418" />
                <stop offset="100%" stopColor="#09090B" />
              </linearGradient>

              <linearGradient id={gradRing} x1="10" y1="10" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF5C4A" />
                <stop offset="100%" stopColor="#F5B942" />
              </linearGradient>

              <linearGradient id={gradSpark} x1="31" y1="7" x2="40" y2="17" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="50%" stopColor="#F5B942" />
                <stop offset="100%" stopColor="#FF5C4A" />
              </linearGradient>
            </defs>

            <rect width="48" height="48" rx="13" fill={`url(#${gradBg})`} />
            <rect
              x="0.75"
              y="0.75"
              width="46.5"
              height="46.5"
              rx="12.25"
              stroke="#FFFFFF"
              strokeOpacity="0.14"
              strokeWidth="1.25"
            />

            <path
              d="M36.5 24.5C36.5 31.4036 30.9036 37 24 37C17.0964 37 11.5 31.4036 11.5 24.5C11.5 17.5964 17.0964 12 24 12C26.4 12 28.65 12.68 30.55 13.85"
              stroke={`url(#${gradRing})`}
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            <circle cx="12.5" cy="29.5" r="2" fill="#FF5C4A" />
            <circle cx="24" cy="37" r="2.1" fill="#F5B942" />

            <path
              d="M18.5 24.2L22.6 28.4L33.5 16.5"
              stroke="#FAFAFA"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform duration-300 group-hover:translate-x-[0.5px] group-hover:-translate-y-[0.5px]"
            />

            <path
              d="M36 9.5L37.1 12.4L40 13.5L37.1 14.6L36 17.5L34.9 14.6L32 13.5L34.9 12.4L36 9.5Z"
              fill={`url(#${gradSpark})`}
            />
          </svg>
        </div>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span
            className={`font-extrabold font-display tracking-tight text-[#141416] dark:text-[#FAFAFA] leading-none ${cfg.text} ${textClassName}`}
          >
            Ritual
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E54837] to-[#D99B26] dark:from-[#FF5C4A] dark:to-[#F5B942]">
              is
            </span>
          </span>
          <span
            className={`font-bold tracking-[0.14em] text-[#71717A] dark:text-[#A1A1AA] uppercase mt-0.5 ${cfg.subText}`}
          >
            Daily Habit Studio
          </span>
        </div>
      )}
    </div>
  );
}
