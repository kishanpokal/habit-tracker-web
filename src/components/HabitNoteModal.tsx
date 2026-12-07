"use client";

import { useState } from "react";
import { X, Sparkles, FileText, Check } from "lucide-react";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { soundFX } from "@/lib/soundEffects";

interface HabitNoteModalProps {
  habitId: string;
  habitName: string;
  date: string;
  initialNote?: string;
  onClose: () => void;
  onSaved: (note: string) => void;
}

export default function HabitNoteModal({
  habitId,
  habitName,
  date,
  initialNote = "",
  onClose,
  onSaved,
}: HabitNoteModalProps) {
  const { user } = useAuth();
  const [note, setNote] = useState(initialNote);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    try {
      setSaving(true);
      await setDoc(
        doc(db, "users", user.uid, "habitLogs", `${habitId}_${date}`),
        {
          habitId,
          date,
          note: note.trim(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      soundFX.playClick();
      onSaved(note.trim());
      onClose();
    } catch (err) {
      console.error("Failed to save habit note:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-[#E54837] via-[#C93A2B] to-[#D99B26] p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-base font-black font-display leading-tight text-white">Quick Check-In Note</h3>
              <p className="text-white/80 text-[11px] font-medium">{habitName} • {date}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-black/20 hover:bg-black/30 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] block mb-1.5">
              How did it go today?
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Felt energized, finished 20 pages, kept it light today..."
              maxLength={240}
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] p-3 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] outline-none focus:border-[#E54837] focus:ring-2 focus:ring-[#E54837]/20 transition-all resize-none"
            />
            <div className="flex justify-between items-center mt-1 text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#E54837] dark:text-[#FF5C4A]" />
                Short notes help reinforce habits
              </span>
              <span>{note.length}/240</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2DFD7] dark:border-[#24242A]">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold shadow-md hover:brightness-105 active:scale-95 transition-all disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Note"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
