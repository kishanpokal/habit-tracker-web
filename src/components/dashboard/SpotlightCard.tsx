"use client";

import { ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  accentColor?: string;
  spotlightOpacity?: number;
  hoverLift?: boolean;
  onClick?: () => void;
}

export default function SpotlightCard({
  children,
  className = "",
  hoverLift = false,
  onClick,
}: SpotlightCardProps) {
  return (
    <div
      onClick={onClick}
      className={`relative rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 transition-colors duration-150 ${
        hoverLift ? "hover:border-[#1E449E]/45 dark:hover:border-[#6B94FF]/45" : ""
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
