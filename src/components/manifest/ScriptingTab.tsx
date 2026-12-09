"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Calendar, PenTool, Plus, RotateCcw, Sparkles, Trash2, X } from "lucide-react";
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
      <SpotlightCard className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
              Future Scripting: Diary From Tomorrow
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] mt-0.5">
              Write in the present tense as if your milestone already happened today.
            </p>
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
              <span>New Script</span>
            </button>
          </div>
        </div>
      </SpotlightCard>

      {/* Write Future Script Drawer */}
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
                  Write Your Future Story
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  aria-label="Close new script form"
                  className="min-w-[44px] min-h-[44px] rounded-lg text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="font-mono text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Story Prompt</span>
                  </span>
                  <p className="text-xs sm:text-sm font-serif italic text-[#111524] dark:text-[#F3F6FA]">
                    &ldquo;{SCRIPTING_PROMPTS[promptIdx]}&rdquo;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPromptIdx((p) => (p + 1) % SCRIPTING_PROMPTS.length)}
                  className="min-w-[44px] min-h-[44px] rounded-lg text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] hover:bg-white dark:hover:bg-[#161B2A] flex items-center justify-center cursor-pointer flex-shrink-0"
                  title="Next prompt"
                  aria-label="Next story prompt"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Title (e.g., Reaching My Peak Milestone)"
                  className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
                />
                <input
                  value={dateAnchor}
                  onChange={(e) => setDateAnchor(e.target.value)}
                  placeholder="Future Date Anchor (e.g., Dec 31, 2026)"
                  className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
                />
              </div>

              <input
                value={sensoryAnchor}
                onChange={(e) => setSensoryAnchor(e.target.value)}
                placeholder="How do you feel? (e.g., Calm, Proud, Unshakeable)"
                className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
              />

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                placeholder="I am sitting here feeling so grateful that it is finally done..."
                className="w-full rounded-xl border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-4 py-3 text-sm sm:text-base font-serif text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] paper-mode-ruled folio-recto-editor resize-none"
              />

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex-1 py-2.5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
                >
                  Seal Future Memory
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2.5 border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] rounded-lg text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] min-h-[44px] cursor-pointer"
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
            <SpotlightCard key={sc.id} hoverLift className="p-5 sm:p-6 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-base sm:text-lg font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                      {sc.title}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border border-[#1E449E]/30 dark:border-[#6B94FF]/35">
                      <Calendar className="w-3 h-3" />
                      <span>{sc.dateAnchor}</span>
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#4A5568] dark:text-[#98A4BE]">
                    Emotional Anchor:{" "}
                    <span className="text-[#111524] dark:text-[#F3F6FA] font-bold">
                      {sc.sensoryAnchor}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onDelete(sc.id)}
                  className="min-w-[44px] min-h-[44px] rounded-lg text-[#4A5568] dark:text-[#98A4BE] hover:text-[#C53024] dark:hover:text-[#F26457] hover:bg-[#FDECEB] dark:hover:bg-[#F26457]/15 flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
                  aria-label="Delete script"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 text-sm sm:text-[15px] font-serif text-[#111524] dark:text-[#F3F6FA] whitespace-pre-line leading-relaxed">
                {sc.content}
              </div>
            </SpotlightCard>
          ))}
        </div>
      ) : (
        <SpotlightCard className="p-8 sm:p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 text-[#1E449E] dark:text-[#6B94FF] flex items-center justify-center mx-auto">
            <PenTool className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
            No future memories scripted yet
          </h3>
          <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-sm mx-auto">
            Scripting turns distant ambitions into vivid mental dress rehearsals.
          </p>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center justify-center px-5 py-2.5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
          >
            Write Your First Script
          </button>
        </SpotlightCard>
      )}
    </div>
  );
}
