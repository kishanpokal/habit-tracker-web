"use client";

import React, { useRef, useState } from "react";

interface BentoTiltCardProps {
  title: string;
  desc: string;
  badge?: string;
  icon: React.ReactNode;
  stat?: string;
  className?: string;
  accentColor?: string;
}

export default function BentoTiltCard({
  title,
  desc,
  badge,
  icon,
  stat,
  className = "",
  accentColor = "#E54837",
}: BentoTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setSpotlight({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 0.12,
    });
  };

  const handleMouseLeave = () => {
    setSpotlight((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative rounded-3xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] p-6 sm:p-7 overflow-hidden flex flex-col justify-between group hover:border-[#E54837]/40 dark:hover:border-[#FF5C4A]/40 hover:-translate-y-1 transition-all duration-200 shadow-sm hover:shadow-md ${className}`}
    >
      {/* Mouse-following Radial Spotlight */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(350px circle at ${spotlight.x}% ${spotlight.y}%, ${accentColor}, transparent 70%)`,
          opacity: spotlight.opacity,
        }}
      />

      {/* Top Meta Info */}
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-[#F5F4F0] dark:bg-[#09090B] border border-[#E2DFD7] dark:border-[#24242A] flex items-center justify-center transition-transform duration-200 group-hover:scale-105 shadow-xs">
            {icon}
          </div>
          {badge && (
            <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA] border border-[#E2DFD7] dark:border-[#24242A]">
              {badge}
            </span>
          )}
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-[#141416] dark:text-[#FAFAFA] mb-2 font-display tracking-tight text-balance">
          {title}
        </h3>
        <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed font-normal text-pretty">
          {desc}
        </p>
      </div>

      {/* Bottom Stat Callout */}
      {stat && (
        <div className="mt-6 pt-4 border-t border-[#E2DFD7]/70 dark:border-[#24242A]/70 flex items-center justify-between relative z-10">
          <span className="text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] tracking-wide font-numeric">
            {stat}
          </span>
          <div className="w-2 h-2 rounded-full bg-[#E54837] dark:bg-[#FF5C4A]" />
        </div>
      )}
    </div>
  );
}
