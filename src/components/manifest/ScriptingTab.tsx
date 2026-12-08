"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, PenTool, Plus, RotateCcw, Sparkles, Trash2, X } from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import { SCRIPTING_PROMPTS, ScriptEntry } from "./types";

interface ScriptingTabProps {
  scripts: ScriptEntry[];
  onAdd: (payload: {
    title: string;
    dateAnchor: string;
    sensoryAnchor: string;
    content: string;
  }) => void;
  onDelete: (id: string) => void;
  onOpenGuide: () => void;
}

export default function ScriptingTab({
  scripts,
  onAdd,
  onDelete,
  onOpenGuide,
}: ScriptingTabProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [dateAnchor, setDateAnchor] = useState("");
  const [sensoryAnchor, setSensoryAnchor] = useState("Grounded, Victorious & Deeply Grateful");
  const [content, setContent] = useState("");
  const [promptIdx, setPromptIdx] = useState(0);

  const handleSubmit = () => {
    if (!title.trim() || !content.trim()) return;
    onAdd({
      title: title.trim(),
      dateAnchor: dateAnchor.trim() || "In the Fulfilled Future",
      sensoryAnchor: sensoryAnchor.trim(),
      content: content.trim(),
    });
    setTitle("");
    setDateAnchor("");
    setContent("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <SpotlightCard className="p-4 sm:p-5" spotlightOpacity={0.05}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
              Future Scripting: Diary From Tomorrow
            </h2>
            <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
              Write in the present tense as if your milestone already happened today.
            </p>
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
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>New Script</span>
            </motion.button>
          </div>
        </div>
      </SpotlightCard>

      {/* Write Future Script Drawer */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <SpotlightCard className="p-5 space-y-4" accentColor="#D99B26" spotlightOpacity={0.08}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold font-display">Write Your Future Story</h3>
                <button
                  onClick={() => setShowAdd(false)}
                  className="p-1.5 rounded-lg text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF9F6] dark:bg-[#16161C] border border-[#E2DFD7] dark:border-[#26262F] flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-[#D99B26] dark:text-[#F5B942] uppercase tracking-[0.12em] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Story Prompt
                  </span>
                  <p className="text-xs font-serif italic text-[#141416] dark:text-[#EAEAEF]">
                    &ldquo;{SCRIPTING_PROMPTS[promptIdx]}&rdquo;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPromptIdx((p) => (p + 1) % SCRIPTING_PROMPTS.length)}
                  className="p-1.5 rounded-lg text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] cursor-pointer flex-shrink-0"
                  title="Next prompt"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Title (e.g., Reaching My Peak Milestone)"
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] px-3.5 py-2.5 text-xs sm:text-sm font-bold outline-none focus:border-[#E54837]"
                />
                <input
                  value={dateAnchor}
                  onChange={(e) => setDateAnchor(e.target.value)}
                  placeholder="Future Date Anchor (e.g., Dec 31, 2026)"
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-[#E54837]"
                />
              </div>

              <input
                value={sensoryAnchor}
                onChange={(e) => setSensoryAnchor(e.target.value)}
                placeholder="How do you feel? (e.g., Calm, Proud, Unshakeable)"
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-[#E54837]"
              />

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                placeholder="I am sitting here feeling so grateful that it is finally done..."
                className="w-full rounded-2xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] p-4 text-sm font-serif italic outline-none focus:border-[#E54837] paper-mode-ruled folio-recto-editor resize-none"
              />

              <div className="flex gap-2">
                <button
                  onClick={handleSubmit}
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold hover:brightness-105 cursor-pointer"
                >
                  Seal Future Memory
                </button>
                <button
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2.5 border border-[#E2DFD7] dark:border-[#26262F] rounded-xl text-xs font-bold hover:bg-[#F5F4F0] dark:hover:bg-[#1B1B22] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </SpotlightCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feed */}
      {scripts.length > 0 ? (
        <div className="space-y-4">
          {scripts.map((sc) => (
            <SpotlightCard key={sc.id} hoverLift accentColor="#D99B26" className="p-5 sm:p-6 space-y-3">
              <div
                aria-hidden="true"
                className="absolute left-0 top-5 bottom-5 w-1 rounded-r-full bg-gradient-to-b from-[#E54837] to-[#D99B26]"
              />

              <div className="pl-2.5 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
                      {sc.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#D99B26]/14 text-[#B45309] dark:text-[#F5B942] border border-[#D99B26]/25">
                      <Calendar className="w-2.5 h-2.5" />
                      {sc.dateAnchor}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-[#71717A]">
                    Emotional Anchor:{" "}
                    <span className="text-[#141416] dark:text-[#D4D4D8] font-bold">
                      {sc.sensoryAnchor}
                    </span>
                  </p>
                </div>

                <button
                  onClick={() => onDelete(sc.id)}
                  className="p-1.5 rounded-lg text-[#71717A] hover:text-[#E54837] hover:bg-[#F5F4F0] dark:hover:bg-[#1B1B22] transition-colors cursor-pointer"
                  aria-label="Delete script"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="ml-2.5 p-4 rounded-2xl bg-[#FAF9F6] dark:bg-[#15151B] border border-[#E2DFD7]/80 dark:border-[#24242C] text-sm font-serif italic text-[#141416] dark:text-[#E4E4E7] whitespace-pre-line leading-relaxed">
                {sc.content}
              </div>
            </SpotlightCard>
          ))}
        </div>
      ) : (
        <SpotlightCard className="p-10 text-center">
          <PenTool className="w-9 h-9 mx-auto text-[#D99B26] dark:text-[#F5B942] mb-3" />
          <h3 className="text-base font-extrabold font-display">No future memories scripted yet</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto mt-1 mb-4">
            Scripting turns distant ambitions into vivid mental dress rehearsals.
          </p>
          <button
            onClick={() => setShowAdd(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            Write Your First Script
          </button>
        </SpotlightCard>
      )}
    </div>
  );
}
