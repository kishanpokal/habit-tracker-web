"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import TopNav from "@/components/TopNav";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Trash2, Info, Shield, Palette } from "lucide-react";
import { useState } from "react";
import { deleteUser } from "firebase/auth";

export default function SettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (!user) return;
    try {
      setDeleting(true);
      await deleteUser(user);
      router.replace("/landing");
    } catch {
      alert("Please sign out and sign back in before deleting your account (re-authentication required).");
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] lg:pl-64">
      <TopNav />

      <main className="pt-18 lg:pt-8 pb-32 lg:pb-12 px-3.5 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-6">
        <h1 className="text-2xl font-black font-display tracking-tight">Settings</h1>

        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />
            <h2 className="text-sm font-bold">Theme &amp; Appearance</h2>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { key: "light", label: "Warm Stone", icon: <Sun className="w-5 h-5 text-[#D99B26]" /> },
              { key: "dark", label: "Obsidian Black", icon: <Moon className="w-5 h-5 text-[#FF5C4A]" /> },
              { key: "system", label: "System Sync", icon: <Monitor className="w-5 h-5 text-[#A1A1AA]" /> },
            ].map((opt) => (
              <button
                key={opt.key}
                onClick={() => setTheme(opt.key)}
                className={`flex flex-col items-center gap-2 p-3.5 rounded-xl border-2 transition-all ${
                  theme === opt.key
                    ? "border-[#E54837] dark:border-[#FF5C4A] bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] shadow-xs"
                    : "border-[#E2DFD7] dark:border-[#24242A] hover:border-[#E54837]/40 text-[#52525B] dark:text-[#A1A1AA]"
                }`}
              >
                {opt.icon}
                <span className="text-xs font-bold">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#D99B26] dark:text-[#F5B942]" />
            <h2 className="text-sm font-bold">Included Habit Tools</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              "Daily Check-In",
              "7-Day Chains",
              "Streak Shields",
              "75+ Badges",
              "Focus Timer",
              "Daily Journal",
              "Milestone Goals",
              "PDF & CSV Export",
              "Cloud Sync",
            ].map((f) => (
              <span
                key={f}
                className="px-3 py-1 rounded-lg bg-[#F5F4F0] dark:bg-[#09090B] text-xs font-bold text-[#141416] dark:text-[#FAFAFA] border border-[#E2DFD7] dark:border-[#24242A]"
              >
                {f}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-5 shadow-xs space-y-2 text-xs">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />
            <h2 className="text-sm font-bold">About Ritualis</h2>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#E2DFD7] dark:border-[#24242A]">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">Design Edition</span>
            <span className="font-bold text-[#E54837] dark:text-[#FF5C4A]">Ritualis Studio (Obsidian Black &amp; Vermilion)</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#E2DFD7] dark:border-[#24242A]">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">Engine</span>
            <span className="font-bold">Next.js 16 App Router + React 19</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">Cloud Storage</span>
            <span className="font-bold">Firebase Cloud Firestore</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-[#EA580C]" />
            <h2 className="text-sm font-bold text-[#EA580C]">Danger Zone</h2>
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
            Permanently delete your account and all associated habit check-ins and journal entries.
          </p>
          {showDeleteConfirm ? (
            <div className="flex gap-2">
              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="flex-1 py-2.5 bg-[#EA580C] text-white rounded-xl text-xs font-bold hover:brightness-110 transition-colors disabled:opacity-50 shadow-md"
              >
                {deleting ? "Deleting account..." : "Confirm Account Deletion"}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2.5 border border-[#E2DFD7] dark:border-[#24242A] rounded-xl text-xs font-bold text-[#141416] dark:text-[#FAFAFA]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 border border-[#EA580C]/40 text-[#EA580C] hover:bg-[#EA580C]/10 rounded-xl text-xs font-bold transition-colors"
            >
              Delete My Account
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
