"use client";

import { useState } from "react";
import { ArrowRight, Heart, Sparkles, Sun, Trash2 } from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import { GratitudeEntry } from "./types";

interface GratitudeTabProps {
  gratitudeEntries: GratitudeEntry[];
  todayStr: string;
  totalProofs: number;
  onSaveGratitude: (items: string[]) => void;
  onSaveEvidence: (note: string, category: string) => void;
  onDelete: (id: string) => void;
  onOpenGuide: () => void;
}

export default function GratitudeTab({
  gratitudeEntries,
  todayStr,
  totalProofs,
  onSaveGratitude,
  onSaveEvidence,
  onDelete,
  onOpenGuide,
}: GratitudeTabProps) {
  const [g1, setG1] = useState("");
  const [g2, setG2] = useState("");
  const [g3, setG3] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [evidenceCategory, setEvidenceCategory] = useState("Synchronicity");

  const handleGratSubmit = () => {
    const items = [g1.trim(), g2.trim(), g3.trim()].filter(Boolean);
    if (items.length === 0) {
      onSaveGratitude([]);
      return;
    }
    onSaveGratitude(items);
    setG1("");
    setG2("");
    setG3("");
  };

  const handleEvidSubmit = () => {
    if (!evidenceNote.trim()) return;
    onSaveEvidence(evidenceNote.trim(), evidenceCategory);
    setEvidenceNote("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <SpotlightCard className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] dark:bg-[#F5B942]/15 border border-[#B45309]/30 text-[#B45309] dark:text-[#F5B942] flex items-center justify-center flex-shrink-0">
              <Heart className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                Gratitude &amp; Evidence Ledger
              </h2>
              <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
                Logging wins and synchronicities trains your brain to spot opportunity faster.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] hover:underline px-3 py-2 min-h-[44px] self-end sm:self-auto cursor-pointer"
          >
            <span>Why this works</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </SpotlightCard>

      {/* Two-Column Input Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Daily 3 Gratitudes */}
        <SpotlightCard className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-[#B45309] dark:text-[#F5B942]" />
              <h3 className="text-sm sm:text-base font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                Daily 3 Gratitudes
              </h3>
            </div>
            <span className="font-mono text-xs font-bold font-numeric text-[#4A5568] dark:text-[#98A4BE]">
              {todayStr}
            </span>
          </div>

          <div className="space-y-3">
            {[
              {
                num: "01",
                label: "Subtle win or blessing from past 24h",
                val: g1,
                set: setG1,
                ph: "e.g., Deep sleep and morning sunlight",
              },
              {
                num: "02",
                label: "Someone in your corner you appreciate",
                val: g2,
                set: setG2,
                ph: "e.g., A friend who checked in",
              },
              {
                num: "03",
                label: "Pre-Gratitude: Future win you appreciate now",
                val: g3,
                set: setG3,
                ph: "e.g., Grateful in advance for hitting this month's streak",
              },
            ].map((row) => (
              <div key={row.num} className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] flex items-center gap-1.5">
                  <span className="font-mono font-bold text-[#B45309] dark:text-[#F5B942] font-numeric">
                    {row.num}
                  </span>
                  <span>{row.label}</span>
                </label>
                <input
                  value={row.val}
                  onChange={(e) => row.set(e.target.value)}
                  placeholder={row.ph}
                  className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#B45309] dark:focus:border-[#F5B942]"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={handleGratSubmit}
              className="w-full py-2.5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
            >
              Anchor Daily Gratitudes
            </button>
          </div>
        </SpotlightCard>

        {/* Synchronicity & Proof Log */}
        <SpotlightCard className="p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
                <h3 className="text-sm sm:text-base font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                  Synchronicity &amp; Evidence Log
                </h3>
              </div>
              <span className="font-mono text-[11px] font-bold font-numeric px-2.5 py-1 rounded bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border border-[#1E449E]/30 dark:border-[#6B94FF]/35">
                {totalProofs} Proofs
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] mb-1.5 block">
                I noticed evidence today that...
              </label>
              <textarea
                value={evidenceNote}
                onChange={(e) => setEvidenceNote(e.target.value)}
                placeholder="e.g., An unexpected opportunity arrived right after setting my intention!"
                rows={5}
                className="w-full rounded-xl border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] p-3.5 text-xs sm:text-sm font-serif text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] resize-none"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <select
              value={evidenceCategory}
              onChange={(e) => setEvidenceCategory(e.target.value)}
              className="rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3 py-2.5 min-h-[44px] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E]"
            >
              <option value="Synchronicity">Synchronicity</option>
              <option value="Micro-Win">Micro-Win</option>
              <option value="Alignment">Unexpected Alignment</option>
              <option value="Manifested Reality">Direct Manifestation</option>
            </select>

            <button
              type="button"
              onClick={handleEvidSubmit}
              className="flex-1 py-2.5 bg-[#1E449E] hover:bg-[#173680] dark:bg-[#6B94FF] dark:hover:bg-[#84A7FF] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
            >
              Log Proof
            </button>
          </div>
        </SpotlightCard>
      </div>

      {/* Archive Feed */}
      {gratitudeEntries.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
            Recent Mindset &amp; Evidence Archive
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gratitudeEntries.map((entry) => (
              <SpotlightCard key={entry.id} hoverLift className="p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-bold px-2.5 py-0.5 rounded border ${
                      entry.type === "gratitude"
                        ? "bg-[#FEF3C7] dark:bg-[#F5B942]/15 text-[#B45309] dark:text-[#F5B942] border-[#B45309]/30 dark:border-[#F5B942]/35"
                        : "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border-[#1E449E]/30 dark:border-[#6B94FF]/35"
                    }`}
                  >
                    {entry.type === "gratitude"
                      ? "Daily Gratitude"
                      : entry.evidenceCategory || "Proof"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold font-numeric text-[#4A5568] dark:text-[#98A4BE]">
                      {entry.date}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDelete(entry.id)}
                      className="min-w-[44px] min-h-[44px] rounded-lg text-[#4A5568] dark:text-[#98A4BE] hover:text-[#C53024] dark:hover:text-[#F26457] hover:bg-[#FDECEB] dark:hover:bg-[#F26457]/15 flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {entry.type === "gratitude" && entry.items && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#111524] dark:text-[#F3F6FA] font-medium">
                    {entry.items.map((it, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono font-bold text-[#B45309] dark:text-[#F5B942]">
                          ·
                        </span>
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {entry.type === "evidence" && entry.evidenceNote && (
                  <p className="text-xs sm:text-sm font-serif italic text-[#111524] dark:text-[#F3F6FA] leading-relaxed">
                    &ldquo;{entry.evidenceNote}&rdquo;
                  </p>
                )}
              </SpotlightCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
