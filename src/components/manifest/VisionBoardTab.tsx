"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Maximize2, Plus, Target, Trash2, X, Zap } from "lucide-react";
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
      <SpotlightCard className="p-4 sm:p-5" spotlightOpacity={0.05}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
              Visual Dream Board
            </h2>
            <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
              Visual beacons linking each aspiration directly to one daily action bridge.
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
              <span>Add Vision Card</span>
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
            <SpotlightCard className="p-5 space-y-4" accentColor="#E54837" spotlightOpacity={0.07}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold font-display">Curate New Vision Card</h3>
                <button
                  onClick={() => setShowAdd(false)}
                  className="p-1.5 rounded-lg text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Vision Title (e.g., Sovereign Creative Studio)"
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] px-3.5 py-2.5 text-xs sm:text-sm font-bold outline-none focus:border-[#E54837]"
                />
                <select
                  value={cat}
                  onChange={(e) => setCat(e.target.value as VisionCard["category"])}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#16161C] px-3 py-2.5 text-xs font-bold outline-none"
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
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-[#E54837]"
              />

              <div>
                <span className="text-[10px] font-bold text-[#71717A] uppercase tracking-[0.12em] mb-2 block">
                  Choose Curated Backdrop or Paste URL
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-2.5">
                  {VISION_PRESET_IMAGES.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setImage(img.url)}
                      className={`relative h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        image === img.url
                          ? "border-[#E54837] ring-2 ring-[#E54837]/30 scale-95"
                          : "border-transparent opacity-75 hover:opacity-100"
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
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] px-3 py-2 text-xs outline-none focus:border-[#E54837]"
                />
              </div>

              <input
                value={habit}
                onChange={(e) => setHabit(e.target.value)}
                placeholder="Linked Daily Action Bridge (e.g., 90m Deep Work before noon)"
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#26262F] bg-[#FAF9F6] dark:bg-[#0B0B0E] px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-[#E54837]"
              />

              <div className="flex gap-2">
                <button
                  onClick={handleSubmit}
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold hover:brightness-105 cursor-pointer"
                >
                  Anchor to Vision Board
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

      {/* Masonry-Style Cinema Grid */}
      {visionCards.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visionCards.map((card) => {
            const catData = CATEGORY_COLORS[card.category] || CATEGORY_COLORS.wealth;
            return (
              <SpotlightCard
                key={card.id}
                hoverLift
                accentColor={catData.accent}
                className="group flex flex-col justify-between p-0"
              >
                <div className="relative h-52 w-full overflow-hidden bg-[#141418]">
                  <div
                    role="img"
                    aria-label={card.title}
                    className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-700 ease-out opacity-90"
                    style={{ backgroundImage: `url(${card.imageUrl})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                  <div className="absolute top-3 left-3">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full backdrop-blur-md bg-black/45 text-white border border-white/15`}
                    >
                      {catData.label}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      onClick={() => onImmerse(card)}
                      title="Full-Screen Breathing Meditation"
                      className="p-2 rounded-xl bg-black/45 hover:bg-black/70 text-white backdrop-blur-md border border-white/15 transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(card.id)}
                      className="p-2 rounded-xl bg-black/45 hover:bg-[#E54837] text-white backdrop-blur-md border border-white/15 transition-colors cursor-pointer"
                      aria-label="Delete vision card"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <h3 className="text-base font-extrabold font-display leading-snug drop-shadow-sm">
                      {card.title}
                    </h3>
                    {card.description && (
                      <p className="text-xs text-white/85 line-clamp-2 mt-1 font-serif italic">
                        &ldquo;{card.description}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                {card.linkedHabitText && (
                  <div className="p-3.5 bg-[#FAF9F6] dark:bg-[#15151B] border-t border-[#E2DFD7]/80 dark:border-[#24242C] flex items-center gap-2 text-[11px] font-bold text-[#52525B] dark:text-[#D4D4D8]">
                    <Zap className="w-3.5 h-3.5 text-[#D99B26] dark:text-[#F5B942] flex-shrink-0" />
                    <span className="truncate">Action Bridge: {card.linkedHabitText}</span>
                  </div>
                )}
              </SpotlightCard>
            );
          })}
        </div>
      ) : (
        <SpotlightCard className="p-10 text-center">
          <Target className="w-9 h-9 mx-auto text-[#E54837] dark:text-[#FF5C4A] mb-3" />
          <h3 className="text-base font-extrabold font-display">Your Vision Canvas is open</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto mt-1 mb-4">
            Surround yourself with evocative visual beacons connected to daily micro-habits.
          </p>
          <button
            onClick={() => setShowAdd(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            Create Vision Card
          </button>
        </SpotlightCard>
      )}
    </div>
  );
}
