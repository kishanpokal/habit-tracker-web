"use client";

import { Search } from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import { JournalEntry, MOODS, getMoodInfo } from "./types";

interface JournalSidebarProps {
  moodStats: Record<string, number>;
  entriesCount: number;
  filteredEntries: JournalEntry[];
  selectedDate: string;
  searchQuery: string;
  moodFilter: string;
  onSearchChange: (q: string) => void;
  onMoodFilterChange: (m: string) => void;
  onSelectEntry: (date: string) => void;
}

export default function JournalSidebar({
  moodStats,
  entriesCount,
  filteredEntries,
  selectedDate,
  searchQuery,
  moodFilter,
  onSearchChange,
  onMoodFilterChange,
  onSelectEntry,
}: JournalSidebarProps) {
  const maxMoodCount = Math.max(1, ...Object.values(moodStats));

  return (
    <aside className="lg:col-span-4 space-y-4">
      {/* ━━━━━ MOOD PULSE ANALYTICS ━━━━━ */}
      <SpotlightCard className="p-4 sm:p-5 space-y-3.5" spotlightOpacity={0.07}>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
              Emotional Signature
            </span>
            <h3 className="text-sm font-extrabold font-display text-[#141416] dark:text-[#FAFAFA] mt-0.5">
              Mood Pulse
            </h3>
          </div>
          <span className="text-[11px] font-bold text-[#71717A] font-numeric">
            {entriesCount} logged
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {MOODS.map((m) => {
            const count = moodStats[m.key] || 0;
            const barPct = Math.round((count / maxMoodCount) * 100);
            const active = moodFilter === m.key;

            return (
              <button
                key={m.key}
                type="button"
                onClick={() => onMoodFilterChange(active ? "all" : m.key)}
                className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                  active
                    ? "bg-[#E54837]/10 dark:bg-[#FF5C4A]/14 border-[#E54837]/40"
                    : "bg-[#FAF9F6] dark:bg-[#15151B] border-[#E2DFD7]/80 dark:border-[#24242C] hover:border-[#71717A]/50"
                }`}
              >
                <div className="text-lg leading-none">{m.emoji}</div>
                <div className="text-sm font-extrabold font-numeric mt-1 text-[#141416] dark:text-[#FAFAFA]">
                  {count}
                </div>
                <div className="text-[10px] text-[#71717A] font-semibold">{m.label}</div>
                <div className="mt-1.5 w-full h-1 rounded-full bg-[#ECEAE4] dark:bg-[#22222A] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${count > 0 ? Math.max(15, barPct) : 0}%`,
                      backgroundColor: m.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </SpotlightCard>

      {/* ━━━━━ PAST ENTRIES ARCHIVE ━━━━━ */}
      <SpotlightCard className="p-4 sm:p-5 space-y-3" spotlightOpacity={0.05}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
            Past Entries
          </h3>
          <span className="text-xs text-[#71717A] font-bold font-numeric">
            {filteredEntries.length} total
          </span>
        </div>

        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes, tags, gratitude..."
            className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] pl-8 pr-3 py-2 text-xs outline-none focus:border-[#E54837]"
          />
          <Search className="w-3.5 h-3.5 text-[#71717A] absolute left-2.5 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex gap-1 overflow-x-auto pb-1 custom-scrollbar">
          <button
            type="button"
            onClick={() => onMoodFilterChange("all")}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
              moodFilter === "all"
                ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
                : "bg-[#ECEAE4] dark:bg-[#1A1A22] text-[#71717A]"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => onMoodFilterChange("bookmarked")}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
              moodFilter === "bookmarked"
                ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
                : "bg-[#ECEAE4] dark:bg-[#1A1A22] text-[#71717A]"
            }`}
          >
            ★ Starred
          </button>
          {MOODS.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => onMoodFilterChange(m.key)}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                moodFilter === m.key
                  ? "bg-[#E54837] text-white"
                  : "bg-[#ECEAE4] dark:bg-[#1A1A22] text-[#71717A]"
              }`}
            >
              {m.emoji}
            </button>
          ))}
        </div>

        <div className="space-y-2 max-h-[470px] overflow-y-auto custom-scrollbar pr-1">
          {filteredEntries.length === 0 ? (
            <p className="text-center text-xs text-[#71717A] py-8">No entries found.</p>
          ) : (
            filteredEntries.map((e) => {
              const moodItem = getMoodInfo(e.mood);
              const isSelected = selectedDate === e.date;
              const words = e.content?.trim() ? e.content.trim().split(/\s+/).length : 0;
              const dateLabel = new Date(e.date + "T00:00:00").toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                weekday: "short",
              });

              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => onSelectEntry(e.date)}
                  className={`w-full p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? "bg-[#E54837]/[0.08] dark:bg-[#FF5C4A]/[0.1] border-[#E54837]/50 shadow-xs"
                      : "bg-[#FAF9F6] dark:bg-[#15151B] border-[#E2DFD7]/80 dark:border-[#24242C] hover:border-[#71717A]/60"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-extrabold text-[#141416] dark:text-[#FAFAFA]">
                        {dateLabel}
                      </span>
                      {e.bookmarked && (
                        <span className="text-[10px] text-[#D99B26] dark:text-[#F5B942]">★</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold font-numeric px-1.5 py-0.5 rounded bg-[#ECEAE4] dark:bg-[#22222A] text-[#52525B] dark:text-[#A1A1AA]">
                        {words}w
                      </span>
                      <span className="text-sm leading-none">{moodItem?.emoji || "📝"}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#52525B] dark:text-[#A1A1AA] line-clamp-2 leading-relaxed font-serif italic">
                    {e.content || "Empty entry"}
                  </p>
                  {e.tags && e.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {e.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] font-bold text-[#E54837] dark:text-[#FF5C4A]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </SpotlightCard>
    </aside>
  );
}
