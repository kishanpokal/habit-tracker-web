"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Flame, Plus, Sparkles, Trash2, X } from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import { AFFIRMATION_PRESETS, Affirmation, CATEGORY_COLORS } from "./types";

interface AffirmationsTabProps {
  affirmations: Affirmation[];
  todayStr: string;
  onAdd: (text: string, category: Affirmation["category"]) => void;
  onCharge: (aff: Affirmation) => void;
  onDelete: (id: string) => void;
  onOpenGuide: () => void;
}

export default function AffirmationsTab({
  affirmations,
  todayStr,
  onAdd,
  onCharge,
  onDelete,
  onOpenGuide,
}: AffirmationsTabProps) {
  const [affFilter, setAffFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [newText, setNewText] = useState("");
  const [newCat, setNewCat] = useState<Affirmation["category"]>("confidence");

  const filtered = affirmations.filter((a) => (affFilter === "all" ? true : a.category === affFilter));

  const submitNew = () => {
    if (!newText.trim()) return;
    onAdd(newText.trim(), newCat);
    setNewText("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar & Category Filter */}
      <SpotlightCard className="p-3.5 sm:p-4" spotlightOpacity={0.05}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0 custom-scrollbar">
            {["all", "confidence", "wealth", "vitality", "peace", "mastery"].map((c) => {
              const active = affFilter === c;
              return (
                <button
                  key={c}
                  onClick={() => setAffFilter(c)}
                  className={`relative px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "text-white dark:text-[#09090B]"
                      : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="affFilterPill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#141416] dark:bg-[#FAFAFA] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{c}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={onOpenGuide}
              className="text-[11px] font-bold text-[#71717A] hover:text-[#E54837] dark:hover:text-[#FF5C4A] px-2 py-1 transition-colors cursor-pointer"
            >
              Why this works →
            </button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAdd(!showAdd)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold shadow-sm hover:brightness-105 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>New Affirmation</span>
            </motion.button>
          </div>
        </div>
      </SpotlightCard>

      {/* Add Drawer */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <SpotlightCard className="p-5 space-y-4" spotlightOpacity={0.07}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
                  Anchor New Identity Statement
                </h3>
                <button
                  onClick={() => setShowAdd(false)}
                  className="p-1.5 rounded-lg text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <span className="text-[10px] font-bold text-[#71717A] uppercase tracking-[0.12em] mb-2 block">
                  Pick from curated presets
                </span>
                <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                  {AFFIRMATION_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setNewText(p.text);
                        setNewCat(p.category);
                      }}
                      className="text-left text-xs p-3 rounded-2xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#16161C] hover:border-[#E54837]/50 transition-colors flex-shrink-0 max-w-[240px] cursor-pointer"
                    >
                      <span className="text-[10px] font-extrabold text-[#E54837] dark:text-[#FF5C4A] uppercase block mb-1">
                        {p.category}
                      </span>
                      <p className="line-clamp-2 text-[#52525B] dark:text-[#D4D4D8] font-serif italic">
                        &ldquo;{p.text}&rdquo;
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <textarea
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder='e.g., "I effortlessly sustain extraordinary focus and calm clarity."'
                  className="w-full rounded-2xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] p-3.5 text-xs sm:text-sm font-medium outline-none focus:border-[#E54837] resize-none min-h-[76px]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as Affirmation["category"])}
                    className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#16161C] px-3 py-2.5 text-xs font-bold outline-none"
                  >
                    <option value="confidence">Confidence &amp; Self-Trust</option>
                    <option value="wealth">Abundance &amp; Wealth</option>
                    <option value="vitality">Peak Vitality &amp; Health</option>
                    <option value="peace">Peace &amp; Inner Flow</option>
                    <option value="mastery">Discipline &amp; Mastery</option>
                  </select>

                  <button
                    onClick={submitNew}
                    className="py-2.5 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold hover:brightness-105 shadow-sm transition-all cursor-pointer"
                  >
                    Save Affirmation
                  </button>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cards Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((aff) => {
            const practicedToday = aff.lastPracticedDate === todayStr;
            const catData = CATEGORY_COLORS[aff.category] || CATEGORY_COLORS.confidence;

            return (
              <SpotlightCard
                key={aff.id}
                hoverLift
                accentColor={catData.accent}
                spotlightOpacity={0.09}
                className={`p-5 flex flex-col justify-between ${
                  practicedToday ? "border-[#D99B26]/50 dark:border-[#F5B942]/40" : ""
                }`}
              >
                {/* Left accent rail */}
                <div
                  aria-hidden="true"
                  className="absolute left-0 top-5 bottom-5 w-1 rounded-r-full transition-opacity"
                  style={{
                    backgroundColor: catData.accent,
                    opacity: practicedToday ? 1 : 0.45,
                  }}
                />

                <div className="pl-2.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${catData.tag}`}>
                      {catData.label}
                    </span>
                    <button
                      onClick={() => onDelete(aff.id)}
                      className="p-1.5 rounded-lg text-[#71717A] hover:text-[#E54837] hover:bg-[#F5F4F0] dark:hover:bg-[#1B1B22] transition-colors cursor-pointer"
                      aria-label="Delete affirmation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="font-serif italic text-base sm:text-lg font-medium text-[#141416] dark:text-[#FAFAFA] leading-relaxed">
                    &ldquo;{aff.text}&rdquo;
                  </p>
                </div>

                <div className="pl-2.5 pt-4 mt-4 border-t border-[#E2DFD7]/70 dark:border-[#24242C] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 text-[11px] font-bold text-[#71717A] font-numeric">
                    <span className="inline-flex items-center gap-1 text-[#D99B26] dark:text-[#F5B942]">
                      <Flame className="w-3.5 h-3.5 fill-current" />
                      {aff.streak || 0}d
                    </span>
                    <span>•</span>
                    <span>{aff.practiceCount || 0} spoken</span>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    onClick={() => onCharge(aff)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      practicedToday
                        ? "bg-[#D99B26]/14 text-[#B45309] dark:text-[#F5B942] border border-[#D99B26]/35 hover:bg-[#D99B26]/20"
                        : "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] shadow-xs hover:opacity-90"
                    }`}
                  >
                    {practicedToday ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Anchored</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-[#FF5C4A] dark:text-[#E54837]" />
                        <span>Speak &amp; Charge</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      ) : (
        <SpotlightCard className="p-10 text-center">
          <Sparkles className="w-9 h-9 mx-auto text-[#E54837] dark:text-[#FF5C4A] mb-3" />
          <h3 className="text-base font-extrabold font-display">No affirmations anchored yet</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto mt-1 mb-4">
            Speak an identity statement aloud once daily to rewire self-belief into calm certainty.
          </p>
          <button
            onClick={() => setShowAdd(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            Write First Affirmation
          </button>
        </SpotlightCard>
      )}
    </div>
  );
}
