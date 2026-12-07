"use client";

import { useAuth } from "@/context/AuthContext";
import { useHabits } from "@/hooks/useHabits";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import TopNav from "@/components/TopNav";
import {
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import { Mail, Shield, Key, User, CheckCircle2, AlertCircle, SlidersHorizontal, ArrowRight } from "lucide-react";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const { habits } = useHabits();
  const router = useRouter();

  const [displayName, setDisplayName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else setDisplayName(user.displayName || "");
  }, [user, loading, router]);

  const handleUpdateProfile = async () => {
    if (!user) return;
    try {
      setSaving(true);
      setMessage({ type: "", text: "" });
      await updateProfile(user, { displayName: displayName.trim() });
      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to update profile" });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!user || !user.email) return;
    if (!currentPassword || !newPassword) {
      setMessage({ type: "error", text: "Please fill in all password fields" });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: "error", text: "New password must be at least 6 characters" });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setMessage({ type: "error", text: "New passwords do not match" });
      return;
    }

    try {
      setChangingPassword(true);
      setMessage({ type: "", text: "" });

      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setMessage({ type: "success", text: "Password changed successfully!" });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to change password" });
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading || !user) return null;

  const isEmailUser = user.providerData.some((p) => p.providerId === "password");
  const userInitial = user.displayName?.charAt(0) || user.email?.charAt(0) || "U";

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] lg:pl-64">
      <TopNav />

      <main className="pt-18 lg:pt-8 pb-32 lg:pb-12 px-3.5 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-6">
        <div className="bg-white dark:bg-[#111114] rounded-3xl border border-[#E2DFD7] dark:border-[#24242A] overflow-hidden shadow-xs">
          <div className="bg-gradient-to-r from-[#E54837] via-[#C93A2B] to-[#D99B26] h-28 relative">
            <div className="absolute -bottom-10 left-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#E54837] to-[#D99B26] flex items-center justify-center text-white text-2xl font-black font-display shadow-xl ring-4 ring-white dark:ring-[#111114]">
                {userInitial.toUpperCase()}
              </div>
            </div>
          </div>

          <div className="pt-14 pb-6 px-6">
            <h1 className="text-xl sm:text-2xl font-black font-display text-[#141416] dark:text-[#FAFAFA]">
              {user.displayName || user.email?.split("@")[0]}
            </h1>
            <div className="flex items-center gap-2 mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <Mail className="w-3.5 h-3.5 text-[#71717A]" />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <Shield className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A]" />
              <span className="text-[11px] text-[#E54837] dark:text-[#FF5C4A] font-bold">
                {user.emailVerified ? "Email verified" : "Email pending verification"}
              </span>
            </div>
          </div>
        </div>

        {message.text && (
          <div
            className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              message.type === "success"
                ? "bg-[#E54837]/10 border-[#E54837]/30 text-[#E54837] dark:text-[#FF5C4A]"
                : "bg-[#D97706]/10 border-[#D97706]/30 text-[#D97706] dark:text-[#FBBF24]"
            }`}
          >
            {message.type === "success" ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />
            <h2 className="text-sm font-bold">Profile Name</h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your display name"
              className="flex-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-3.5 py-2.5 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] outline-none focus:border-[#E54837]"
            />
            <button
              onClick={handleUpdateProfile}
              disabled={saving}
              className="px-5 py-2.5 bg-gradient-to-r from-[#E54837] to-[#D99B26] hover:brightness-105 text-white rounded-xl font-bold text-xs shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Name"}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-5 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#D99B26] dark:text-[#F5B942]" />
              <h2 className="text-sm font-bold">Habit Management</h2>
            </div>
            <span className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA]">
              {habits.length} {habits.length === 1 ? "habit" : "habits"} active
            </span>
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
            Review your habit list, adjust weekly targets, or customize colors.
          </p>

          {habits.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {habits.slice(0, 6).map((h) => (
                <span
                  key={h.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F4F0] dark:bg-[#09090B] border border-[#E2DFD7] dark:border-[#24242A] text-[11px] font-bold text-[#141416] dark:text-[#FAFAFA]"
                >
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: h.color }} />
                  <span className="truncate max-w-[120px]">{h.name}</span>
                </span>
              ))}
              {habits.length > 6 && (
                <span className="px-2 py-1 text-[10px] font-bold text-[#71717A] self-center">
                  +{habits.length - 6} more
                </span>
              )}
            </div>
          )}

          <div className="pt-1">
            <Link
              href="/habits"
              className="w-full py-2.5 px-4 bg-gradient-to-r from-[#E54837] to-[#D99B26] hover:brightness-105 text-white rounded-xl font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Manage All Habits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {isEmailUser && (
          <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24]" />
              <h2 className="text-sm font-bold">Password &amp; Security</h2>
            </div>
            <div className="space-y-2.5">
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-3.5 py-2 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] outline-none focus:border-[#E54837]"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 6 characters)"
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-3.5 py-2 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] outline-none focus:border-[#E54837]"
              />
              <input
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-3.5 py-2 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] outline-none focus:border-[#E54837]"
              />
              <button
                onClick={handleChangePassword}
                disabled={changingPassword}
                className="w-full py-2.5 bg-[#141416] hover:bg-[#24242A] dark:bg-[#ECEAE4] dark:text-[#141416] text-white rounded-xl font-bold text-xs transition-all active:scale-95 disabled:opacity-50"
              >
                {changingPassword ? "Updating password..." : "Update Password"}
              </button>
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-5 shadow-xs space-y-2.5 text-xs">
          <div className="flex items-center justify-between py-1.5 border-b border-[#E2DFD7] dark:border-[#24242A]">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">Sign-in Provider</span>
            <span className="font-bold">{user.providerData[0]?.providerId === "google.com" ? "Google" : "Email & Password"}</span>
          </div>
          <div className="flex items-center justify-between py-1.5 border-b border-[#E2DFD7] dark:border-[#24242A]">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">Account Created</span>
            <span className="font-bold">{user.metadata.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : "N/A"}</span>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">Last Sign-in</span>
            <span className="font-bold">{user.metadata.lastSignInTime ? new Date(user.metadata.lastSignInTime).toLocaleDateString() : "N/A"}</span>
          </div>
        </div>
      </main>
    </div>
  );
}
