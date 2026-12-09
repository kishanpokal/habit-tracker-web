"use client";

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import TopNav from "@/components/TopNav";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/components/Toast";
import { soundFX } from "@/lib/soundEffects";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import BeginnerManifestWizard from "@/components/manifest/BeginnerManifestWizard";
import ManifestationGuideModal from "@/components/manifest/ManifestationGuideModal";
import ManifestHero from "@/components/manifest/ManifestHero";
import AffirmationsTab from "@/components/manifest/AffirmationsTab";
import ScriptingTab from "@/components/manifest/ScriptingTab";
import VisionBoardTab from "@/components/manifest/VisionBoardTab";
import GratitudeTab from "@/components/manifest/GratitudeTab";
import Ritual369Tab from "@/components/manifest/Ritual369Tab";
import {
  Affirmation,
  GratitudeEntry,
  ManifestTab,
  ScriptEntry,
  ThreeSixNineData,
  VisionCard,
  getTodayString,
  isTodaySafe,
} from "@/components/manifest/types";
import { ArrowRight, CheckCircle2, Copy, ShieldAlert, X } from "lucide-react";

export default function ManifestPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addToast } = useToast();
  const shouldReduceMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState<ManifestTab>("affirmations");
  const [isMuted, setIsMuted] = useState(soundFX.getMuted());
  const [permissionError, setPermissionError] = useState(false);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showWizardModal, setShowWizardModal] = useState(false);

  const [affirmations, setAffirmations] = useState<Affirmation[]>([]);
  const [scripts, setScripts] = useState<ScriptEntry[]>([]);
  const [visionCards, setVisionCards] = useState<VisionCard[]>([]);
  const [activeImmerseCard, setActiveImmerseCard] = useState<VisionCard | null>(null);
  const [gratitudeEntries, setGratitudeEntries] = useState<GratitudeEntry[]>([]);
  const [threeSixNine, setThreeSixNine] = useState<ThreeSixNineData>({
    intention:
      "I am grateful now that boundless health, financial clarity, and deep focus flow naturally into my daily life.",
    startDate: getTodayString(),
    currentDay: 1,
    logs: {},
  });
  const [loading, setLoading] = useState(true);

  const todayStr = getTodayString();

  // Auth gate
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  // Escape key dismissal for page-level overlays
  useEffect(() => {
    if (!activeImmerseCard && !showRuleModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeImmerseCard) setActiveImmerseCard(null);
        else if (showRuleModal) setShowRuleModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeImmerseCard, showRuleModal]);

  const toggleAudio = () => {
    const muted = soundFX.toggleMute();
    setIsMuted(muted);
    addToast("info", muted ? "Audio feedback muted" : "Audio feedback active");
  };

  const saveLocal = useCallback(
    (key: string, data: unknown) => {
      if (typeof window === "undefined" || !user) return;
      try {
        localStorage.setItem(`manifest_${user.uid}_${key}`, JSON.stringify(data));
      } catch {
        // Ignore storage errors
      }
    },
    [user]
  );

  const loadLocal = useCallback(
    <T,>(key: string, fallback: T): T => {
      if (typeof window === "undefined" || !user) return fallback;
      try {
        const stored = localStorage.getItem(`manifest_${user.uid}_${key}`);
        return stored ? (JSON.parse(stored) as T) : fallback;
      } catch {
        return fallback;
      }
    },
    [user]
  );

  useEffect(() => {
    if (!user) return;

    const localAff = loadLocal<Affirmation[]>("affirmations", []);
    const localScripts = loadLocal<ScriptEntry[]>("scripts", []);
    const localVision = loadLocal<VisionCard[]>("vision", []);
    const localGrat = loadLocal<GratitudeEntry[]>("gratitude", []);
    const local369 = loadLocal<ThreeSixNineData>("369", {
      intention:
        "I am grateful now that boundless health, financial clarity, and deep focus flow naturally into my daily life.",
      startDate: getTodayString(),
      currentDay: 1,
      logs: {},
    });

    const initFrame = requestAnimationFrame(() => {
      if (localAff.length) setAffirmations(localAff);
      if (localScripts.length) setScripts(localScripts);
      if (localVision.length) setVisionCards(localVision);
      if (localGrat.length) setGratitudeEntries(localGrat);
      if (local369) setThreeSixNine(local369);
    });

    let hasPermError = false;
    const handleSnapshotError = (error: { code?: string; message?: string }) => {
      if (
        error?.code === "permission-denied" ||
        error?.message?.includes("Missing or insufficient permissions")
      ) {
        if (!hasPermError) {
          hasPermError = true;
          setPermissionError(true);
        }
      }
      setLoading(false);
    };

    const unsubAff = onSnapshot(
      query(collection(db, "users", user.uid, "manifest_affirmations"), orderBy("createdAt", "desc")),
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Affirmation));
        setAffirmations(items);
        saveLocal("affirmations", items);
        setPermissionError(false);
      },
      handleSnapshotError
    );

    const unsubScript = onSnapshot(
      query(collection(db, "users", user.uid, "manifest_scripts"), orderBy("createdAt", "desc")),
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as ScriptEntry));
        setScripts(items);
        saveLocal("scripts", items);
      },
      handleSnapshotError
    );

    const unsubVision = onSnapshot(
      query(collection(db, "users", user.uid, "manifest_vision"), orderBy("createdAt", "desc")),
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as VisionCard));
        setVisionCards(items);
        saveLocal("vision", items);
      },
      handleSnapshotError
    );

    const unsubGrat = onSnapshot(
      query(collection(db, "users", user.uid, "manifest_gratitude"), orderBy("createdAt", "desc")),
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as GratitudeEntry));
        setGratitudeEntries(items);
        saveLocal("gratitude", items);
      },
      handleSnapshotError
    );

    const unsub369 = onSnapshot(
      doc(db, "users", user.uid, "manifest_meta", "369"),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as ThreeSixNineData;
          const parsed: ThreeSixNineData = {
            intention:
              data.intention ||
              "I am grateful now that boundless health, financial clarity, and deep focus flow naturally into my daily life.",
            startDate: data.startDate || getTodayString(),
            currentDay: data.currentDay || 1,
            logs: data.logs || {},
          };
          setThreeSixNine(parsed);
          saveLocal("369", parsed);
        }
        setLoading(false);
      },
      handleSnapshotError
    );

    const timer = setTimeout(() => setLoading(false), 800);

    return () => {
      cancelAnimationFrame(initFrame);
      clearTimeout(timer);
      unsubAff();
      unsubScript();
      unsubVision();
      unsubGrat();
      unsub369();
    };
  }, [user, loadLocal, saveLocal]);

  const stats = useMemo(() => {
    let completedTechniques = 0;
    if (affirmations.some((a) => a.lastPracticedDate === todayStr)) completedTechniques += 1;
    if (scripts.some((s) => isTodaySafe(s.createdAt, todayStr))) completedTechniques += 1;
    if (gratitudeEntries.some((g) => g.type === "gratitude" && g.date === todayStr)) {
      completedTechniques += 1;
    }
    if (visionCards.length > 0) completedTechniques += 1;

    const log369 = threeSixNine.logs[todayStr];
    const total369 = (log369?.morning || 0) + (log369?.afternoon || 0) + (log369?.evening || 0);
    if (total369 > 0) completedTechniques += 1;

    return {
      completedTechniques,
      totalPractices: affirmations.reduce((acc, a) => acc + (a.practiceCount || 0), 0),
      totalProofs: gratitudeEntries.filter((g) => g.type === "evidence").length,
    };
  }, [affirmations, scripts, gratitudeEntries, visionCards.length, threeSixNine, todayStr]);

  /* Handlers */
  const handleAddAffirmation = async (text: string, category: Affirmation["category"]) => {
    if (!user) return;
    const newItem: Affirmation = {
      id: "aff_" + Date.now(),
      text,
      category,
      lastPracticedDate: "",
      practiceCount: 0,
      streak: 0,
      createdAt: new Date().toISOString(),
    };
    const updated = [newItem, ...affirmations];
    setAffirmations(updated);
    saveLocal("affirmations", updated);
    soundFX.playStepChime(1);
    addToast("success", "Affirmation anchored to your practice!");

    try {
      await addDoc(collection(db, "users", user.uid, "manifest_affirmations"), {
        text,
        category,
        lastPracticedDate: "",
        practiceCount: 0,
        streak: 0,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Saved locally
    }
  };

  const handleChargeAffirmation = async (aff: Affirmation) => {
    if (!user) return;
    const isTodayAlready = aff.lastPracticedDate === todayStr;
    const newStreak = isTodayAlready ? aff.streak : (aff.streak || 0) + 1;
    const newCount = (aff.practiceCount || 0) + 1;

    const updated = affirmations.map((a) =>
      a.id === aff.id
        ? { ...a, lastPracticedDate: todayStr, practiceCount: newCount, streak: newStreak }
        : a
    );
    setAffirmations(updated);
    saveLocal("affirmations", updated);
    soundFX.playStepChime(Math.min(newStreak, 5));
    addToast("success", `Charged! Spoken ${newCount} times (${newStreak}d streak)`);

    try {
      if (!aff.id.startsWith("aff_")) {
        await updateDoc(doc(db, "users", user.uid, "manifest_affirmations", aff.id), {
          lastPracticedDate: todayStr,
          practiceCount: newCount,
          streak: newStreak,
        });
      }
    } catch {
      // Saved locally
    }
  };

  const handleDeleteAffirmation = async (id: string) => {
    if (!user) return;
    const updated = affirmations.filter((a) => a.id !== id);
    setAffirmations(updated);
    saveLocal("affirmations", updated);
    addToast("info", "Affirmation removed");
    try {
      if (!id.startsWith("aff_")) {
        await deleteDoc(doc(db, "users", user.uid, "manifest_affirmations", id));
      }
    } catch {
      // Handled locally
    }
  };

  const handleWizardComplete = async (data: {
    affirmationText: string;
    category: "confidence" | "wealth" | "vitality" | "peace" | "mastery";
    visionTitle: string;
    visionDescription: string;
    visionImageUrl: string;
    visionHabit: string;
  }) => {
    if (!user) return;

    const newAff: Affirmation = {
      id: "aff_" + Date.now(),
      text: data.affirmationText,
      category: data.category,
      lastPracticedDate: todayStr,
      practiceCount: 1,
      streak: 1,
      createdAt: new Date().toISOString(),
    };
    const updatedAff = [newAff, ...affirmations];
    setAffirmations(updatedAff);
    saveLocal("affirmations", updatedAff);

    const newVis: VisionCard = {
      id: "vision_" + (Date.now() + 1),
      title: data.visionTitle,
      category: data.category,
      description: data.visionDescription,
      imageUrl: data.visionImageUrl,
      linkedHabitText: data.visionHabit,
      createdAt: new Date().toISOString(),
    };
    const updatedVis = [newVis, ...visionCards];
    setVisionCards(updatedVis);
    saveLocal("vision", updatedVis);

    const newGrat: GratitudeEntry = {
      id: "grat_" + (Date.now() + 2),
      date: todayStr,
      type: "gratitude",
      items: [
        `Started my manifestation journey: "${data.visionTitle}"`,
        `Anchored my daily micro-habit: "${data.visionHabit}"`,
        "Took 30 seconds to visualize and believe in my dream",
      ],
      createdAt: new Date().toISOString(),
    };
    const updatedGrat = [newGrat, ...gratitudeEntries];
    setGratitudeEntries(updatedGrat);
    saveLocal("gratitude", updatedGrat);

    soundFX.playHyperspaceWarp();
    addToast("success", "Welcome to your manifestation sanctuary! Everything is anchored.");

    try {
      await addDoc(collection(db, "users", user.uid, "manifest_affirmations"), {
        text: newAff.text,
        category: newAff.category,
        lastPracticedDate: todayStr,
        practiceCount: 1,
        streak: 1,
        createdAt: serverTimestamp(),
      });
      await addDoc(collection(db, "users", user.uid, "manifest_vision"), {
        title: newVis.title,
        category: newVis.category,
        description: newVis.description,
        imageUrl: newVis.imageUrl,
        linkedHabitText: newVis.linkedHabitText,
        createdAt: serverTimestamp(),
      });
      await addDoc(collection(db, "users", user.uid, "manifest_gratitude"), {
        date: todayStr,
        type: "gratitude",
        items: newGrat.items,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Saved locally
    }
  };

  const handleAddScript = async (payload: {
    title: string;
    dateAnchor: string;
    sensoryAnchor: string;
    content: string;
  }) => {
    if (!user) return;
    const newItem: ScriptEntry = {
      id: "script_" + Date.now(),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    const updated = [newItem, ...scripts];
    setScripts(updated);
    saveLocal("scripts", updated);
    soundFX.playHyperspaceWarp();
    addToast("success", "Future Memory sealed into your practice!");

    try {
      await addDoc(collection(db, "users", user.uid, "manifest_scripts"), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Saved locally
    }
  };

  const handleDeleteScript = async (id: string) => {
    if (!user) return;
    const updated = scripts.filter((s) => s.id !== id);
    setScripts(updated);
    saveLocal("scripts", updated);
    addToast("info", "Script entry removed");
    try {
      if (!id.startsWith("script_")) {
        await deleteDoc(doc(db, "users", user.uid, "manifest_scripts", id));
      }
    } catch {
      // Handled locally
    }
  };

  const handleAddVision = async (payload: {
    title: string;
    category: VisionCard["category"];
    description: string;
    imageUrl: string;
    linkedHabitText: string;
  }) => {
    if (!user) return;
    const newItem: VisionCard = {
      id: "vision_" + Date.now(),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    const updated = [newItem, ...visionCards];
    setVisionCards(updated);
    saveLocal("vision", updated);
    soundFX.playStepChime(2);
    addToast("success", "Vision card placed in your sanctuary!");

    try {
      await addDoc(collection(db, "users", user.uid, "manifest_vision"), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Handled locally
    }
  };

  const handleDeleteVision = async (id: string) => {
    if (!user) return;
    const updated = visionCards.filter((v) => v.id !== id);
    setVisionCards(updated);
    saveLocal("vision", updated);
    addToast("info", "Vision card removed");
    try {
      if (!id.startsWith("vision_")) {
        await deleteDoc(doc(db, "users", user.uid, "manifest_vision", id));
      }
    } catch {
      // Handled locally
    }
  };

  const handleSaveGratitude = async (items: string[]) => {
    if (!user) return;
    if (items.length === 0) {
      addToast("error", "Please write at least one gratitude reflection");
      return;
    }
    const newItem: GratitudeEntry = {
      id: "grat_" + Date.now(),
      date: todayStr,
      type: "gratitude",
      items,
      createdAt: new Date().toISOString(),
    };
    const updated = [newItem, ...gratitudeEntries];
    setGratitudeEntries(updated);
    saveLocal("gratitude", updated);
    soundFX.playStepChime(3);
    addToast("success", "Daily Gratitude anchored!");

    try {
      await addDoc(collection(db, "users", user.uid, "manifest_gratitude"), {
        date: todayStr,
        type: "gratitude",
        items,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Handled locally
    }
  };

  const handleSaveEvidence = async (note: string, category: string) => {
    if (!user) return;
    const newItem: GratitudeEntry = {
      id: "evid_" + Date.now(),
      date: todayStr,
      type: "evidence",
      evidenceNote: note,
      evidenceCategory: category,
      createdAt: new Date().toISOString(),
    };
    const updated = [newItem, ...gratitudeEntries];
    setGratitudeEntries(updated);
    saveLocal("gratitude", updated);
    soundFX.playStepChime(4);
    addToast("success", "Synchronicity logged!");

    try {
      await addDoc(collection(db, "users", user.uid, "manifest_gratitude"), {
        date: todayStr,
        type: "evidence",
        evidenceNote: note,
        evidenceCategory: category,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Handled locally
    }
  };

  const handleDeleteGratitudeEntry = async (id: string) => {
    if (!user) return;
    const updated = gratitudeEntries.filter((g) => g.id !== id);
    setGratitudeEntries(updated);
    saveLocal("gratitude", updated);
    addToast("info", "Entry removed");
    try {
      if (!id.startsWith("grat_") && !id.startsWith("evid_")) {
        await deleteDoc(doc(db, "users", user.uid, "manifest_gratitude", id));
      }
    } catch {
      // Handled locally
    }
  };

  const handleUpdate369Log = async (slot: "morning" | "afternoon" | "evening", max: number) => {
    if (!user) return;
    const todayLogs = threeSixNine.logs[todayStr] || {
      morning: 0,
      afternoon: 0,
      evening: 0,
      completed: false,
    };
    const currentVal = todayLogs[slot] || 0;
    const nextVal = currentVal >= max ? 0 : currentVal + 1;
    const updatedSlotLog = { ...todayLogs, [slot]: nextVal };
    const isDone =
      updatedSlotLog.morning >= 3 && updatedSlotLog.afternoon >= 6 && updatedSlotLog.evening >= 9;
    updatedSlotLog.completed = isDone;

    const newLogs = { ...threeSixNine.logs, [todayStr]: updatedSlotLog };
    const updated369: ThreeSixNineData = { ...threeSixNine, logs: newLogs };
    setThreeSixNine(updated369);
    saveLocal("369", updated369);
    soundFX.playClick();

    if (isDone && !todayLogs.completed) {
      soundFX.playHyperspaceWarp();
      addToast("success", "3-6-9 Ritual completed for today!");
    }

    try {
      await setDoc(
        doc(db, "users", user.uid, "manifest_meta", "369"),
        {
          intention: threeSixNine.intention,
          startDate: threeSixNine.startDate,
          currentDay: threeSixNine.currentDay,
          logs: newLogs,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch {
      // Handled locally
    }
  };

  const handleSave369Intention = async (intention: string) => {
    if (!user) return;
    const updated369: ThreeSixNineData = { ...threeSixNine, intention };
    setThreeSixNine(updated369);
    saveLocal("369", updated369);
    soundFX.playStepChime(2);
    addToast("success", "Chief Aim calibrated!");

    try {
      await setDoc(
        doc(db, "users", user.uid, "manifest_meta", "369"),
        { intention, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch {
      // Handled locally
    }
  };

  const copyRuleSnippet = () => {
    const code = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /{allPaths=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}`;
    navigator.clipboard.writeText(code);
    addToast("success", "Firestore rule copied to clipboard!");
  };

  if (authLoading || !user || loading) {
    return (
      <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-[#1E449E] dark:border-[#6B94FF] border-t-transparent animate-spin" />
      </div>
    );
  }

  const today369 = threeSixNine.logs[todayStr] || {
    morning: 0,
    afternoon: 0,
    evening: 0,
    completed: false,
  };
  const totalToday369Reps =
    (today369.morning || 0) + (today369.afternoon || 0) + (today369.evening || 0);

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] lg:pl-64">
      <TopNav />

      <main className="pt-20 lg:pt-8 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
        {permissionError && (
          <div className="rounded-xl border-2 border-[#B45309]/45 dark:border-[#F5B942]/45 bg-[#FEF3C7] dark:bg-[#F5B942]/12 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#B45309]/15 dark:bg-[#F5B942]/20 text-[#B45309] dark:text-[#F5B942] border border-[#B45309]/30 flex items-center justify-center flex-shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-xs sm:text-sm font-bold text-[#111524] dark:text-[#F3F6FA]">
                    Firebase Security Rules Update Required for Cloud Sync
                  </h4>
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white dark:bg-[#161B2A] border border-[#B45309]/30 text-[#B45309] dark:text-[#F5B942]">
                    Local Storage Active
                  </span>
                </div>
                <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                  Entries are safely saved on this device. Paste the updated wildcard rule in Firebase Console to sync across devices.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowRuleModal(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/25 dark:border-[#F3F6FA]/25 text-[#B45309] dark:text-[#F5B942] font-bold text-xs shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] self-end sm:self-center cursor-pointer"
            >
              <span>View 1-Click Fix</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <ManifestHero
          activeTab={activeTab}
          onSelectTab={(t) => {
            setActiveTab(t);
            soundFX.playClick();
          }}
          isMuted={isMuted}
          onToggleAudio={toggleAudio}
          onOpenWizard={() => {
            soundFX.playClick();
            setShowWizardModal(true);
          }}
          onOpenGuide={() => {
            soundFX.playClick();
            setShowGuideModal(true);
          }}
          stats={stats}
          counts={{
            affirmations: affirmations.length,
            scripts: scripts.length,
            vision: visionCards.length,
            gratitude: gratitudeEntries.length,
            ritual369: `${totalToday369Reps}/18`,
          }}
        />

        <AnimatePresence mode="wait">
          {activeTab === "affirmations" && (
            <motion.div
              key="affirmations"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              <AffirmationsTab
                affirmations={affirmations}
                todayStr={todayStr}
                onAdd={handleAddAffirmation}
                onCharge={handleChargeAffirmation}
                onDelete={handleDeleteAffirmation}
                onOpenGuide={() => setShowGuideModal(true)}
              />
            </motion.div>
          )}

          {activeTab === "scripting" && (
            <motion.div
              key="scripting"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              <ScriptingTab
                scripts={scripts}
                onAdd={handleAddScript}
                onDelete={handleDeleteScript}
                onOpenGuide={() => setShowGuideModal(true)}
              />
            </motion.div>
          )}

          {activeTab === "vision" && (
            <motion.div
              key="vision"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              <VisionBoardTab
                visionCards={visionCards}
                onAdd={handleAddVision}
                onDelete={handleDeleteVision}
                onImmerse={setActiveImmerseCard}
                onOpenGuide={() => setShowGuideModal(true)}
              />
            </motion.div>
          )}

          {activeTab === "gratitude" && (
            <motion.div
              key="gratitude"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              <GratitudeTab
                gratitudeEntries={gratitudeEntries}
                todayStr={todayStr}
                totalProofs={stats.totalProofs}
                onSaveGratitude={handleSaveGratitude}
                onSaveEvidence={handleSaveEvidence}
                onDelete={handleDeleteGratitudeEntry}
                onOpenGuide={() => setShowGuideModal(true)}
              />
            </motion.div>
          )}

          {activeTab === "369" && (
            <motion.div
              key="369"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              <Ritual369Tab
                data={threeSixNine}
                todayStr={todayStr}
                onUpdateLog={handleUpdate369Log}
                onSaveIntention={handleSave369Intention}
                onOpenGuide={() => setShowGuideModal(true)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Full-Screen Vision Breathing Meditation Modal */}
      <AnimatePresence>
        {activeImmerseCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label="Visual Meditation"
            onClick={() => setActiveImmerseCard(null)}
            className="fixed inset-0 z-50 bg-[#0E121E]/95 flex flex-col items-center justify-center p-4 sm:p-8 overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setActiveImmerseCard(null)}
              aria-label="Close visual meditation"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[44px] min-h-[44px] rounded-lg bg-[#161B2A] hover:bg-[#1D2437] border border-[#F3F6FA]/25 text-[#F3F6FA] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full text-center space-y-6 my-auto"
            >
              <div className="rounded-xl overflow-hidden bg-[#161B2A] border border-[#F3F6FA]/20 shadow-[2px_2px_0px_#6B94FF] text-left">
                <div className="relative h-56 sm:h-72 w-full bg-[#121726]">
                  <div
                    role="img"
                    aria-label={activeImmerseCard.title}
                    className="w-full h-full bg-cover bg-center"
                    style={{ backgroundImage: `url(${activeImmerseCard.imageUrl})` }}
                  />
                </div>
                <div className="p-4 sm:p-5 border-t border-[#F3F6FA]/14 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl sm:text-2xl font-extrabold font-display text-[#F3F6FA]">
                    {activeImmerseCard.title}
                  </h2>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#6B94FF]/15 border border-[#6B94FF]/35 text-[#6B94FF]">
                    Vision Focus Anchor
                  </span>
                </div>
              </div>

              {/* Guided Breathing Ring (finite 3-breath cycle respecting reduced motion) */}
              <div className="flex flex-col items-center gap-3">
                <motion.div
                  animate={
                    shouldReduceMotion
                      ? { scale: 1 }
                      : { scale: [1, 1.2, 1, 1.2, 1, 1.2, 1] }
                  }
                  transition={{ duration: 18, ease: "easeInOut" }}
                  className="w-11 h-11 rounded-full border-2 border-[#F5B942] bg-[#F5B942]/15 flex items-center justify-center"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F5B942]" />
                </motion.div>
                <p className="text-lg sm:text-xl font-serif italic text-[#F3F6FA] max-w-xl mx-auto">
                  &ldquo;{activeImmerseCard.description || activeImmerseCard.title}&rdquo;
                </p>
                <p className="text-xs text-[#98A4BE]">
                  Breathe slowly with the amber ring. Feel this reality in your body right now.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.playStepChime(3);
                  setActiveImmerseCard(null);
                  addToast("success", "Sensory anchor integrated!");
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#F26457] hover:bg-[#FF786B] text-[#0E121E] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#06080F] riso-stamp-btn min-h-[44px] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Visual Meditation</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1-Click Firebase Rules Fix Modal */}
      <AnimatePresence>
        {showRuleModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label="Firebase Rules Setup"
            onClick={() => setShowRuleModal(false)}
            className="fixed inset-0 z-50 bg-[#111524]/65 dark:bg-[#06080F]/80 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 rounded-xl p-6 max-w-lg w-full shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-[#B45309] dark:text-[#F5B942]" />
                  <h3 className="text-base font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                    Firebase Rules Setup (2 min)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRuleModal(false)}
                  aria-label="Close rules setup modal"
                  className="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] leading-relaxed">
                Adding the recursive wildcard{" "}
                <code className="font-mono text-[#C53024] dark:text-[#F26457] font-bold">
                  match /{`{allPaths=**}`}
                </code>{" "}
                allows all subcollections for each authenticated user.
              </p>

              <div className="relative rounded-xl bg-[#0E121E] p-4 font-mono text-[11px] text-[#F3F6FA] overflow-x-auto border border-[#111524]/25 dark:border-[#F3F6FA]/18">
                <pre>{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /{allPaths=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}`}</pre>
                <button
                  type="button"
                  onClick={copyRuleSnippet}
                  className="mt-3 sm:mt-0 sm:absolute sm:top-3 sm:right-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#161B2A] hover:bg-[#1D2437] border border-[#F3F6FA]/20 text-[#F3F6FA] text-xs font-bold min-h-[44px] transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowRuleModal(false)}
                className="w-full py-2.5 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] cursor-pointer"
              >
                Got It, Continue
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <BeginnerManifestWizard
        isOpen={showWizardModal}
        onClose={() => setShowWizardModal(false)}
        onComplete={handleWizardComplete}
      />

      <ManifestationGuideModal
        isOpen={showGuideModal}
        onClose={() => setShowGuideModal(false)}
        onOpenWizard={() => setShowWizardModal(true)}
      />
    </div>
  );
}
