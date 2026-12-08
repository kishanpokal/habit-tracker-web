"use client";

import React, { useRef, useState } from "react";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  accentColor?: string;
  spotlightOpacity?: number;
  hoverLift?: boolean;
  className?: string;
}

/**
 * Elevated Ritualis sanctuary surface with subtle cursor-tracking ambient radial spotlight
 * and precision top highlight hairline for Obsidian Black & Warm Stone depth.
 */
export default function SpotlightCard({
  children,
  accentColor = "#E54837",
  spotlightOpacity = 0.08,
  hoverLift = false,
  className = "",
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 0, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setSpot((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative rounded-3xl bg-white/95 dark:bg-[#111114]/95 border border-[#E2DFD7] dark:border-[#24242A] shadow-[0_1px_2px_rgba(20,20,22,0.04),0_8px_24px_-12px_rgba(20,20,22,0.08)] dark:shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_16px_40px_-18px_rgba(0,0,0,0.75)] transition-all duration-300 overflow-hidden ${
        hoverLift
          ? "hover:-translate-y-0.5 hover:border-[#D4CFC4] dark:hover:border-[#32323B] hover:shadow-[0_12px_32px_-12px_rgba(20,20,22,0.12)] dark:hover:shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_20px_48px_-16px_rgba(0,0,0,0.85)]"
          : ""
      } ${className}`}
      {...props}
    >
      {/* Subtle top specular hairline in dark mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/70 dark:via-white/12 to-transparent"
      />

      {/* Mouse-following ambient spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(420px circle at ${spot.x}% ${spot.y}%, ${accentColor}, transparent 70%)`,
          opacity: spot.active ? spotlightOpacity : 0,
        }}
      />

      <div className="relative z-10">{children}</div>
    </div>
  );
}
