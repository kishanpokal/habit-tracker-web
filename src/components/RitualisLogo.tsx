"use client";

import React from "react";

interface RitualisLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "hero";
  showText?: boolean;
  subtitle?: string;
  animated?: boolean;
}

export default function RitualisLogo({
  className = "",
  size = "md",
  showText = true,
  subtitle,
}: RitualisLogoProps) {
  const iconDim =
    size === "sm"
      ? "w-7 h-7"
      : size === "lg" || size === "hero"
      ? "w-11 h-11"
      : "w-9 h-9";

  const wordSize =
    size === "sm"
      ? "text-lg"
      : size === "lg" || size === "hero"
      ? "text-2xl"
      : "text-xl";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`relative flex-shrink-0 ${iconDim} rounded-lg border border-[#111524]/25 dark:border-[#F3F6FA]/20 overflow-hidden shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F]`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill="#111524" />
          <circle
            cx="31.5"
            cy="32.5"
            r="19"
            fill="none"
            stroke="#1E449E"
            strokeWidth="4.5"
            strokeDasharray="92 28"
            strokeLinecap="round"
          />
          <path
            d="M49 32C49 41.3888 41.3888 49 32 49C22.6112 49 15 41.3888 15 32C15 22.6112 22.6112 15 32 15C36.4 15 40.4 16.68 43.4 19.45"
            fill="none"
            stroke="#EEF3F8"
            strokeWidth="3.25"
            strokeLinecap="round"
          />
          <path
            d="M23.5 32.5L29.2 38.2L42.5 23.5"
            fill="none"
            stroke="#F26457"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="46.5" cy="17.5" r="3.5" fill="#F26457" />
          <circle cx="20.5" cy="44.5" r="2.2" fill="#F5B942" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`${wordSize} font-display font-extrabold tracking-tight text-[#111524] dark:text-[#F3F6FA]`}
          >
            Ritual<span className="text-[#C53024] dark:text-[#F26457]">is</span>
          </span>
          {subtitle ? (
            <span className="text-[11px] font-mono text-[#4A5568] dark:text-[#98A4BE] mt-0.5">
              {subtitle}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
