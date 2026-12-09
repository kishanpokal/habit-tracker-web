"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendEmailVerification,
  updatePassword,
  updateProfile,
} from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { clearFirestorePermissionError, reportFirestoreError } from "@/lib/firestoreError";
import { useAuth } from "@/context/AuthContext";
import { useHabits } from "@/hooks/useHabits";
import { soundFX } from "@/lib/soundEffects";
import { useToast } from "@/components/Toast";
import TopNav from "@/components/TopNav";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Flame,
  Key,
  Layers,
  Mail,
  Settings,
  Shield,
  SlidersHorizontal,
  User,
} from "lucide-react";

function nextDayString(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + 1);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const { habits } = useHabits();
  const { addToast } = useToast();
  const router = useRouter();

  const [displayName, setDisplayName] = useState("");
  const [savedDisplayName, setSavedDisplayName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [message, setMessage] = useState<{ type: "" | "success" | "error"; text: string }>({
    type: "",
    text: "",
  });

  const [ledgerStats, setLedgerStats] = useState({
    totalCheckins: 0,
    activeDays: 0,
    bestStreak: 0,
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
    } else {
      const initialName = user.displayName || "";
      setDisplayName(initialName);
      setSavedDisplayName(initialName);
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = onSnapshot(
      collection(db, "users", user.uid, "habitLogs"),
      (snap) => {
        clearFirestorePermissionError();
        let totalCheckins = 0;
        const distinctDays = new Set<string>();
        const habitDates = new Map<string, Set<string>>();

        snap.docs.forEach((d) => {
          const data = d.data();
          const date = typeof data.date === "string" ? data.date : "";
          const habitId = typeof data.habitId === "string" ? data.habitId : "";
          const satisfied = Boolean(data.completed) || Boolean(data.isFrozen);

          if (data.completed) {
            totalCheckins += 1;
          }
          if (satisfied && date) {
            distinctDays.add(date);
            if (habitId) {
              if (!habitDates.has(habitId)) {
                habitDates.set(habitId, new Set());
              }
              habitDates.get(habitId)!.add(date);
            }
          }
        });

        let bestStreak = 0;
        habitDates.forEach((dateSet) => {
          const sorted = Array.from(dateSet).sort();
          let run = 0;
          let prev = "";
          for (const dt of sorted) {
            if (prev && nextDayString(prev) === dt) {
              run += 1;
            } else {
              run = 1;
            }
            if (run > bestStreak) bestStreak = run;
            prev = dt;
          }
        });

        setLedgerStats({
          totalCheckins,
          activeDays: distinctDays.size,
          bestStreak,
        });
      },
      (err) => {
        reportFirestoreError("profile habitLogs listener", err);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = displayName.trim();
    if (!trimmed) {
      setMessage({ type: "error", text: "Please enter a display name." });
      return;
    }

    try {
      setSaving(true);
      setMessage({ type: "", text: "" });
      await updateProfile(user, { displayName: trimmed });
      setSavedDisplayName(trimmed);
      soundFX.playClick();
      setMessage({ type: "success", text: "Practitioner name updated successfully." });
      addToast("success", "Display name saved.");
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to update profile." });
      addToast("error", "Could not update display name.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setMessage({ type: "error", text: "Please fill in all password fields." });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: "error", text: "New password must be at least 6 characters." });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setMessage({ type: "error", text: "New passwords do not match." });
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
      soundFX.playClick();
      setMessage({ type: "success", text: "Password updated successfully." });
      addToast("success", "Password updated.");
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to update password." });
      addToast("error", "Password update failed.");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleSendVerification = async () => {
    if (!user || user.emailVerified) return;
    try {
      setSendingVerify(true);
      await sendEmailVerification(user);
      soundFX.playClick();
      setMessage({ type: "success", text: "Verification email dispatched. Check your inbox." });
      addToast("success", "Verification email sent.");
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err?.message || "Unable to send verification email right now.",
      });
    } finally {
      setSendingVerify(false);
    }
  };

  const handleCopyUid = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      soundFX.playClick();
      setCopiedUid(true);
      addToast("info", "Account UID copied.");
      setTimeout(() => setCopiedUid(false), 1800);
    } catch {
      addToast("error", "Clipboard access unavailable.");
    }
  };

  const providerLabel = useMemo(() => {
    if (!user) return "Email & Password";
    const providers = user.providerData.map((p) =>
      p.providerId === "google.com"
        ? "Google"
        : p.providerId === "password"
        ? "Email & Password"
        : p.providerId
    );
    return providers.length > 0 ? Array.from(new Set(providers)).join(", ") : "Email & Password";
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-[#1E449E] border-t-transparent animate-spin" />
      </div>
    );
  }

  const isEmailUser = user.providerData.some((p) => p.providerId === "password");
  const resolvedName =
    savedDisplayName || user.displayName || user.email?.split("@")[0] || "Practitioner";
  const userInitial = resolvedName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] lg:pl-64">
      <TopNav />

      <main className="pt-20 lg:pt-8 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
        {/* Hero Identity Plate */}
        <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#1E449E] dark:bg-[#6B94FF] text-white dark:text-[#0E121E] border border-[#111524]/25 dark:border-[#F3F6FA]/25 shadow-[2px_2px_0px_#C53024] flex items-center justify-center text-2xl sm:text-3xl font-display font-extrabold flex-shrink-0">
                {userInitial}
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA] truncate max-w-full">
                    {resolvedName}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded border ${
                      user.emailVerified
                        ? "bg-[#E9EFFC] border-[#1E449E]/30 text-[#1E449E] dark:bg-[#6B94FF]/15 dark:border-[#6B94FF]/35 dark:text-[#6B94FF]"
                        : "bg-[#FEF3C7] border-[#B45309]/30 text-[#B45309] dark:bg-[#F5B942]/15 dark:border-[#F5B942]/35 dark:text-[#F5B942]"
                    }`}
                  >
                    <Shield className="w-3 h-3" />
                    {user.emailVerified ? "Verified Account" : "Verification Pending"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
                  <span className="inline-flex items-center gap-1.5 min-w-0 max-w-full">
                    <Mail className="w-3.5 h-3.5 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!user.emailVerified && (
                <button
                  type="button"
                  onClick={handleSendVerification}
                  disabled={sendingVerify}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#B45309]/40 bg-[#FEF3C7] dark:bg-[#F5B942]/15 text-[#B45309] dark:text-[#F5B942] text-xs font-bold min-h-[44px] disabled:opacity-50"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{sendingVerify ? "Sending..." : "Verify Email"}</span>
                </button>
              )}

              <Link
                href="/settings"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] hover:border-[#1E449E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] transition-colors min-h-[44px]"
              >
                <Settings className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
                <span>Settings &amp; Export</span>
              </Link>
            </div>
          </div>

          <div className="pt-4 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3.5 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Active Habits
              </span>
              <span className="text-lg font-display font-extrabold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                {habits.length}
              </span>
            </div>

            <div className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3.5 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Total Check-Ins
              </span>
              <span className="text-lg font-display font-extrabold font-numeric text-[#1E449E] dark:text-[#6B94FF]">
                {ledgerStats.totalCheckins}
              </span>
            </div>

            <div className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3.5 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Best Streak Record
              </span>
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#C53024] dark:text-[#F26457]" />
                <span className="text-lg font-display font-extrabold font-numeric text-[#C53024] dark:text-[#F26457]">
                  {ledgerStats.bestStreak}d
                </span>
              </div>
            </div>

            <div className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3.5 py-2.5">
              <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block">
                Days Logged
              </span>
              <span className="text-lg font-display font-extrabold font-numeric text-[#B45309] dark:text-[#F5B942]">
                {ledgerStats.activeDays}
              </span>
            </div>
          </div>
        </section>

        {message.text && (
          <div
            role={message.type === "error" ? "alert" : "status"}
            className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2.5 ${
              message.type === "success"
                ? "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border-[#1E449E]/35 dark:border-[#6B94FF]/35 text-[#1E449E] dark:text-[#6B94FF]"
                : "bg-[#FDECEB] dark:bg-[#F26457]/15 border-[#C53024]/35 dark:border-[#F26457]/35 text-[#C53024] dark:text-[#F26457]"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Name & Security */}
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/25 text-[#C53024] dark:text-[#F26457] flex items-center justify-center">
                  <User className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                    Practitioner Name
                  </h2>
                  <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                    Displayed in your Today greeting, sidebar, and streak share cards.
                  </p>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-3">
                <div>
                  <label
                    htmlFor="profile-display-name"
                    className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block"
                  >
                    Display Name
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      id="profile-display-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your practitioner name"
                      className="flex-1 min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 py-2 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-5 py-2 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] font-bold text-xs sm:text-sm shadow-[2px_2px_0px_#111524] riso-stamp-btn disabled:opacity-50 min-h-[44px] flex-shrink-0"
                    >
                      {saving ? "Saving..." : "Save Name"}
                    </button>
                  </div>
                </div>
              </form>
            </section>

            {isEmailUser ? (
              <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#FEF3C7] dark:bg-[#F5B942]/15 border border-[#B45309]/25 text-[#B45309] dark:text-[#F5B942] flex items-center justify-center">
                    <Key className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                      Password &amp; Security
                    </h2>
                    <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                      Re-authenticate with your current password before setting a new one.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-3">
                  <div>
                    <label
                      htmlFor="profile-current-password"
                      className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block"
                    >
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        id="profile-current-password"
                        type={showCurrentPw ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                        autoComplete="current-password"
                        className="w-full min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 pr-12 py-2 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPw((v) => !v)}
                        aria-label={showCurrentPw ? "Hide current password" : "Show current password"}
                        className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE]"
                      >
                        {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="profile-new-password"
                        className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block"
                      >
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          id="profile-new-password"
                          type={showNewPw ? "text" : "password"}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Min 6 characters"
                          autoComplete="new-password"
                          className="w-full min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 pr-12 py-2 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPw((v) => !v)}
                          aria-label={showNewPw ? "Hide new password" : "Show new password"}
                          className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE]"
                        >
                          {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="profile-confirm-password"
                        className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1.5 block"
                      >
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <input
                          id="profile-confirm-password"
                          type={showConfirmPw ? "text" : "password"}
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="Repeat new password"
                          autoComplete="new-password"
                          className="w-full min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3.5 pr-12 py-2 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPw((v) => !v)}
                          aria-label={showConfirmPw ? "Hide confirmation password" : "Show confirmation password"}
                          className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE]"
                        >
                          {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#1E449E] hover:bg-[#173680] dark:bg-[#6B94FF] dark:hover:bg-[#82A6FF] text-white dark:text-[#0E121E] font-bold text-xs sm:text-sm shadow-[2px_2px_0px_#111524] riso-stamp-btn disabled:opacity-50 min-h-[44px]"
                  >
                    {changingPassword ? "Updating Password..." : "Update Password"}
                  </button>
                </form>
              </section>
            ) : (
              <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/25 text-[#1E449E] dark:text-[#6B94FF] flex items-center justify-center">
                    <Key className="w-4 h-4" />
                  </span>
                  <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                    External Sign-In Security
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
                  Your workspace is authenticated via {providerLabel}. Password and two-factor authentication settings are managed directly through your identity provider.
                </p>
              </section>
            )}
          </div>

          {/* Right Column: Habits Summary & Account Metadata */}
          <div className="lg:col-span-5 space-y-6">
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/25 text-[#1E449E] dark:text-[#6B94FF] flex items-center justify-center">
                    <SlidersHorizontal className="w-4 h-4" />
                  </span>
                  <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                    Habit Registry
                  </h2>
                </div>
                <span className="font-mono font-numeric text-xs font-bold text-[#1E449E] dark:text-[#6B94FF]">
                  {habits.length} active
                </span>
              </div>

              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                Review your routine schedule, edit numeric targets, or change ink accents in the Habit Registry.
              </p>

              {habits.length > 0 ? (
                <div className="rounded-lg border border-[#111524]/12 dark:border-[#F3F6FA]/12 divide-y divide-[#111524]/10 dark:divide-[#F3F6FA]/10 bg-[#F7FAFD] dark:bg-[#0E121E]">
                  {habits.slice(0, 5).map((h) => (
                    <div
                      key={h.id}
                      className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                          style={{ backgroundColor: h.color || "#C53024" }}
                        />
                        <span className="font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                          {h.name}
                        </span>
                      </div>
                      <span className="font-mono font-numeric text-[11px] text-[#4A5568] dark:text-[#98A4BE] flex-shrink-0">
                        {h.targetDays || 7}d/wk
                      </span>
                    </div>
                  ))}
                  {habits.length > 5 && (
                    <div className="px-3 py-2 text-[11px] font-mono text-[#4A5568] dark:text-[#98A4BE]">
                      +{habits.length - 5} more registered habits
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3.5 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 text-xs text-[#4A5568] dark:text-[#98A4BE] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0" />
                  <span>No active habits registered yet.</span>
                </div>
              )}

              <Link
                href="/habits"
                className="w-full py-2.5 px-4 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] font-bold text-xs sm:text-sm shadow-[2px_2px_0px_#111524] riso-stamp-btn flex items-center justify-center gap-2 min-h-[44px]"
              >
                <span>Manage All Habits</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </section>

            {/* Crisp Hairline Account Ledger Table */}
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F7FAFD] dark:bg-[#121726] border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
                <h2 className="text-sm font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                  Account Ledger
                </h2>
              </div>

              <div className="px-5 divide-y divide-[#111524]/12 dark:divide-[#F3F6FA]/12 text-xs">
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#4A5568] dark:text-[#98A4BE]">Sign-in Provider</span>
                  <span className="font-bold text-[#111524] dark:text-[#F3F6FA] text-right">
                    {providerLabel}
                  </span>
                </div>

                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#4A5568] dark:text-[#98A4BE]">Account Created</span>
                  <span className="font-mono font-numeric font-bold text-[#111524] dark:text-[#F3F6FA]">
                    {user.metadata.creationTime
                      ? new Date(user.metadata.creationTime).toLocaleDateString()
                      : "N/A"}
                  </span>
                </div>

                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#4A5568] dark:text-[#98A4BE]">Last Sign-in</span>
                  <span className="font-mono font-numeric font-bold text-[#111524] dark:text-[#F3F6FA]">
                    {user.metadata.lastSignInTime
                      ? new Date(user.metadata.lastSignInTime).toLocaleDateString()
                      : "N/A"}
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-[#4A5568] dark:text-[#98A4BE]">Workspace ID</span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono text-[11px] font-semibold text-[#111524] dark:text-[#F3F6FA] truncate max-w-[140px]">
                      {user.uid}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUid}
                      aria-label="Copy workspace UID"
                      className="min-w-[44px] min-h-[44px] rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center text-[#1E449E] dark:text-[#6B94FF] hover:border-[#1E449E] transition-colors"
                    >
                      {copiedUid ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
