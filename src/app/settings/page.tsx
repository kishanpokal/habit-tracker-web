"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { deleteUser } from "firebase/auth";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { soundFX } from "@/lib/soundEffects";
import { codexAudio } from "@/lib/codexAudio";
import { useToast } from "@/components/Toast";
import TopNav from "@/components/TopNav";
import {
  AlertCircle,
  BarChart3,
  Check,
  CheckCircle2,
  Download,
  Info,
  Moon,
  Palette,
  Shield,
  Sun,
  Trash2,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";

function serializeFirestoreValue(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map(serializeFirestoreValue);
  }
  if (typeof value === "object") {
    const maybeTs = value as { toDate?: () => Date; seconds?: number; nanoseconds?: number };
    if (typeof maybeTs.toDate === "function") {
      return maybeTs.toDate().toISOString();
    }
    if (typeof maybeTs.seconds === "number" && typeof maybeTs.nanoseconds === "number") {
      return new Date(maybeTs.seconds * 1000).toISOString();
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = serializeFirestoreValue(v);
    }
    return out;
  }
  return value;
}

const INCLUDED_TOOLS = [
  "Daily Check-In",
  "7-Day Matrix",
  "Month Ledger",
  "Streak Shields",
  "75 Progression Badges",
  "Focus Timer",
  "Codex Journal",
  "Milestone Goals",
  "CSV & PDF Export",
  "JSON Backup",
];

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { addToast } = useToast();

  const [mounted, setMounted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [codexSoundEnabled, setCodexSoundEnabled] = useState(false);

  const [exporting, setExporting] = useState(false);
  const [exportSummary, setExportSummary] = useState<string | null>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    setMounted(true);
    setIsMuted(soundFX.getMuted());
    setCodexSoundEnabled(codexAudio.isEnabled());
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  const handleToggleSoundFX = () => {
    const nextMuted = soundFX.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      soundFX.playHabitComplete();
      addToast("info", "Studio sound effects enabled.");
    } else {
      addToast("info", "Studio sound effects muted.");
    }
  };

  const handleToggleCodexAudio = () => {
    const next = codexAudio.toggle();
    setCodexSoundEnabled(next);
    addToast(
      "info",
      next ? "Codex keystroke audio enabled." : "Codex keystroke audio muted."
    );
  };

  const handlePreviewChime = () => {
    if (isMuted) {
      const nextMuted = soundFX.toggleMute();
      setIsMuted(nextMuted);
    }
    soundFX.playStepChime(2);
  };

  const handleDownloadJsonBackup = async () => {
    if (!user || exporting) return;
    setExporting(true);
    setExportSummary(null);

    const readCollection = async (name: string) => {
      const snap = await getDocs(collection(db, "users", user.uid, name));
      return snap.docs.map((d) => ({
        id: d.id,
        ...(serializeFirestoreValue(d.data()) as Record<string, unknown>),
      }));
    };

    try {
      const [
        userDocRes,
        habitsRes,
        habitLogsRes,
        journalRes,
        goalsRes,
        affRes,
        scriptsRes,
        visionRes,
        gratitudeRes,
        metaRes,
      ] = await Promise.allSettled([
        getDoc(doc(db, "users", user.uid)),
        readCollection("habits"),
        readCollection("habitLogs"),
        readCollection("journal"),
        readCollection("goals"),
        readCollection("manifest_affirmations"),
        readCollection("manifest_scripts"),
        readCollection("manifest_vision"),
        readCollection("manifest_gratitude"),
        readCollection("manifest_meta"),
      ]);

      const unwrapList = (
        res: PromiseSettledResult<Record<string, unknown>[]>
      ) => (res.status === "fulfilled" ? res.value : []);

      const habits = unwrapList(habitsRes);
      const habitLogs = unwrapList(habitLogsRes);
      const journal = unwrapList(journalRes);
      const goals = unwrapList(goalsRes);
      const manifestAffirmations = unwrapList(affRes);
      const manifestScripts = unwrapList(scriptsRes);
      const manifestVision = unwrapList(visionRes);
      const manifestGratitude = unwrapList(gratitudeRes);
      const manifestMeta = unwrapList(metaRes);

      const userDocument =
        userDocRes.status === "fulfilled" && userDocRes.value.exists()
          ? serializeFirestoreValue(userDocRes.value.data())
          : null;

      const backupPayload = {
        schema: "ritualis-workspace-backup-v1",
        exportedAt: new Date().toISOString(),
        account: {
          uid: user.uid,
          email: user.email || null,
          displayName: user.displayName || null,
          emailVerified: user.emailVerified,
        },
        preferences: {
          theme: resolvedTheme || "light",
          soundMuted: soundFX.getMuted(),
          codexAudioEnabled: codexAudio.isEnabled(),
          codexPaperMode:
            typeof window !== "undefined"
              ? localStorage.getItem("codex_paper_mode") || "ruled"
              : "ruled",
          codexFontMode:
            typeof window !== "undefined"
              ? localStorage.getItem("codex_font_mode") || "serif"
              : "serif",
        },
        collections: {
          userDocument,
          habits,
          habitLogs,
          journal,
          goals,
          manifestAffirmations,
          manifestScripts,
          manifestVision,
          manifestGratitude,
          manifestMeta,
        },
      };

      const todaySlug = new Date().toISOString().slice(0, 10);
      const jsonBlob = new Blob([JSON.stringify(backupPayload, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(jsonBlob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `ritualis-backup-${todaySlug}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);

      soundFX.playClick();
      const summary = `Exported ${habits.length} habits, ${habitLogs.length} check-in logs, ${journal.length} journal pages, and ${goals.length} goals.`;
      setExportSummary(summary);
      addToast("success", "Complete JSON workspace backup downloaded.");
    } catch (err) {
      console.error("Backup export failed:", err);
      addToast("error", "Could not complete JSON workspace backup.");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    try {
      setDeleting(true);
      setDeleteError("");
      await deleteUser(user);
      router.replace("/landing");
    } catch {
      const msg =
        "Please sign out and sign back in before deleting your account (re-authentication required).";
      setDeleteError(msg);
      addToast("error", msg);
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-[#1E449E] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] lg:pl-64">
      <TopNav />

      <main className="pt-20 lg:pt-8 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
        {/* Hero Print Plate */}
        <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                Settings &amp; Export
              </h1>
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 dark:border-[#6B94FF]/35 text-[#1E449E] dark:text-[#6B94FF]">
                Studio Controls
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
              Switch paper and inkwell themes, manage Web Audio synthesis, or export your full JSON workspace.
            </p>
          </div>

          <Link
            href="/profile"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] hover:border-[#1E449E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] transition-colors min-h-[44px] self-start md:self-auto"
          >
            <User className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
            <span>Profile Ledger</span>
          </Link>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Theme, Sound & Backup */}
          <div className="lg:col-span-7 space-y-6">
            {/* Theme & Appearance */}
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/25 text-[#C53024] dark:text-[#F26457] flex items-center justify-center">
                  <Palette className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                    Theme &amp; Appearance
                  </h2>
                  <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                    Choose between Daylight Paper and Dark Inkwell print plates.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    key: "light",
                    label: "Daylight Paper",
                    detail: "#EEF3F8 ground with Vermilion & Cobalt ink",
                    icon: Sun,
                    swatches: ["#EEF3F8", "#FFFFFF", "#C53024", "#1E449E"],
                  },
                  {
                    key: "dark",
                    label: "Dark Inkwell",
                    detail: "#0E121E ground with high-contrast studio plates",
                    icon: Moon,
                    swatches: ["#0E121E", "#161B2A", "#F26457", "#6B94FF"],
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = mounted && resolvedTheme === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setTheme(opt.key);
                        soundFX.playClick();
                        addToast("info", `Switched theme to ${opt.label}.`);
                      }}
                      aria-pressed={active}
                      className={`p-4 rounded-xl border text-left transition-colors min-h-[44px] flex flex-col justify-between gap-3 ${
                        active
                          ? "border-[#C53024] dark:border-[#F26457] bg-[#FDECEB]/65 dark:bg-[#F26457]/12 shadow-[2px_2px_0px_#C53024] dark:shadow-[2px_2px_0px_#F26457]"
                          : "border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] hover:border-[#1E449E]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="inline-flex items-center gap-2 text-sm font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                          <Icon
                            className={`w-4 h-4 ${
                              opt.key === "light"
                                ? "text-[#B45309] dark:text-[#F5B942]"
                                : "text-[#1E449E] dark:text-[#6B94FF]"
                            }`}
                          />
                          {opt.label}
                        </span>
                        {active && (
                          <span className="w-6 h-6 rounded bg-[#C53024] dark:bg-[#F26457] text-white dark:text-[#0E121E] flex items-center justify-center flex-shrink-0">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                        {opt.detail}
                      </p>

                      <div className="flex items-center gap-1.5 pt-1">
                        {opt.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-5 h-5 rounded border border-[#111524]/25 dark:border-[#F3F6FA]/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Sound & Tactile Audio Controls */}
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/25 text-[#1E449E] dark:text-[#6B94FF] flex items-center justify-center">
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </span>
                <div>
                  <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                    Studio Audio Preferences
                  </h2>
                  <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                    Procedural Web Audio tones with zero external audio downloads.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#111524]/12 dark:divide-[#F3F6FA]/12 rounded-lg border border-[#111524]/12 dark:border-[#F3F6FA]/12 bg-[#F7FAFD] dark:bg-[#0E121E]">
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#111524] dark:text-[#F3F6FA]">
                        Habit &amp; Stamp Sound Effects
                      </span>
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border ${
                          !isMuted
                            ? "bg-[#E9EFFC] border-[#1E449E]/30 text-[#1E449E] dark:bg-[#6B94FF]/15 dark:text-[#6B94FF]"
                            : "bg-white dark:bg-[#161B2A] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE]"
                        }`}
                      >
                        {isMuted ? "Muted" : "Active"}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                      Chimes on check-ins, numeric +/- steppers, Streak Shields, and daily completion.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={handlePreviewChime}
                      className="px-3 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-white dark:bg-[#161B2A] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors min-h-[44px]"
                    >
                      Test Chime
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleSoundFX}
                      aria-pressed={!isMuted}
                      className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] ${
                        !isMuted
                          ? "bg-[#1E449E] hover:bg-[#173680] dark:bg-[#6B94FF] text-white dark:text-[#0E121E]"
                          : "bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E]"
                      }`}
                    >
                      {isMuted ? (
                        <>
                          <Volume2 className="w-4 h-4" />
                          <span>Enable Audio</span>
                        </>
                      ) : (
                        <>
                          <VolumeX className="w-4 h-4" />
                          <span>Mute Audio</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#111524] dark:text-[#F3F6FA]">
                        Codex Journal Keystroke Audio
                      </span>
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border ${
                          codexSoundEnabled
                            ? "bg-[#FEF3C7] border-[#B45309]/30 text-[#B45309] dark:bg-[#F5B942]/15 dark:text-[#F5B942]"
                            : "bg-white dark:bg-[#161B2A] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE]"
                        }`}
                      >
                        {codexSoundEnabled ? "Active" : "Muted"}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                      Pen-nib and mechanical typewriter tactile acoustics while writing in Codex Journal.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleCodexAudio}
                    aria-pressed={codexSoundEnabled}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-white dark:bg-[#161B2A] hover:border-[#1E449E] transition-colors text-xs font-bold text-[#111524] dark:text-[#F3F6FA] min-h-[44px] flex-shrink-0"
                  >
                    {codexSoundEnabled ? (
                      <>
                        <VolumeX className="w-4 h-4 text-[#B45309] dark:text-[#F5B942]" />
                        <span>Disable Codex Audio</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
                        <span>Enable Codex Audio</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>

            {/* Complete JSON Workspace Backup */}
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/25 text-[#1E449E] dark:text-[#6B94FF] flex items-center justify-center">
                  <Download className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                    Complete JSON Workspace Backup
                  </h2>
                  <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                    Download a portable archive of all habits, check-ins, journal pages, goals, and manifest entries.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 text-xs text-[#4A5568] dark:text-[#98A4BE] space-y-2">
                <p className="font-semibold text-[#111524] dark:text-[#F3F6FA]">
                  Included in backup payload:
                </p>
                <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                  {[
                    "habits",
                    "habitLogs",
                    "journal",
                    "goals",
                    "manifest_affirmations",
                    "manifest_scripts",
                    "manifest_vision",
                    "manifest_gratitude",
                    "manifest_meta",
                    "studio preferences",
                  ].map((item) => (
                    <span
                      key={item}
                      className="px-2 py-0.5 rounded bg-white dark:bg-[#161B2A] border border-[#111524]/12 dark:border-[#F3F6FA]/12"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {exportSummary && (
                <div
                  role="status"
                  className="p-3 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 text-[#1E449E] dark:text-[#6B94FF] text-xs font-bold flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{exportSummary}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadJsonBackup}
                  disabled={exporting}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E449E] hover:bg-[#173680] dark:bg-[#6B94FF] dark:hover:bg-[#82A6FF] text-white dark:text-[#0E121E] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn disabled:opacity-50 min-h-[44px]"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {exporting ? "Preparing Backup..." : "Download JSON Backup"}
                  </span>
                </button>

                <Link
                  href="/analytics"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] hover:border-[#1E449E] transition-colors text-xs font-bold text-[#111524] dark:text-[#F3F6FA] min-h-[44px]"
                >
                  <BarChart3 className="w-4 h-4 text-[#C53024] dark:text-[#F26457]" />
                  <span>CSV &amp; PDF Reports</span>
                </Link>
              </div>
            </section>
          </div>

          {/* Right Column: Studio Capabilities, About & Danger Zone */}
          <div className="lg:col-span-5 space-y-6">
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#FEF3C7] dark:bg-[#F5B942]/15 border border-[#B45309]/25 text-[#B45309] dark:text-[#F5B942] flex items-center justify-center">
                  <Shield className="w-4 h-4" />
                </span>
                <h2 className="text-base font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                  Included Studio Tools
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {INCLUDED_TOOLS.map((tool) => (
                  <span
                    key={tool}
                    className="px-3 py-1.5 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] border border-[#111524]/15 dark:border-[#F3F6FA]/14"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </section>

            {/* About Spec Table */}
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F7FAFD] dark:bg-[#121726] border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center gap-2">
                <Info className="w-4 h-4 text-[#C53024] dark:text-[#F26457]" />
                <h2 className="text-sm font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                  About Ritualis
                </h2>
              </div>

              <div className="px-5 divide-y divide-[#111524]/12 dark:divide-[#F3F6FA]/12 text-xs">
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#4A5568] dark:text-[#98A4BE]">Design Edition</span>
                  <span className="font-bold text-[#C53024] dark:text-[#F26457] text-right">
                    Risograph Duotone Studio Log
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#4A5568] dark:text-[#98A4BE]">Engine</span>
                  <span className="font-mono font-bold text-[#111524] dark:text-[#F3F6FA] text-right">
                    Next.js 16 + React 19
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#4A5568] dark:text-[#98A4BE]">Cloud Storage</span>
                  <span className="font-mono font-bold text-[#111524] dark:text-[#F3F6FA] text-right">
                    Firebase Cloud Firestore
                  </span>
                </div>
              </div>
            </section>

            {/* Danger Zone */}
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#C53024]/40 dark:border-[#F26457]/40 p-5 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/30 text-[#C53024] dark:text-[#F26457] flex items-center justify-center">
                  <Trash2 className="w-4 h-4" />
                </span>
                <h2 className="text-base font-display font-bold text-[#C53024] dark:text-[#F26457]">
                  Danger Zone
                </h2>
              </div>

              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                Permanently delete your practitioner account. Export a JSON backup above before removing your workspace.
              </p>

              {deleteError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/35 text-[#C53024] dark:text-[#F26457] text-xs font-semibold flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{deleteError}</span>
                </div>
              )}

              {showDeleteConfirm ? (
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] text-xs font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn disabled:opacity-50 min-h-[44px]"
                  >
                    {deleting ? "Deleting Account..." : "Confirm Account Deletion"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setShowDeleteConfirm(false);
                    }}
                    className="px-4 py-2.5 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] hover:border-[#1E449E] transition-colors text-xs font-bold text-[#111524] dark:text-[#F3F6FA] min-h-[44px]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setDeleteError("");
                    setShowDeleteConfirm(true);
                  }}
                  className="px-4 py-2.5 rounded-lg border border-[#C53024]/45 dark:border-[#F26457]/45 text-[#C53024] dark:text-[#F26457] hover:bg-[#FDECEB] dark:hover:bg-[#F26457]/15 text-xs font-bold transition-colors min-h-[44px]"
                >
                  Delete My Account
                </button>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
