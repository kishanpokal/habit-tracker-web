"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, Flame, Plus, Sparkles, Trash2, X } from "lucide-react";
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
      <SpotlightCard className="p-3.5 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 custom-scrollbar">
            {["all", "confidence", "wealth", "vitality", "peace", "mastery"].map((c) => {
              const active = affFilter === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAffFilter(c)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap min-h-[44px] riso-stamp-btn ${
                    active
                      ? "bg-[#1E449E] text-white dark:bg-[#6B94FF] dark:text-[#0E121E] shadow-[2px_2px_0px_#111524]"
                      : "text-[#4A5568] dark:text-[#98A4BE] hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] hover:underline px-3 py-2 min-h-[44px] transition-colors cursor-pointer"
            >
              <span>Why this works</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(!showAdd)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Affirmation</span>
            </button>
          </div>
        </div>
      </SpotlightCard>

      {/* Add Drawer */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            <SpotlightCard className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                  Anchor New Identity Statement
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  aria-label="Close new affirmation form"
                  className="min-w-[44px] min-h-[44px] rounded-lg text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <span className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] mb-2 block">
                  Pick from curated presets
                </span>
                <div className="flex gap-2.5 overflow-x-auto pb-2 custom-scrollbar">
                  {AFFIRMATION_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setNewText(p.text);
                        setNewCat(p.category);
                      }}
                      className="text-left text-xs p-3 rounded-xl border border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] hover:border-[#1E449E] dark:hover:border-[#6B94FF] transition-colors flex-shrink-0 max-w-[240px] min-h-[44px] cursor-pointer"
                    >
                      <span className="font-mono text-[11px] font-bold text-[#1E449E] dark:text-[#6B94FF] capitalize block mb-1">
                        {p.category}
                      </span>
                      <p className="line-clamp-2 text-[#4A5568] dark:text-[#98A4BE] font-serif italic">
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
                  placeholder='e.g., "I sustain focused attention and calm clarity every day."'
                  className="w-full rounded-xl border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] p-3.5 text-base sm:text-sm font-serif font-medium text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] resize-none min-h-[84px]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as Affirmation["category"])}
                    className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3 py-2.5 min-h-[44px] text-base sm:text-xs font-bold text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E]"
                  >
                    <option value="confidence">Confidence &amp; Self-Trust</option>
                    <option value="wealth">Abundance &amp; Wealth</option>
                    <option value="vitality">Peak Vitality &amp; Health</option>
                    <option value="peace">Peace &amp; Inner Flow</option>
                    <option value="mastery">Discipline &amp; Mastery</option>
                  </select>

                  <button
                    type="button"
                    onClick={submitNew}
                    className="py-2.5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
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
                className={`p-5 flex flex-col justify-between ${
                  practicedToday
                    ? "border-[#1E449E] dark:border-[#6B94FF]"
                    : ""
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded ${catData.tag}`}>
                      {catData.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDelete(aff.id)}
                      className="min-w-[44px] min-h-[44px] rounded-lg text-[#4A5568] dark:text-[#98A4BE] hover:text-[#C53024] dark:hover:text-[#F26457] hover:bg-[#FDECEB] dark:hover:bg-[#F26457]/15 flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Delete affirmation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="font-serif italic text-base sm:text-lg font-medium text-[#111524] dark:text-[#F3F6FA] leading-relaxed">
                    &ldquo;{aff.text}&rdquo;
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#4A5568] dark:text-[#98A4BE] font-mono font-numeric">
                    <span className="inline-flex items-center gap-1 text-[#B45309] dark:text-[#F5B942]">
                      <Flame className="w-3.5 h-3.5 fill-current" />
                      <span>{aff.streak || 0}d</span>
                    </span>
                    <span>·</span>
                    <span>{aff.practiceCount || 0} spoken</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onCharge(aff)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors min-h-[44px] riso-stamp-btn cursor-pointer ${
                      practicedToday
                        ? "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border border-[#1E449E]/35 dark:border-[#6B94FF]/35"
                        : "bg-[#111524] dark:bg-[#F3F6FA] text-white dark:text-[#0E121E] shadow-[2px_2px_0px_#1E449E]"
                    }`}
                  >
                    {practicedToday ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Anchored</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-[#F26457] dark:text-[#C53024]" />
                        <span>Speak &amp; Charge</span>
                      </>
                    )}
                  </button>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      ) : (
        <SpotlightCard className="p-8 sm:p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/30 text-[#C53024] dark:text-[#F26457] flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
            No affirmations anchored yet
          </h3>
          <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-sm mx-auto">
            Speak an identity statement aloud once daily to rewire self-belief into calm certainty.
          </p>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center justify-center px-5 py-2.5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
          >
            Write First Affirmation
          </button>
        </SpotlightCard>
      )}
    </div>
  );
}
