"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, FileText, Check } from "lucide-react";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { reportFirestoreError } from "@/lib/firestoreError";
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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
      reportFirestoreError("save habit note", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111524]/50 dark:bg-[#06080F]/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Check-In Note"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 6, scale: 0.98 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-md rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/22 dark:border-[#F3F6FA]/22 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#EEF3F8] dark:bg-[#121726] border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#1E449E] text-white dark:bg-[#6B94FF] dark:text-[#0E121E] flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-display font-extrabold text-[#111524] dark:text-[#F3F6FA] truncate">
                Check-In Margin Note
              </h3>
              <p className="text-xs font-mono text-[#4A5568] dark:text-[#98A4BE] truncate">
                {habitName} · {date}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close note modal"
            className="w-11 h-11 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] flex-shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label
              htmlFor="habit-margin-note"
              className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] block mb-1.5"
            >
              Session observation
            </label>
            <textarea
              id="habit-margin-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Finished 20 pages, kept focus clean for 25 minutes..."
              maxLength={240}
              className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] p-3 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] resize-none"
            />
            <div className="flex justify-between items-center mt-1.5 text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
              <span>Saved to ledger entry</span>
              <span>{note.length}/240</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 text-xs font-bold text-[#111524] dark:text-[#F3F6FA] min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn disabled:opacity-50 min-h-[40px]"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Note"}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
