"use client";

import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";
import { X, Sparkles, Check, Search } from "lucide-react";

const TEMPLATE_GROUPS = [
  {
    name: "🌿 Health & Energy",
    templates: [
      { name: "Drink 2.5L mineral water", color: "#E54837", category: "Health", targetDays: 7 },
      { name: "30 min workout / movement", color: "#D99B26", category: "Fitness", targetDays: 5 },
      { name: "10,000 steps walked", color: "#D97706", category: "Fitness", targetDays: 6 },
      { name: "Zero processed sugar", color: "#E54837", category: "Health", targetDays: 6 },
      { name: "10 min morning stretch", color: "#EA580C", category: "Fitness", targetDays: 5 },
      { name: "Daily vitamins", color: "#0284C7", category: "Health", targetDays: 7 },
    ],
  },
  {
    name: "☀️ Focus & Routine",
    templates: [
      { name: "Wake up by 6:30 AM", color: "#D97706", category: "Productivity", targetDays: 6 },
      { name: "No social media before 11 AM", color: "#EA580C", category: "Productivity", targetDays: 5 },
      { name: "Write top 3 priorities", color: "#E54837", category: "Productivity", targetDays: 7 },
      { name: "90 min deep focus block", color: "#D99B26", category: "Productivity", targetDays: 5 },
      { name: "Inbox zero sweep", color: "#0284C7", category: "Productivity", targetDays: 5 },
      { name: "Plan tomorrow before sleep", color: "#E54837", category: "Productivity", targetDays: 7 },
    ],
  },
  {
    name: "📚 Learning & Craft",
    templates: [
      { name: "Read 20 pages", color: "#D97706", category: "Learning", targetDays: 6 },
      { name: "Practice coding / building", color: "#D99B26", category: "Learning", targetDays: 5 },
      { name: "Write daily journal entry", color: "#E54837", category: "Learning", targetDays: 7 },
      { name: "Language practice (15 min)", color: "#9333EA", category: "Learning", targetDays: 6 },
    ],
  },
  {
    name: "🧘 Calm & Sleep",
    templates: [
      { name: "10 min morning breathwork", color: "#E54837", category: "Mindfulness", targetDays: 7 },
      { name: "Evening gratitude note", color: "#D97706", category: "Mindfulness", targetDays: 7 },
      { name: "Screens off by 10 PM", color: "#64748B", category: "Mindfulness", targetDays: 6 },
      { name: "Walk outside in sunlight", color: "#E54837", category: "Mindfulness", targetDays: 5 },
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

  const filteredGroups = TEMPLATE_GROUPS.map((g) => ({
    ...g,
    templates: g.templates.filter(
      (t) =>
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((g) => g.templates.length > 0);

  const handleAdd = async (template: (typeof TEMPLATE_GROUPS)[0]["templates"][0]) => {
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
      addToast("success", `Added "${template.name}"!`);
    } catch {
      addToast("error", "Failed to add habit template");
    } finally {
      setAdding(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl bg-white dark:bg-[#111114] shadow-2xl border border-[#E2DFD7] dark:border-[#24242A] overflow-hidden my-auto flex flex-col max-h-[90vh]">
        <div className="bg-gradient-to-r from-[#E54837] via-[#C93A2B] to-[#D99B26] p-5 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-black font-display text-white">Habit Templates</h2>
              <p className="text-white/80 text-xs font-medium">One-tap habits to get started fast</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-black/20 hover:bg-black/30 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[#E2DFD7] dark:border-[#24242A] flex-shrink-0">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search habits (e.g. water, sleep, focus)..."
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] pl-8 pr-3 py-2 text-xs text-[#141416] dark:text-[#FAFAFA] outline-none focus:border-[#E54837]"
            />
            <Search className="w-3.5 h-3.5 text-[#71717A] absolute left-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
          {filteredGroups.map((group) => (
            <div key={group.name} className="space-y-2.5">
              <h3 className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] uppercase tracking-wider">
                {group.name}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.templates.map((t) => {
                  const isAdded = addedHabits.has(t.name);
                  return (
                    <button
                      key={t.name}
                      onClick={() => !isAdded && handleAdd(t)}
                      disabled={adding === t.name || isAdded}
                      className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                        isAdded
                          ? "bg-[#E54837]/10 border-[#E54837]/30 text-[#E54837] dark:text-[#FF5C4A]"
                          : "bg-[#FAF9F6] dark:bg-[#16161B] border-[#E2DFD7] dark:border-[#24242A] hover:border-[#E54837]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: t.color }} />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA] truncate">{t.name}</p>
                          <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA]">{t.targetDays} days/wk</p>
                        </div>
                      </div>

                      {isAdded ? (
                        <span className="flex items-center gap-0.5 text-[10px] font-bold text-[#E54837] dark:text-[#FF5C4A]">
                          <Check className="w-3 h-3" /> Added
                        </span>
                      ) : (
                        <span className="text-sm text-[#E54837] dark:text-[#FF5C4A] font-bold">+</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
