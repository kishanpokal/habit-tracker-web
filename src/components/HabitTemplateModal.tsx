"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";
import { X, Check, Search, Heart, Sun, BookOpen, Wind, Plus } from "lucide-react";

const TEMPLATE_GROUPS = [
  {
    name: "Health & Energy",
    icon: Heart,
    templates: [
      { name: "Drink 2.5L mineral water", color: "#1E449E", category: "Health", targetDays: 7 },
      { name: "30 min workout / movement", color: "#C53024", category: "Fitness", targetDays: 5 },
      { name: "10,000 steps walked", color: "#B45309", category: "Fitness", targetDays: 6 },
      { name: "Zero processed sugar", color: "#C53024", category: "Health", targetDays: 6 },
      { name: "10 min morning stretch", color: "#0F766E", category: "Fitness", targetDays: 5 },
      { name: "Daily vitamins", color: "#0369A1", category: "Health", targetDays: 7 },
    ],
  },
  {
    name: "Focus & Routine",
    icon: Sun,
    templates: [
      { name: "Wake up by 6:30 AM", color: "#B45309", category: "Productivity", targetDays: 6 },
      { name: "No social media before 11 AM", color: "#C53024", category: "Productivity", targetDays: 5 },
      { name: "Write top 3 priorities", color: "#1E449E", category: "Productivity", targetDays: 7 },
      { name: "90 min deep focus block", color: "#B45309", category: "Productivity", targetDays: 5 },
      { name: "Inbox zero sweep", color: "#0369A1", category: "Productivity", targetDays: 5 },
      { name: "Plan tomorrow before sleep", color: "#1E449E", category: "Productivity", targetDays: 7 },
    ],
  },
  {
    name: "Learning & Craft",
    icon: BookOpen,
    templates: [
      { name: "Read 20 pages", color: "#B45309", category: "Learning", targetDays: 6 },
      { name: "Practice coding / building", color: "#1E449E", category: "Learning", targetDays: 5 },
      { name: "Write daily journal entry", color: "#C53024", category: "Learning", targetDays: 7 },
      { name: "Language practice (15 min)", color: "#7E22CE", category: "Learning", targetDays: 6 },
    ],
  },
  {
    name: "Calm & Sleep",
    icon: Wind,
    templates: [
      { name: "10 min morning breathwork", color: "#0F766E", category: "Mindfulness", targetDays: 7 },
      { name: "Evening gratitude note", color: "#B45309", category: "Mindfulness", targetDays: 7 },
      { name: "Screens off by 10 PM", color: "#334155", category: "Mindfulness", targetDays: 6 },
      { name: "Walk outside in sunlight", color: "#0F766E", category: "Mindfulness", targetDays: 5 },
    ],
  },
];

type HabitTemplateModalProps = {
  onClose: () => void;
};

export default function HabitTemplateModal({ onClose }: HabitTemplateModalProps) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState<string | null>(null);
  const [addedHabits, setAddedHabits] = useState<Set<string>>(new Set());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const filteredGroups = TEMPLATE_GROUPS.map((g) => ({
    ...g,
    templates: g.templates.filter(
      (t) =>
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((g) => g.templates.length > 0);

  const handleAdd = async (
    template: (typeof TEMPLATE_GROUPS)[0]["templates"][0]
  ) => {
    if (!user) return;
    try {
      setAdding(template.name);
      await addDoc(collection(db, "users", user.uid, "habits"), {
        name: template.name,
        color: template.color,
        category: template.category,
        targetDays: template.targetDays,
        reminderTime: null,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        notes: "Added from curated template library",
        isArchived: false,
        createdAt: serverTimestamp(),
      });
      setAddedHabits((prev) => new Set(prev).add(template.name));
      addToast("success", `Added "${template.name}"`);
    } catch {
      addToast("error", "Failed to add habit template");
    } finally {
      setAdding(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111524]/50 dark:bg-[#06080F]/75 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Habit Templates"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 6, scale: 0.98 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-2xl rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/22 dark:border-[#F3F6FA]/22 shadow-xl overflow-hidden my-auto flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#EEF3F8] dark:bg-[#121726] border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 px-5 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-lg font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
              20 Curated Starter Templates
            </h2>
            <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
              Add proven routines directly to your Today board.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close templates modal"
            className="w-11 h-11 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 flex-shrink-0">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter 20 templates by topic or category..."
              aria-label="Filter templates"
              className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] pl-9 pr-3 py-2.5 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E]"
            />
            <Search className="w-4 h-4 text-[#4A5568] dark:text-[#98A4BE] absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
          {filteredGroups.map((group) => {
            const GroupIcon = group.icon;
            return (
              <div key={group.name} className="space-y-2.5">
                <div className="flex items-center gap-2 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 pb-1.5">
                  <GroupIcon className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
                  <h3 className="text-sm font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                    {group.name}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.templates.map((t) => {
                    const isAdded = addedHabits.has(t.name);
                    return (
                      <button
                        key={t.name}
                        type="button"
                        onClick={() => !isAdded && handleAdd(t)}
                        disabled={adding === t.name || isAdded}
                        className={`flex items-center justify-between p-3 rounded-lg border text-left transition-colors min-h-[54px] ${
                          isAdded
                            ? "bg-[#E9EFFC] border-[#1E449E]/40 text-[#1E449E] dark:bg-[#6B94FF]/15 dark:text-[#6B94FF]"
                            : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 hover:border-[#C53024]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 pr-2">
                          <span
                            className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                            style={{ backgroundColor: t.color }}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                              {t.name}
                            </p>
                            <p className="text-[11px] font-mono text-[#4A5568] dark:text-[#98A4BE]">
                              {t.targetDays}d/wk · {t.category}
                            </p>
                          </div>
                        </div>

                        {isAdded ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0">
                            <Check className="w-3.5 h-3.5" /> Added
                          </span>
                        ) : (
                          <span className="w-7 h-7 rounded-md bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center text-[#C53024] dark:text-[#F26457] flex-shrink-0">
                            <Plus className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
