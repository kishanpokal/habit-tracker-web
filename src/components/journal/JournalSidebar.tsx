"use client";

import { FileText, Search, Star } from "lucide-react";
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
    <aside className="lg:col-span-4 space-y-4 min-w-0">
      {/* Mood Pulse Analytics */}
      <SpotlightCard className="p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
            Mood Pulse
          </h3>
          <span className="font-mono text-xs font-semibold text-[#1E449E] dark:text-[#6B94FF] font-numeric">
            {entriesCount} logged
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {MOODS.map((m) => {
            const count = moodStats[m.key] || 0;
            const barRatio = count > 0 ? Math.max(0.15, count / maxMoodCount) : 0;
            const active = moodFilter === m.key;
            const MoodIcon = m.icon;

            return (
              <button
                key={m.key}
                type="button"
                onClick={() => onMoodFilterChange(active ? "all" : m.key)}
                className={`min-h-[44px] p-2.5 rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center justify-center ${
                  active
                    ? "bg-[#FDECEB] dark:bg-[#F26457]/16 border-[#C53024] dark:border-[#F26457]"
                    : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/14 hover:border-[#1E449E]/45 dark:hover:border-[#6B94FF]/45"
                }`}
              >
                <MoodIcon className="w-4 h-4" style={{ color: m.color }} />
                <div className="font-mono text-sm font-extrabold font-numeric mt-1 text-[#111524] dark:text-[#F3F6FA]">
                  {count}
                </div>
                <div className="text-[11px] text-[#4A5568] dark:text-[#98A4BE] font-semibold">
                  {m.label}
                </div>
                <div className="mt-1.5 w-full h-1.5 rounded-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 overflow-hidden">
                  <div
                    className="h-full w-full rounded-full origin-left transition-transform duration-200"
                    style={{
                      transform: `scaleX(${barRatio})`,
                      backgroundColor: m.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </SpotlightCard>

      {/* Past Entries Archive */}
      <SpotlightCard className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
            Past Entries
          </h3>
          <span className="font-mono text-xs text-[#4A5568] dark:text-[#98A4BE] font-bold font-numeric">
            {filteredEntries.length} total
          </span>
        </div>

        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes, tags, gratitude..."
            className="w-full min-h-[44px] rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] pl-9 pr-3 py-2 text-base sm:text-xs text-[#111524] dark:text-[#F3F6FA] placeholder:text-[#4A5568] dark:placeholder:text-[#98A4BE] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
          />
          <Search className="w-4 h-4 text-[#4A5568] dark:text-[#98A4BE] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onMoodFilterChange("all")}
            className={`min-h-[44px] px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              moodFilter === "all"
                ? "bg-[#111524] dark:bg-[#F3F6FA] text-white dark:text-[#0E121E]"
                : "bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => onMoodFilterChange("bookmarked")}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              moodFilter === "bookmarked"
                ? "bg-[#111524] dark:bg-[#F3F6FA] text-white dark:text-[#0E121E]"
                : "bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
            }`}
          >
            <Star className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F5B942] fill-current" />
            <span>Starred</span>
          </button>
          {MOODS.map((m) => {
            const MoodIcon = m.icon;
            const active = moodFilter === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => onMoodFilterChange(m.key)}
                title={m.label}
                aria-label={`Filter by ${m.label}`}
                className={`min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                  active
                    ? "bg-[#C53024] dark:bg-[#F26457] text-white dark:text-[#0E121E]"
                    : "bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#4A5568] dark:text-[#98A4BE] hover:border-[#1E449E]/45"
                }`}
              >
                <MoodIcon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        <div className="space-y-2 max-h-[470px] overflow-y-auto custom-scrollbar pr-1">
          {filteredEntries.length === 0 ? (
            <p className="text-center text-xs text-[#4A5568] dark:text-[#98A4BE] py-8">
              No entries found.
            </p>
          ) : (
            filteredEntries.map((e) => {
              const moodItem = getMoodInfo(e.mood);
              const EntryMoodIcon = moodItem?.icon || FileText;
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
                  className={`w-full min-h-[44px] p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border-[#1E449E] dark:border-[#6B94FF]"
                      : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/14 hover:border-[#1E449E]/45 dark:hover:border-[#6B94FF]/45"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-extrabold text-[#111524] dark:text-[#F3F6FA] truncate">
                        {dateLabel}
                      </span>
                      {e.bookmarked && (
                        <Star className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F5B942] fill-current flex-shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="font-mono text-[11px] font-bold font-numeric px-1.5 py-0.5 rounded bg-white dark:bg-[#161B2A] border border-[#111524]/12 dark:border-[#F3F6FA]/12 text-[#4A5568] dark:text-[#98A4BE]">
                        {words}w
                      </span>
                      <EntryMoodIcon
                        className="w-4 h-4"
                        style={{ color: moodItem?.color || "#4A5568" }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] line-clamp-2 leading-relaxed font-serif">
                    {e.content || "Empty entry"}
                  </p>
                  {e.tags && e.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {e.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[11px] font-bold text-[#C53024] dark:text-[#F26457]"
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
