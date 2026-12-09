"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Maximize2, Plus, Target, Trash2, X, Zap } from "lucide-react";
import SpotlightCard from "@/components/dashboard/SpotlightCard";
import { CATEGORY_COLORS, VISION_PRESET_IMAGES, VisionCard } from "./types";

interface VisionBoardTabProps {
  visionCards: VisionCard[];
  onAdd: (payload: {
    title: string;
    category: VisionCard["category"];
    description: string;
    imageUrl: string;
    linkedHabitText: string;
  }) => void;
  onDelete: (id: string) => void;
  onImmerse: (card: VisionCard) => void;
  onOpenGuide: () => void;
}

export default function VisionBoardTab({
  visionCards,
  onAdd,
  onDelete,
  onImmerse,
  onOpenGuide,
}: VisionBoardTabProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [cat, setCat] = useState<VisionCard["category"]>("wealth");
  const [image, setImage] = useState(VISION_PRESET_IMAGES[0].url);
  const [habit, setHabit] = useState("");

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      category: cat,
      description: desc.trim(),
      imageUrl: image.trim() || VISION_PRESET_IMAGES[0].url,
      linkedHabitText: habit.trim(),
    });
    setTitle("");
    setDesc("");
    setHabit("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <SpotlightCard className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
              Visual Dream Board
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] mt-0.5">
              Visual beacons linking each aspiration directly to one daily action bridge.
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
              <span>Add Vision Card</span>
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
                  Curate New Vision Card
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  aria-label="Close vision card form"
                  className="min-w-[44px] min-h-[44px] rounded-lg text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Vision Title (e.g., Sovereign Creative Studio)"
                  className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
                />
                <select
                  value={cat}
                  onChange={(e) => setCat(e.target.value as VisionCard["category"])}
                  className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3 py-2.5 min-h-[44px] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E]"
                >
                  <option value="wealth">Wealth &amp; Empire</option>
                  <option value="vitality">Vitality &amp; Longevity</option>
                  <option value="mastery">Craft &amp; Mastery</option>
                  <option value="lifestyle">Freedom &amp; Adventure</option>
                  <option value="relationships">Love &amp; Connection</option>
                </select>
              </div>

              <input
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Core feeling / affirmation (e.g., Calm focus, abundant impact)"
                className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
              />

              <div>
                <span className="font-mono text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] mb-2 block">
                  Choose curated backdrop or paste URL
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-2.5">
                  {VISION_PRESET_IMAGES.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setImage(img.url)}
                      className={`relative h-16 min-h-[44px] rounded-lg overflow-hidden border-2 transition-transform cursor-pointer ${
                        image === img.url
                          ? "border-[#C53024] dark:border-[#F26457] shadow-[2px_2px_0px_#1E449E] scale-95"
                          : "border-[#111524]/15 dark:border-[#F3F6FA]/15 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <div
                        role="img"
                        aria-label={img.label}
                        className="w-full h-full bg-cover bg-center"
                        style={{ backgroundImage: `url(${img.url})` }}
                      />
                    </button>
                  ))}
                </div>
                <input
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Custom Image URL (https://...)"
                  className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 min-h-[44px] text-xs text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
                />
              </div>

              <input
                value={habit}
                onChange={(e) => setHabit(e.target.value)}
                placeholder="Linked Daily Action Bridge (e.g., 90m Deep Work before noon)"
                className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
              />

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex-1 py-2.5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
                >
                  Anchor to Vision Board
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

      {/* Studio Print Plate Grid */}
      {visionCards.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visionCards.map((card) => {
            const catData = CATEGORY_COLORS[card.category] || CATEGORY_COLORS.wealth;
            return (
              <SpotlightCard
                key={card.id}
                hoverLift
                className="group flex flex-col justify-between overflow-hidden"
              >
                <div className="relative h-48 w-full overflow-hidden bg-[#121726] border-b border-[#111524]/12 dark:border-[#F3F6FA]/12">
                  <div
                    role="img"
                    aria-label={card.title}
                    className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500 ease-out"
                    style={{ backgroundImage: `url(${card.imageUrl})` }}
                  />

                  <div className="absolute top-3 left-3">
                    <span className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded ${catData.tag} bg-white/95 dark:bg-[#0E121E]/95`}>
                      {catData.label}
                    </span>
                  </div>

                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onImmerse(card)}
                      title="Full-Screen Breathing Meditation"
                      aria-label={`Meditate on ${card.title}`}
                      className="min-w-[44px] min-h-[44px] rounded-lg bg-white/95 dark:bg-[#0E121E]/95 hover:bg-[#1E449E] dark:hover:bg-[#6B94FF] text-[#111524] dark:text-[#F3F6FA] hover:text-white dark:hover:text-[#0E121E] border border-[#111524]/25 dark:border-[#F3F6FA]/25 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(card.id)}
                      className="min-w-[44px] min-h-[44px] rounded-lg bg-white/95 dark:bg-[#0E121E]/95 hover:bg-[#C53024] dark:hover:bg-[#F26457] text-[#111524] dark:text-[#F3F6FA] hover:text-white dark:hover:text-[#0E121E] border border-[#111524]/25 dark:border-[#F3F6FA]/25 flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Delete vision card"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold font-display text-[#111524] dark:text-[#F3F6FA] leading-snug">
                      {card.title}
                    </h3>
                    {card.description && (
                      <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] line-clamp-2 mt-1.5 font-serif italic">
                        &ldquo;{card.description}&rdquo;
                      </p>
                    )}
                  </div>

                  {card.linkedHabitText && (
                    <div className="p-2.5 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center gap-2 text-xs font-semibold text-[#111524] dark:text-[#F3F6FA]">
                      <Zap className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F5B942] flex-shrink-0" />
                      <span className="truncate">Action Bridge: {card.linkedHabitText}</span>
                    </div>
                  )}
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      ) : (
        <SpotlightCard className="p-8 sm:p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/30 text-[#C53024] dark:text-[#F26457] flex items-center justify-center mx-auto">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
            Your Vision Canvas is open
          </h3>
          <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-sm mx-auto">
            Surround yourself with evocative visual beacons connected to daily micro-habits.
          </p>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center justify-center px-5 py-2.5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
          >
            Create Vision Card
          </button>
        </SpotlightCard>
      )}
    </div>
  );
}
