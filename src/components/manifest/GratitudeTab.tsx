"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Sparkles, Sun, Trash2 } from "lucide-react";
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
      <SpotlightCard className="p-4 sm:p-5" spotlightOpacity={0.05}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#D99B26]/12 dark:bg-[#F5B942]/15 text-[#D99B26] dark:text-[#F5B942] flex items-center justify-center">
              <Heart className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
                Gratitude &amp; Evidence Ledger
              </h2>
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                Logging wins and synchronicities trains your brain to spot opportunity faster.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenGuide}
            className="text-[11px] font-bold text-[#71717A] hover:text-[#E54837] dark:hover:text-[#FF5C4A] self-end sm:self-auto cursor-pointer"
          >
            Why this works →
          </button>
        </div>
      </SpotlightCard>

      {/* Two-Column Input Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Daily 3 Gratitudes */}
        <SpotlightCard className="p-5 space-y-4" accentColor="#D99B26" spotlightOpacity={0.07}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-[#D99B26] dark:text-[#F5B942]" />
              <h3 className="text-sm font-extrabold font-display">Daily 3 Gratitudes</h3>
            </div>
            <span className="text-[11px] font-bold font-numeric text-[#71717A]">{todayStr}</span>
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
              <div key={row.num} className="space-y-1">
                <label className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="text-[#D99B26] dark:text-[#F5B942] font-numeric">{row.num}</span>
                  <span>{row.label}</span>
                </label>
                <input
                  value={row.val}
                  onChange={(e) => row.set(e.target.value)}
                  placeholder={row.ph}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-[#D99B26]"
                />
              </div>
            ))}

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleGratSubmit}
              className="w-full py-2.5 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold hover:brightness-105 shadow-sm transition-all cursor-pointer"
            >
              Anchor Daily Gratitudes
            </motion.button>
          </div>
        </SpotlightCard>

        {/* Synchronicity & Proof Log */}
        <SpotlightCard className="p-5 space-y-4" accentColor="#E54837" spotlightOpacity={0.07}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />
              <h3 className="text-sm font-extrabold font-display">Synchronicity &amp; Evidence Log</h3>
            </div>
            <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-[#E54837]/12 text-[#E54837] dark:text-[#FF5C4A] font-numeric">
              {totalProofs} Proofs
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider mb-1.5 block">
                I noticed evidence today that...
              </label>
              <textarea
                value={evidenceNote}
                onChange={(e) => setEvidenceNote(e.target.value)}
                placeholder="e.g., An unexpected opportunity arrived right after setting my intention!"
                rows={4}
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] p-3.5 text-xs sm:text-sm outline-none focus:border-[#E54837] resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <select
                value={evidenceCategory}
                onChange={(e) => setEvidenceCategory(e.target.value)}
                className="rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#16161C] px-3 py-2.5 text-xs font-bold outline-none"
              >
                <option value="Synchronicity">Synchronicity</option>
                <option value="Micro-Win">Micro-Win</option>
                <option value="Alignment">Unexpected Alignment</option>
                <option value="Manifested Reality">Direct Manifestation</option>
              </select>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleEvidSubmit}
                className="flex-1 py-2.5 bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] rounded-xl text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Log Proof
              </motion.button>
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* Archive Feed */}
      {gratitudeEntries.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
            Recent Mindset &amp; Evidence Archive
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gratitudeEntries.map((entry) => (
              <SpotlightCard
                key={entry.id}
                hoverLift
                accentColor={entry.type === "gratitude" ? "#D99B26" : "#E54837"}
                className="p-4.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      entry.type === "gratitude"
                        ? "bg-[#D99B26]/14 text-[#B45309] dark:text-[#F5B942]"
                        : "bg-[#E54837]/12 text-[#E54837] dark:text-[#FF5C4A]"
                    }`}
                  >
                    {entry.type === "gratitude"
                      ? "Daily Gratitude"
                      : entry.evidenceCategory || "Proof"}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold font-numeric text-[#71717A]">
                      {entry.date}
                    </span>
                    <button
                      onClick={() => onDelete(entry.id)}
                      className="p-1 rounded-lg text-[#71717A] hover:text-[#E54837] transition-colors cursor-pointer"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {entry.type === "gratitude" && entry.items && (
                  <ul className="space-y-1.5 text-xs text-[#141416] dark:text-[#E4E4E7] font-medium">
                    {entry.items.map((it, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#D99B26] dark:text-[#F5B942] font-black">•</span>
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {entry.type === "evidence" && entry.evidenceNote && (
                  <p className="text-xs sm:text-sm font-serif italic text-[#141416] dark:text-[#FAFAFA]">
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
