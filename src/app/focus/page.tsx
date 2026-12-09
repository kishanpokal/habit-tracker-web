"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { clearFirestorePermissionError, reportFirestoreError } from "@/lib/firestoreError";
import TopNav from "@/components/TopNav";
import { useAuth } from "@/context/AuthContext";
import { useHabits, Habit } from "@/hooks/useHabits";
import { useToast } from "@/components/Toast";
import { soundFX } from "@/lib/soundEffects";
import { triggerConfetti } from "@/lib/confetti";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Brain,
  Coffee,
  Zap,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Radio,
  AudioLines,
  CloudRain,
  Trees,
  Check,
  CheckCircle2,
  Link2,
  Unlink,
  ArrowUpRight,
  Clock,
  Repeat,
  Flame,
  Minus,
  Plus,
} from "lucide-react";

type TimerMode = "focus" | "shortBreak" | "longBreak";
type SoundscapeId = "off" | "brown" | "pink" | "rain" | "forest";

interface TodayHabitLog {
  completed?: boolean;
  value?: number;
  note?: string;
  isFrozen?: boolean;
}

interface FocusSessionItem {
  id: string;
  clientKey?: string;
  date: string;
  minutes: number;
  habitId?: string | null;
  habitName?: string | null;
  autoLogged?: boolean;
  createdAtMs: number;
}

const getTodayLocal = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const MODES: Record<
  TimerMode,
  {
    label: string;
    shortLabel: string;
    defaultMinutes: number;
    arcClass: string;
    badgeClass: string;
    activeTabClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  focus: {
    label: "Deep Focus",
    shortLabel: "Focus",
    defaultMinutes: 25,
    arcClass: "stroke-[#C53024] dark:stroke-[#F26457]",
    badgeClass:
      "bg-[#FDECEB] text-[#C53024] border-[#C53024]/30 dark:bg-[#F26457]/15 dark:text-[#F26457] dark:border-[#F26457]/35",
    activeTabClass:
      "bg-[#C53024] text-white border-[#111524] shadow-[2px_2px_0px_#111524] dark:bg-[#F26457] dark:text-[#0E121E] dark:border-[#06080F] dark:shadow-[2px_2px_0px_#06080F]",
    icon: Brain,
  },
  shortBreak: {
    label: "Short Break",
    shortLabel: "Short",
    defaultMinutes: 5,
    arcClass: "stroke-[#1E449E] dark:stroke-[#6B94FF]",
    badgeClass:
      "bg-[#E9EFFC] text-[#1E449E] border-[#1E449E]/30 dark:bg-[#6B94FF]/15 dark:text-[#6B94FF] dark:border-[#6B94FF]/35",
    activeTabClass:
      "bg-[#1E449E] text-white border-[#111524] shadow-[2px_2px_0px_#111524] dark:bg-[#6B94FF] dark:text-[#0E121E] dark:border-[#06080F] dark:shadow-[2px_2px_0px_#06080F]",
    icon: Coffee,
  },
  longBreak: {
    label: "Long Break",
    shortLabel: "Long",
    defaultMinutes: 15,
    arcClass: "stroke-[#B45309] dark:stroke-[#F5B942]",
    badgeClass:
      "bg-[#FEF3C7] text-[#B45309] border-[#B45309]/30 dark:bg-[#F5B942]/15 dark:text-[#F5B942] dark:border-[#F5B942]/35",
    activeTabClass:
      "bg-[#B45309] text-white border-[#111524] shadow-[2px_2px_0px_#111524] dark:bg-[#F5B942] dark:text-[#0E121E] dark:border-[#06080F] dark:shadow-[2px_2px_0px_#06080F]",
    icon: Zap,
  },
};

const FOCUS_PRESETS = [15, 25, 45, 60];

const SOUNDSCAPES: {
  id: SoundscapeId;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "off", label: "Silence", hint: "No ambient audio", icon: VolumeX },
  { id: "brown", label: "Brown Noise", hint: "Deep warm low tone", icon: Radio },
  { id: "pink", label: "Pink Noise", hint: "Balanced studio wash", icon: AudioLines },
  { id: "rain", label: "Studio Rain", hint: "Steady rain cadence", icon: CloudRain },
  { id: "forest", label: "Forest Wind", hint: "Soft canopy breeze", icon: Trees },
];

const DIAL_TICKS = Array.from({ length: 60 }, (_, idx) => {
  const angle = (idx / 60) * Math.PI * 2 - Math.PI / 2;
  const isMajor = idx % 5 === 0;
  const outerR = 146;
  const innerR = isMajor ? 136 : 141;
  return {
    idx,
    isMajor,
    x1: (160 + outerR * Math.cos(angle)).toFixed(2),
    y1: (160 + outerR * Math.sin(angle)).toFixed(2),
    x2: (160 + innerR * Math.cos(angle)).toFixed(2),
    y2: (160 + innerR * Math.sin(angle)).toFixed(2),
  };
});

/**
 * Pure Web Audio API procedural soundscape synthesizer for Focus Studio.
 * Zero external audio assets; builds seamless crossfaded noise loops.
 */
class FocusAmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeSources: { stop: () => void }[] = [];
  private currentType: SoundscapeId = "off";

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createSeamlessNoiseBuffer(ctx: AudioContext, kind: "brown" | "pink" | "white"): AudioBuffer {
    const durationSec = 4;
    const length = ctx.sampleRate * durationSec;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (kind === "brown") {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = Math.max(-0.9, Math.min(0.9, lastOut * 3.4));
      }
    } else if (kind === "pink") {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        data[i] = Math.max(-0.9, Math.min(0.9, pink * 0.11));
      }
    } else {
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.35;
      }
    }

    // Apply 25ms crossfade at the loop seam for click-free continuous playback
    const fadeSamples = Math.min(Math.floor(ctx.sampleRate * 0.025), Math.floor(length / 8));
    for (let i = 0; i < fadeSamples; i++) {
      const ratio = i / fadeSamples;
      const head = data[i];
      const tail = data[length - fadeSamples + i];
      data[i] = head * ratio + tail * (1 - ratio);
    }

    return buffer;
  }

  public start(type: SoundscapeId, volume: number) {
    if (type === "off") {
      this.stop();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.teardownActiveGraph();
    this.currentType = type;

    try {
      const now = ctx.currentTime;
      const master = ctx.createGain();
      const targetGain = Math.max(0.0001, Math.min(0.5, volume * 0.42));
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(targetGain, now + 0.25);
      master.connect(ctx.destination);
      this.masterGain = master;
      this.activeNodes.push(master);

      if (type === "brown") {
        const src = ctx.createBufferSource();
        src.buffer = this.createSeamlessNoiseBuffer(ctx, "brown");
        src.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(420, now);
        lp.Q.setValueAtTime(0.7, now);

        src.connect(lp);
        lp.connect(master);
        src.start(now);
        this.activeSources.push(src);
        this.activeNodes.push(src, lp);
      } else if (type === "pink") {
        const src = ctx.createBufferSource();
        src.buffer = this.createSeamlessNoiseBuffer(ctx, "pink");
        src.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(2400, now);
        lp.Q.setValueAtTime(0.6, now);

        src.connect(lp);
        lp.connect(master);
        src.start(now);
        this.activeSources.push(src);
        this.activeNodes.push(src, lp);
      } else if (type === "rain") {
        const src = ctx.createBufferSource();
        src.buffer = this.createSeamlessNoiseBuffer(ctx, "pink");
        src.loop = true;

        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(260, now);

        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1150, now);
        bp.Q.setValueAtTime(0.55, now);

        const lfo = ctx.createOscillator();
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(0.13, now);
        const lfoDepth = ctx.createGain();
        lfoDepth.gain.setValueAtTime(240, now);

        lfo.connect(lfoDepth);
        lfoDepth.connect(bp.frequency);

        src.connect(hp);
        hp.connect(bp);
        bp.connect(master);

        src.start(now);
        lfo.start(now);
        this.activeSources.push(src, lfo);
        this.activeNodes.push(src, hp, bp, lfo, lfoDepth);
      } else if (type === "forest") {
        const breezeSrc = ctx.createBufferSource();
        breezeSrc.buffer = this.createSeamlessNoiseBuffer(ctx, "brown");
        breezeSrc.loop = true;

        const leafSrc = ctx.createBufferSource();
        leafSrc.buffer = this.createSeamlessNoiseBuffer(ctx, "pink");
        leafSrc.loop = true;

        const lowWind = ctx.createBiquadFilter();
        lowWind.type = "bandpass";
        lowWind.frequency.setValueAtTime(340, now);
        lowWind.Q.setValueAtTime(0.9, now);

        const highLeaves = ctx.createBiquadFilter();
        highLeaves.type = "bandpass";
        highLeaves.frequency.setValueAtTime(920, now);
        highLeaves.Q.setValueAtTime(1.1, now);

        const leafGain = ctx.createGain();
        leafGain.gain.setValueAtTime(0.32, now);

        const windLfo = ctx.createOscillator();
        windLfo.type = "sine";
        windLfo.frequency.setValueAtTime(0.08, now);
        const windLfoGain = ctx.createGain();
        windLfoGain.gain.setValueAtTime(110, now);

        const leafLfo = ctx.createOscillator();
        leafLfo.type = "sine";
        leafLfo.frequency.setValueAtTime(0.16, now);
        const leafLfoGain = ctx.createGain();
        leafLfoGain.gain.setValueAtTime(0.15, now);

        windLfo.connect(windLfoGain);
        windLfoGain.connect(lowWind.frequency);

        leafLfo.connect(leafLfoGain);
        leafLfoGain.connect(leafGain.gain);

        breezeSrc.connect(lowWind);
        lowWind.connect(master);

        leafSrc.connect(highLeaves);
        highLeaves.connect(leafGain);
        leafGain.connect(master);

        breezeSrc.start(now);
        leafSrc.start(now);
        windLfo.start(now);
        leafLfo.start(now);

        this.activeSources.push(breezeSrc, leafSrc, windLfo, leafLfo);
        this.activeNodes.push(
          breezeSrc,
          leafSrc,
          lowWind,
          highLeaves,
          leafGain,
          windLfo,
          windLfoGain,
          leafLfo,
          leafLfoGain
        );
      }
    } catch {
      // Ignore browser audio errors cleanly
    }
  }

  public setVolume(volume: number) {
    if (!this.ctx || !this.masterGain || this.currentType === "off") return;
    try {
      const now = this.ctx.currentTime;
      const targetGain = Math.max(0.0001, Math.min(0.5, volume * 0.42));
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(targetGain, now, 0.05);
    } catch {
      // Ignore
    }
  }

  private teardownActiveGraph() {
    this.activeSources.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already stopped
      }
    });
    this.activeNodes.forEach((node) => {
      try {
        node.disconnect();
      } catch {
        // Ignore
      }
    });
    this.activeSources = [];
    this.activeNodes = [];
    this.masterGain = null;
  }

  public stop() {
    this.currentType = "off";
    if (!this.ctx || !this.masterGain) {
      this.teardownActiveGraph();
      return;
    }
    try {
      const now = this.ctx.currentTime;
      const gain = this.masterGain;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.14);
      const sourcesToStop = [...this.activeSources];
      const nodesToClean = [...this.activeNodes];
      this.activeSources = [];
      this.activeNodes = [];
      this.masterGain = null;
      setTimeout(() => {
        sourcesToStop.forEach((src) => {
          try {
            src.stop();
          } catch {
            // Ignore
          }
        });
        nodesToClean.forEach((node) => {
          try {
            node.disconnect();
          } catch {
            // Ignore
          }
        });
      }, 170);
    } catch {
      this.teardownActiveGraph();
    }
  }

  public destroy() {
    this.teardownActiveGraph();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

const readSavedDurations = (): Record<TimerMode, number> => {
  const defaults: Record<TimerMode, number> = {
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
  };
  if (typeof window === "undefined") return defaults;
  try {
    const saved = localStorage.getItem("ritualis_focus_durations");
    if (!saved) return defaults;
    const parsed = JSON.parse(saved) as Partial<Record<TimerMode, number>>;
    return {
      focus: Math.max(1, Math.min(120, Number(parsed.focus) || 25)),
      shortBreak: Math.max(1, Math.min(120, Number(parsed.shortBreak) || 5)),
      longBreak: Math.max(1, Math.min(120, Number(parsed.longBreak) || 15)),
    };
  } catch {
    return defaults;
  }
};

const readInitialHabitId = (): string => {
  if (typeof window === "undefined") return "";
  try {
    const param = new URLSearchParams(window.location.search).get("habit");
    if (param) return param;
    return localStorage.getItem("ritualis_focus_habit") || "";
  } catch {
    return "";
  }
};

const readInitialVolume = (): number => {
  if (typeof window === "undefined") return 0.4;
  try {
    const saved = localStorage.getItem("ritualis_focus_volume");
    if (!saved) return 0.4;
    const v = parseFloat(saved);
    return Number.isNaN(v) ? 0.4 : Math.max(0.05, Math.min(1, v));
  } catch {
    return 0.4;
  }
};

const readInitialAutoLog = (): boolean => {
  if (typeof window === "undefined") return true;
  try {
    const saved = localStorage.getItem("ritualis_focus_autolog");
    return saved === null ? true : saved === "true";
  } catch {
    return true;
  }
};

export default function FocusTimerPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { habits, loading: habitsLoading } = useHabits();
  const { addToast } = useToast();

  const [today, setToday] = useState<string>(() => getTodayLocal());
  const [mode, setMode] = useState<TimerMode>("focus");
  const [customMinutes, setCustomMinutes] = useState<Record<TimerMode, number>>(() =>
    readSavedDurations()
  );
  const [draftDurations, setDraftDurations] = useState<Record<TimerMode, string>>(() => {
    const initial = readSavedDurations();
    return {
      focus: String(initial.focus),
      shortBreak: String(initial.shortBreak),
      longBreak: String(initial.longBreak),
    };
  });
  const [timeLeft, setTimeLeft] = useState<number>(() => readSavedDurations().focus * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [selectedHabitId, setSelectedHabitId] = useState<string>(() => readInitialHabitId());
  const [autoLogHabit, setAutoLogHabit] = useState<boolean>(() => readInitialAutoLog());
  const [todayLogs, setTodayLogs] = useState<Record<string, TodayHabitLog>>({});
  const [sessionHistory, setSessionHistory] = useState<FocusSessionItem[]>([]);

  const [soundscape, setSoundscape] = useState<SoundscapeId>("off");
  const [ambientVolume, setAmbientVolume] = useState<number>(() => readInitialVolume());
  const [chimeMuted, setChimeMuted] = useState<boolean>(() => soundFX.getMuted());

  const targetEndMsRef = useRef<number | null>(null);
  const timeLeftRef = useRef<number>(timeLeft);
  const completedRef = useRef<boolean>(false);
  const ambientRef = useRef<FocusAmbientEngine | null>(null);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  // Auth redirect guard
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  // Keep local date fresh across midnight
  useEffect(() => {
    const syncDate = () => {
      const current = getTodayLocal();
      setToday((prev) => (prev === current ? prev : current));
    };
    const id = setInterval(syncDate, 60000);
    window.addEventListener("focus", syncDate);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", syncDate);
    };
  }, []);

  // Persist custom durations & preferences
  useEffect(() => {
    try {
      localStorage.setItem("ritualis_focus_durations", JSON.stringify(customMinutes));
    } catch {
      // Ignore
    }
  }, [customMinutes]);

  useEffect(() => {
    try {
      localStorage.setItem("ritualis_focus_habit", selectedHabitId);
    } catch {
      // Ignore
    }
  }, [selectedHabitId]);

  useEffect(() => {
    try {
      localStorage.setItem("ritualis_focus_autolog", String(autoLogHabit));
    } catch {
      // Ignore
    }
  }, [autoLogHabit]);

  useEffect(() => {
    try {
      localStorage.setItem("ritualis_focus_volume", String(ambientVolume));
    } catch {
      // Ignore
    }
  }, [ambientVolume]);

  // Ambient audio lifecycle
  useEffect(() => {
    ambientRef.current = new FocusAmbientEngine();
    return () => {
      ambientRef.current?.destroy();
      ambientRef.current = null;
    };
  }, []);

  useEffect(() => {
    ambientRef.current?.setVolume(ambientVolume);
  }, [ambientVolume]);

  // Subscribe to today's habitLogs for live check-in state
  useEffect(() => {
    if (!user) return;
    const qLogs = query(
      collection(db, "users", user.uid, "habitLogs"),
      where("date", "==", today)
    );
    const unsub = onSnapshot(
      qLogs,
      (snap) => {
        clearFirestorePermissionError();
        const map: Record<string, TodayHabitLog> = {};
        snap.docs.forEach((d) => {
          const data = d.data();
          if (data.habitId) {
            map[data.habitId] = {
              completed: !!data.completed,
              value: data.value,
              note: data.note,
              isFrozen: !!data.isFrozen,
            };
          }
        });
        setTodayLogs(map);
      },
      (err) => {
        reportFirestoreError("focus habitLogs listener", err);
      }
    );
    return () => unsub();
  }, [user, today]);

  // Subscribe to today's focusSessions for persistent studio session ledger
  useEffect(() => {
    if (!user) return;
    const qSessions = query(
      collection(db, "users", user.uid, "focusSessions"),
      where("date", "==", today)
    );
    const unsub = onSnapshot(
      qSessions,
      (snap) => {
        clearFirestorePermissionError();
        const docsList: FocusSessionItem[] = snap.docs.map((d) => {
          const data = d.data();
          const tsMs =
            typeof data.createdAt?.toMillis === "function"
              ? data.createdAt.toMillis()
              : typeof data.clientCreatedAtMs === "number"
              ? data.clientCreatedAtMs
              : Date.now();
          return {
            id: d.id,
            clientKey: data.clientKey,
            date: data.date || today,
            minutes: Number(data.minutes) || 25,
            habitId: data.habitId || null,
            habitName: data.habitName || null,
            autoLogged: !!data.autoLogged,
            createdAtMs: tsMs,
          };
        });

        setSessionHistory((prev) => {
          const remoteKeys = new Set(docsList.map((item) => item.clientKey).filter(Boolean));
          const pendingLocal = prev.filter(
            (item) => item.clientKey && !remoteKeys.has(item.clientKey) && item.date === today
          );
          return [...docsList, ...pendingLocal].sort((a, b) => b.createdAtMs - a.createdAtMs);
        });
      },
      (err) => {
        reportFirestoreError("focus focusSessions listener", err);
      }
    );
    return () => unsub();
  }, [user, today]);

  const selectedHabit = useMemo(
    () => habits.find((h) => h.id === selectedHabitId) || null,
    [habits, selectedHabitId]
  );

  const sessions = sessionHistory.length;
  const totalFocusTime = useMemo(
    () => sessionHistory.reduce((sum, item) => sum + item.minutes, 0),
    [sessionHistory]
  );
  const fullCycles = Math.floor(sessions / 4);
  const currentCycleBlocks = sessions % 4;

  const switchMode = useCallback(
    (newMode: TimerMode) => {
      targetEndMsRef.current = null;
      completedRef.current = false;
      setIsRunning(false);
      setMode(newMode);
      setTimeLeft(customMinutes[newMode] * 60);
    },
    [customMinutes]
  );

  // Latest state ref so the active countdown interval never goes stale or restarts on state changes
  const latestRef = useRef({
    user,
    mode,
    customMinutes,
    sessions,
    selectedHabit,
    autoLogHabit,
    todayLogs,
    chimeMuted,
  });

  useEffect(() => {
    latestRef.current = {
      user,
      mode,
      customMinutes,
      sessions,
      selectedHabit,
      autoLogHabit,
      todayLogs,
      chimeMuted,
    };
  }, [user, mode, customMinutes, sessions, selectedHabit, autoLogHabit, todayLogs, chimeMuted]);

  const handlePhaseComplete = useCallback(async () => {
    const {
      user: activeUser,
      mode: finishedMode,
      customMinutes: durations,
      sessions: prevSessions,
      selectedHabit: linkedHabit,
      autoLogHabit: shouldAutoLog,
      todayLogs: logsMap,
      chimeMuted: muted,
    } = latestRef.current;

    const currentDate = getTodayLocal();
    setToday(currentDate);

    if (finishedMode === "focus") {
      const completedMinutes = durations.focus;
      const nextSessionsCount = prevSessions + 1;

      if (!muted) {
        if (nextSessionsCount % 4 === 0) {
          soundFX.playVictoryFanfare();
        } else {
          soundFX.playHabitComplete();
        }
      }

      let loggedToHabit = false;

      if (activeUser && linkedHabit && shouldAutoLog) {
        try {
          const logKey = `${linkedHabit.id}_${currentDate}`;
          const prevLog = logsMap[linkedHabit.id] || {};
          const isNumeric = linkedHabit.habitType === "numeric";

          if (isNumeric) {
            const target = linkedHabit.targetValue || 1;
            const currentVal =
              prevLog.value !== undefined
                ? prevLog.value
                : prevLog.completed
                ? target
                : 0;
            const unitStr = (linkedHabit.unit || "").trim();
            const isMinuteUnit = /^(min|mins|minute|minutes)$/i.test(unitStr);
            const delta = isMinuteUnit ? completedMinutes : 1;
            const newValue = currentVal + delta;
            const isNowCompleted = newValue >= target;

            await setDoc(
              doc(db, "users", activeUser.uid, "habitLogs", logKey),
              {
                habitId: linkedHabit.id,
                date: currentDate,
                value: newValue,
                completed: isNowCompleted,
                isFrozen: false,
                note: prevLog.note || "",
                createdAt: serverTimestamp(),
              },
              { merge: true }
            );

            loggedToHabit = true;
            addToast(
              "success",
              `Focus block complete. Logged +${delta} ${unitStr || "block"} for "${linkedHabit.name}".`
            );
            if (isNowCompleted && !prevLog.completed) {
              triggerConfetti({ playSound: !muted });
            }
          } else {
            await setDoc(
              doc(db, "users", activeUser.uid, "habitLogs", logKey),
              {
                habitId: linkedHabit.id,
                date: currentDate,
                completed: true,
                isFrozen: false,
                value: linkedHabit.targetValue || 1,
                note: prevLog.note || "",
                createdAt: serverTimestamp(),
              },
              { merge: true }
            );

            loggedToHabit = true;
            addToast(
              "success",
              `Focus block complete. Stamped "${linkedHabit.name}" for today.`
            );
            if (!prevLog.completed) {
              triggerConfetti({ playSound: !muted });
            }
          }
        } catch (err) {
          reportFirestoreError("focus auto-log habit check-in", err);
          addToast("error", "Focus block finished, but habit check-in could not be saved.");
        }
      } else {
        addToast(
          "success",
          `Deep Focus block (${completedMinutes}m) complete. Ready for a break.`
        );
      }

      // Record session in today's ledger
      const clientKey = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const nowMs = Date.now();
      const optimisticEntry: FocusSessionItem = {
        id: clientKey,
        clientKey,
        date: currentDate,
        minutes: completedMinutes,
        habitId: linkedHabit?.id || null,
        habitName: linkedHabit?.name || null,
        autoLogged: loggedToHabit,
        createdAtMs: nowMs,
      };
      setSessionHistory((prev) => [optimisticEntry, ...prev]);

      if (activeUser) {
        try {
          await addDoc(collection(db, "users", activeUser.uid, "focusSessions"), {
            clientKey,
            date: currentDate,
            minutes: completedMinutes,
            mode: "focus",
            habitId: linkedHabit?.id || null,
            habitName: linkedHabit?.name || null,
            autoLogged: loggedToHabit,
            clientCreatedAtMs: nowMs,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          reportFirestoreError("focus persist session", err);
        }
      }

      if (nextSessionsCount % 4 === 0) {
        switchMode("longBreak");
      } else {
        switchMode("shortBreak");
      }
    } else {
      if (!muted) {
        soundFX.playStepChime(2);
      }
      addToast("info", "Break complete. Dial reset to Deep Focus.");
      switchMode("focus");
    }
  }, [addToast, switchMode]);

  // Timestamp-accurate countdown interval (resilient to tab throttling)
  useEffect(() => {
    if (!isRunning) return;

    if (!targetEndMsRef.current) {
      targetEndMsRef.current = Date.now() + timeLeftRef.current * 1000;
    }

    const tick = () => {
      const targetMs = targetEndMsRef.current ?? Date.now();
      const remaining = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
      setTimeLeft(remaining);

      if (remaining <= 0 && !completedRef.current) {
        completedRef.current = true;
        targetEndMsRef.current = null;
        setIsRunning(false);
        void handlePhaseComplete();
      }
    };

    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [isRunning, handlePhaseComplete]);

  // Reflect countdown in browser tab title while running
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (isRunning) {
      const m = String(Math.floor(timeLeft / 60)).padStart(2, "0");
      const s = String(timeLeft % 60).padStart(2, "0");
      document.title = `${m}:${s} · ${MODES[mode].label} | Ritualis`;
    } else {
      document.title = "Focus Studio | Ritualis";
    }
    return () => {
      document.title = "Focus Studio | Ritualis";
    };
  }, [isRunning, timeLeft, mode]);

  const toggleTimer = useCallback(() => {
    soundFX.playClick();
    if (isRunning) {
      const remaining = targetEndMsRef.current
        ? Math.max(1, Math.ceil((targetEndMsRef.current - Date.now()) / 1000))
        : timeLeft;
      targetEndMsRef.current = null;
      setTimeLeft(remaining);
      setIsRunning(false);
    } else {
      const baseSeconds = timeLeft > 0 ? timeLeft : customMinutes[mode] * 60;
      completedRef.current = false;
      targetEndMsRef.current = Date.now() + baseSeconds * 1000;
      setTimeLeft(baseSeconds);
      setIsRunning(true);
    }
  }, [isRunning, timeLeft, customMinutes, mode]);

  const resetTimer = useCallback(() => {
    soundFX.playClick();
    targetEndMsRef.current = null;
    completedRef.current = false;
    setIsRunning(false);
    setTimeLeft(customMinutes[mode] * 60);
  }, [customMinutes, mode]);

  const skipPhase = useCallback(() => {
    soundFX.playClick();
    if (mode === "focus") {
      switchMode("shortBreak");
    } else {
      switchMode("focus");
    }
  }, [mode, switchMode]);

  // Spacebar shortcut to Start/Pause when focus is not inside interactive inputs/buttons
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        tag === "BUTTON" ||
        tag === "A"
      ) {
        return;
      }
      e.preventDefault();
      toggleTimer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleTimer]);

  const handleSelectSoundscape = (id: SoundscapeId) => {
    soundFX.playClick();
    const next = soundscape === id && id !== "off" ? "off" : id;
    setSoundscape(next);
    if (next === "off") {
      ambientRef.current?.stop();
    } else {
      ambientRef.current?.start(next, ambientVolume);
    }
  };

  const handleToggleChime = () => {
    const nextMuted = soundFX.toggleMute();
    setChimeMuted(nextMuted);
    if (!nextMuted) {
      soundFX.playClick();
    }
  };

  const updateDuration = (targetMode: TimerMode, rawMinutes: number) => {
    const val = Math.max(1, Math.min(120, Math.round(rawMinutes) || 1));
    setCustomMinutes((prev) => ({ ...prev, [targetMode]: val }));
    setDraftDurations((prev) => ({ ...prev, [targetMode]: String(val) }));
    if (mode === targetMode && !isRunning) {
      setTimeLeft(val * 60);
    }
  };

  const getHabitStatusLabel = (h: Habit): string => {
    const log = todayLogs[h.id];
    if (h.habitType === "numeric") {
      const target = h.targetValue || 1;
      const val = log?.value !== undefined ? log.value : log?.completed ? target : 0;
      const unitLabel = h.unit ? ` ${h.unit}` : "";
      return `${val}/${target}${unitLabel}`;
    }
    return log?.completed ? "Stamped today" : "Pending today";
  };

  if (authLoading || (!user && typeof window !== "undefined")) {
    return (
      <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-[#1E449E] border-t-transparent animate-spin" />
      </div>
    );
  }

  const totalTime = customMinutes[mode] * 60;
  const progress = totalTime > 0 ? Math.max(0, Math.min(1, (totalTime - timeLeft) / totalTime)) : 0;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const radius = 122;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progress * circumference;

  const activeModeCfg = MODES[mode];
  const ActiveModeIcon = activeModeCfg.icon;
  const formattedToday = new Date(today + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] lg:pl-64">
      <TopNav />

      <main className="pt-20 lg:pt-8 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
        {/* Studio Header Plate */}
        <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                Focus Studio
              </h1>
              <span className="font-mono font-numeric text-xs font-bold px-2.5 py-1 rounded bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#1E449E] dark:text-[#6B94FF]">
                {formattedToday}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
              Pair a calibrated Pomodoro interval with any active habit to log check-ins automatically on completion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleChime}
              aria-pressed={!chimeMuted}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-bold min-h-[44px] riso-stamp-btn ${
                !chimeMuted
                  ? "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border-[#1E449E]/40 text-[#1E449E] dark:text-[#6B94FF]"
                  : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE]"
              }`}
            >
              {chimeMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{chimeMuted ? "Chimes Off" : "Chimes On"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setShowSettings((prev) => !prev);
              }}
              aria-expanded={showSettings}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-bold min-h-[44px] riso-stamp-btn ${
                showSettings
                  ? "bg-[#111524] text-white border-[#111524] dark:bg-[#F3F6FA] dark:text-[#0E121E]"
                  : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E]"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Intervals</span>
            </button>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] min-h-[44px]"
            >
              <span>Today Board</span>
              <ArrowUpRight className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
            </Link>
          </div>
        </section>

        {/* Primary Two-Column Studio Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Focal Registration Dial & Session Telemetry */}
          <div className="lg:col-span-7 space-y-5 min-w-0">
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/25 dark:border-[#F3F6FA]/20 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-4 sm:p-7 space-y-6">
              {/* Timer Mode Switcher */}
              <div
                role="tablist"
                aria-label="Timer interval modes"
                className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15"
              >
                {(Object.entries(MODES) as [TimerMode, typeof MODES.focus][]).map(([key, cfg]) => {
                  const Icon = cfg.icon;
                  const active = mode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        soundFX.playClick();
                        switchMode(key);
                      }}
                      className={`flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2 rounded-lg border text-xs sm:text-sm font-bold min-h-[44px] riso-stamp-btn ${
                        active
                          ? cfg.activeTabClass
                          : "border-transparent text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] hover:bg-white/70 dark:hover:bg-[#161B2A]"
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="sm:hidden truncate">{cfg.shortLabel}</span>
                      <span className="hidden sm:inline truncate">{cfg.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tactile Risograph Registration Dial Plate */}
              <div className="relative rounded-xl bg-[#F7FAFD] dark:bg-[#121726] border border-[#111524]/15 dark:border-[#F3F6FA]/14 py-6 px-4 flex flex-col items-center justify-center">
                {/* 4 Corner Print Registration Crosshairs */}
                <span
                  aria-hidden="true"
                  className="absolute top-3 left-3 font-mono text-xs leading-none text-[#1E449E]/55 dark:text-[#6B94FF]/55 select-none"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="absolute top-3 right-3 font-mono text-xs leading-none text-[#1E449E]/55 dark:text-[#6B94FF]/55 select-none"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 left-3 font-mono text-xs leading-none text-[#1E449E]/55 dark:text-[#6B94FF]/55 select-none"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 right-3 font-mono text-xs leading-none text-[#1E449E]/55 dark:text-[#6B94FF]/55 select-none"
                >
                  +
                </span>

                <div className="relative w-56 h-56 sm:w-72 sm:h-72 flex items-center justify-center">
                  <svg
                    className="w-full h-full"
                    viewBox="0 0 320 320"
                    role="img"
                    aria-label={`${activeModeCfg.label} progress dial: ${String(minutes).padStart(
                      2,
                      "0"
                    )} minutes ${String(seconds).padStart(2, "0")} seconds remaining`}
                  >
                    {/* Outer Cobalt Registration Frame */}
                    <circle
                      cx="160"
                      cy="160"
                      r="148"
                      fill="none"
                      strokeWidth="1.5"
                      className="stroke-[#1E449E]/40 dark:stroke-[#6B94FF]/40"
                    />

                    {/* 60-Minute Precision Tick Marks */}
                    {DIAL_TICKS.map((t) => (
                      <line
                        key={t.idx}
                        x1={t.x1}
                        y1={t.y1}
                        x2={t.x2}
                        y2={t.y2}
                        strokeWidth={t.isMajor ? 2 : 1}
                        className={
                          t.isMajor
                            ? "stroke-[#1E449E] dark:stroke-[#6B94FF]"
                            : "stroke-[#1E449E]/30 dark:stroke-[#6B94FF]/30"
                        }
                      />
                    ))}

                    {/* Dial Track */}
                    <circle
                      cx="160"
                      cy="160"
                      r={radius}
                      fill="none"
                      strokeWidth="12"
                      className="stroke-[#E3EAF2] dark:stroke-[#1D2437]"
                    />

                    {/* Inner Cobalt Dotted Register Circle */}
                    <circle
                      cx="160"
                      cy="160"
                      r="102"
                      fill="none"
                      strokeWidth="1"
                      strokeDasharray="3 5"
                      className="stroke-[#1E449E]/35 dark:stroke-[#6B94FF]/35"
                    />

                    {/* Active Progress Arc */}
                    <circle
                      cx="160"
                      cy="160"
                      r={radius}
                      fill="none"
                      strokeWidth="12"
                      strokeLinecap="round"
                      transform="rotate(-90 160 160)"
                      className={activeModeCfg.arcClass}
                      style={{
                        strokeDasharray: circumference,
                        strokeDashoffset,
                        transition: "stroke-dashoffset 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                    />

                    {/* 12 O'Clock Cobalt Registration Index */}
                    <polygon
                      points="160,26 155,17 165,17"
                      className="fill-[#1E449E] dark:fill-[#6B94FF]"
                    />
                  </svg>

                  {/* Center Readout */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border text-xs font-semibold mb-2 ${activeModeCfg.badgeClass}`}
                    >
                      <ActiveModeIcon className="w-3.5 h-3.5" />
                      <span>{activeModeCfg.label}</span>
                    </span>

                    <div className="font-mono font-numeric font-extrabold text-4xl sm:text-5xl tracking-tight text-[#111524] dark:text-[#F3F6FA] leading-none">
                      {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                    </div>

                    <div className="mt-2.5 max-w-[180px] sm:max-w-[205px]">
                      {selectedHabit ? (
                        <span className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#1E449E] dark:text-[#6B94FF] truncate max-w-full">
                          <Link2 className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{selectedHabit.name}</span>
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                          {isRunning ? "Session active" : "Ready to stamp"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4-Block Cycle Progress Stamps */}
                <div className="mt-4 flex items-center gap-2" aria-label="Pomodoro cycle progress">
                  {[0, 1, 2, 3].map((slot) => {
                    const filled = slot < currentCycleBlocks;
                    return (
                      <span
                        key={slot}
                        className={`h-2.5 w-7 rounded-sm border transition-colors ${
                          filled
                            ? "bg-[#C53024] border-[#111524] dark:bg-[#F26457] dark:border-[#06080F]"
                            : "bg-white dark:bg-[#0E121E] border-[#111524]/25 dark:border-[#F3F6FA]/20"
                        }`}
                      />
                    );
                  })}
                  <span className="font-mono font-numeric text-xs font-semibold text-[#4A5568] dark:text-[#98A4BE] ml-1">
                    {currentCycleBlocks}/4 to long break
                  </span>
                </div>
              </div>

              {/* Primary Transport Controls */}
              <div className="grid grid-cols-[auto_1fr_auto] sm:flex sm:items-center sm:justify-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={resetTimer}
                  title="Reset timer"
                  aria-label="Reset timer"
                  className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-3 sm:px-4 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/20 dark:border-[#F3F6FA]/20 text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors riso-stamp-btn"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="hidden sm:inline">Reset</span>
                </button>

                <button
                  type="button"
                  onClick={toggleTimer}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 sm:px-7 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] font-display font-bold text-sm sm:text-base border border-[#111524] dark:border-[#06080F] shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn whitespace-nowrap"
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                      <span>Pause Block</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                      <span>{timeLeft < totalTime ? "Resume" : "Start Block"}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={skipPhase}
                  title={mode === "focus" ? "Switch to break" : "Skip break to focus"}
                  aria-label={mode === "focus" ? "Switch to break" : "Skip break to focus"}
                  className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-3 sm:px-4 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/20 dark:border-[#F3F6FA]/20 text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors riso-stamp-btn"
                >
                  <SkipForward className="w-4 h-4" />
                  <span>{mode === "focus" ? "Break" : "Skip"}</span>
                </button>
              </div>

              <div className="h-px bg-[#111524]/12 dark:bg-[#F3F6FA]/12" />

              {/* Quick Focus Duration Presets */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF]" />
                  <span className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA]">
                    Quick Focus Presets
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {FOCUS_PRESETS.map((preset) => {
                    const active = customMinutes.focus === preset;
                    const disabled = isRunning;
                    return (
                      <button
                        key={preset}
                        type="button"
                        disabled={disabled}
                        aria-pressed={active}
                        onClick={() => {
                          soundFX.playClick();
                          targetEndMsRef.current = null;
                          completedRef.current = false;
                          setIsRunning(false);
                          updateDuration("focus", preset);
                          setMode("focus");
                          setTimeLeft(preset * 60);
                        }}
                        title={disabled ? "Pause timer to switch preset" : `Set Deep Focus to ${preset} minutes`}
                        className={`min-h-[44px] px-3 rounded-lg border font-mono font-numeric text-xs font-bold riso-stamp-btn disabled:opacity-45 disabled:cursor-not-allowed ${
                          active
                            ? "bg-[#1E449E] text-white border-[#111524] dark:bg-[#6B94FF] dark:text-[#0E121E]"
                            : "bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] border-[#111524]/15 dark:border-[#F3F6FA]/15 hover:border-[#1E449E]"
                        }`}
                      >
                        {preset}m
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Collapsible Custom Interval Lengths */}
              {showSettings && (
                <div className="rounded-xl bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                      Custom Interval Lengths (Minutes)
                    </h2>
                    <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                      1 to 120 min
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {(Object.entries(MODES) as [TimerMode, typeof MODES.focus][]).map(
                      ([key, cfg]) => {
                        const locked = isRunning && mode === key;
                        return (
                          <div
                            key={key}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white dark:bg-[#161B2A] border border-[#111524]/12 dark:border-[#F3F6FA]/14 rounded-lg px-3 py-2.5"
                          >
                            <span className="text-xs sm:text-sm font-semibold text-[#111524] dark:text-[#F3F6FA]">
                              {cfg.label}
                            </span>
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <button
                                type="button"
                                disabled={locked || customMinutes[key] <= 1}
                                aria-label={`Decrease ${cfg.label} duration`}
                                onClick={() => {
                                  soundFX.playCounterTick(false);
                                  updateDuration(key, customMinutes[key] - 1);
                                }}
                                className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors disabled:opacity-40"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <input
                                type="text"
                                inputMode="numeric"
                                disabled={locked}
                                aria-label={`${cfg.label} duration in minutes`}
                                value={draftDurations[key]}
                                onChange={(e) => {
                                  const raw = e.target.value.replace(/[^0-9]/g, "");
                                  setDraftDurations((prev) => ({ ...prev, [key]: raw }));
                                  const parsed = parseInt(raw, 10);
                                  if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 120) {
                                    setCustomMinutes((prev) => ({ ...prev, [key]: parsed }));
                                    if (mode === key && !isRunning) {
                                      setTimeLeft(parsed * 60);
                                    }
                                  }
                                }}
                                onBlur={() => {
                                  const parsed = parseInt(draftDurations[key], 10);
                                  const clamped = Number.isNaN(parsed)
                                    ? customMinutes[key]
                                    : Math.max(1, Math.min(120, parsed));
                                  updateDuration(key, clamped);
                                }}
                                className="w-16 min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-2 text-base sm:text-sm text-center font-mono font-numeric font-bold text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] disabled:opacity-50"
                              />
                              <button
                                type="button"
                                disabled={locked || customMinutes[key] >= 120}
                                aria-label={`Increase ${cfg.label} duration`}
                                onClick={() => {
                                  soundFX.playCounterTick(true);
                                  updateDuration(key, customMinutes[key] + 1);
                                }}
                                className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors disabled:opacity-40"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* Today's Focus Telemetry Ledger Bar (single asymmetric divided hairline bar) */}
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 grid grid-cols-12 divide-x divide-[#111524]/12 dark:divide-[#F3F6FA]/12 overflow-hidden">
              <div className="col-span-4 p-3.5 sm:p-4 min-w-0">
                <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
                  <span className="truncate">Sessions</span>
                  <Flame className="w-3.5 h-3.5 text-[#C53024] dark:text-[#F26457] flex-shrink-0" />
                </div>
                <div className="text-2xl sm:text-3xl font-display font-extrabold font-numeric text-[#C53024] dark:text-[#F26457] mt-1">
                  {sessions}
                </div>
              </div>

              <div className="col-span-5 p-3.5 sm:p-4 min-w-0 bg-[#F7FAFD]/60 dark:bg-[#121726]/60">
                <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
                  <span className="sm:hidden truncate">Minutes</span>
                  <span className="hidden sm:inline truncate">Min Focused</span>
                  <Clock className="w-3.5 h-3.5 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0" />
                </div>
                <div className="text-2xl sm:text-3xl font-display font-extrabold font-numeric text-[#1E449E] dark:text-[#6B94FF] mt-1">
                  {Math.round(totalFocusTime)}
                </div>
              </div>

              <div className="col-span-3 p-3.5 sm:p-4 min-w-0">
                <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
                  <span className="sm:hidden truncate">Cycles</span>
                  <span className="hidden sm:inline truncate">Full Cycles</span>
                  <Repeat className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F5B942] flex-shrink-0" />
                </div>
                <div className="text-2xl sm:text-3xl font-display font-extrabold font-numeric text-[#B45309] dark:text-[#F5B942] mt-1">
                  {fullCycles}
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Habit Attachment, Ambient Soundscape, & Today's Ledger */}
          <div className="lg:col-span-5 space-y-5 min-w-0">
            {/* Habit Attachment Plate */}
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <h2 className="text-lg font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                    Linked Habit
                  </h2>
                  <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                    Attach an active habit so completed Deep Focus blocks log directly to today.
                  </p>
                </div>
                {selectedHabit && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      setSelectedHabitId("");
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] text-xs font-bold text-[#4A5568] dark:text-[#98A4BE] hover:text-[#C53024] transition-colors min-h-[44px] flex-shrink-0"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {/* Accessible Habit Select Dropdown */}
              <div className="space-y-1.5">
                <label
                  htmlFor="focus-habit-select"
                  className="block text-xs font-bold text-[#111524] dark:text-[#F3F6FA]"
                >
                  Target ritual for this session
                </label>
                <select
                  id="focus-habit-select"
                  value={selectedHabit ? selectedHabit.id : ""}
                  onChange={(e) => {
                    soundFX.playClick();
                    setSelectedHabitId(e.target.value);
                  }}
                  className="w-full min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] px-3 py-2 text-base sm:text-sm font-semibold text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E]"
                >
                  <option value="">Free Focus (No habit linked)</option>
                  {habits.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({getHabitStatusLabel(h)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick-Tap Habit Selector Cards */}
              {habitsLoading ? (
                <div className="space-y-2">
                  {[1, 2].map((n) => (
                    <div
                      key={n}
                      className="h-12 rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/10 dark:border-[#F3F6FA]/10"
                    />
                  ))}
                </div>
              ) : habits.length === 0 ? (
                <div className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 p-4 text-center space-y-2.5">
                  <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                    No active habits found yet. Add one on Today Board to link focus blocks.
                  </p>
                  <Link
                    href="/dashboard?new=1"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E449E] text-white text-xs font-bold min-h-[44px]"
                  >
                    <span>Create Habit</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div
                  role="radiogroup"
                  aria-label="Quick select active habit"
                  className="max-h-56 overflow-y-auto custom-scrollbar space-y-2 pr-0.5"
                >
                  {habits.map((h) => {
                    const selected = selectedHabitId === h.id;
                    const doneToday = !!todayLogs[h.id]?.completed;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          soundFX.playClick();
                          setSelectedHabitId(selected ? "" : h.id);
                        }}
                        className={`w-full min-h-[48px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                          selected
                            ? "border-[#1E449E] dark:border-[#6B94FF] bg-[#E9EFFC] dark:bg-[#6B94FF]/15"
                            : "border-[#111524]/14 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] hover:border-[#1E449E]/45"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-3 h-3 rounded-sm flex-shrink-0 border border-[#111524]/20"
                            style={{ backgroundColor: h.color || "#C53024" }}
                          />
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                              {h.name}
                            </div>
                            <div className="font-mono font-numeric text-[11px] text-[#4A5568] dark:text-[#98A4BE] truncate">
                              {getHabitStatusLabel(h)}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 border ${
                            selected
                              ? "bg-[#1E449E] border-[#1E449E] text-white dark:bg-[#6B94FF] dark:border-[#6B94FF] dark:text-[#0E121E]"
                              : doneToday
                              ? "bg-[#FDECEB] border-[#C53024]/30 text-[#C53024] dark:bg-[#F26457]/15 dark:text-[#F26457]"
                              : "bg-white dark:bg-[#161B2A] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-transparent"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Auto-Log Check-In Toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={autoLogHabit}
                onClick={() => {
                  soundFX.playClick();
                  setAutoLogHabit((v) => !v);
                }}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-between gap-3 text-left"
              >
                <span className="text-xs font-semibold text-[#111524] dark:text-[#F3F6FA]">
                  Auto-stamp check-in on completion
                </span>
                <span
                  className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border ${
                    autoLogHabit
                      ? "bg-[#C53024] text-white border-[#111524] dark:bg-[#F26457] dark:text-[#0E121E]"
                      : "bg-white dark:bg-[#161B2A] text-[#4A5568] dark:text-[#98A4BE] border-[#111524]/20 dark:border-[#F3F6FA]/20"
                  }`}
                >
                  {autoLogHabit ? "ON" : "OFF"}
                </span>
              </button>
            </section>

            {/* Ambient Web Audio Soundscape Generator Plate */}
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <h2 className="text-lg font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                    Ambient Soundscape
                  </h2>
                  <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                    Procedural Web Audio noise synthesis with zero downloads.
                  </p>
                </div>
                <span
                  className={`font-mono text-xs font-bold px-2.5 py-1 rounded border flex-shrink-0 ${
                    soundscape === "off"
                      ? "bg-[#EEF3F8] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE]"
                      : "bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border-[#1E449E]/35 text-[#1E449E] dark:text-[#6B94FF]"
                  }`}
                >
                  {SOUNDSCAPES.find((s) => s.id === soundscape)?.label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {SOUNDSCAPES.map((track) => {
                  const Icon = track.icon;
                  const active = soundscape === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectSoundscape(track.id)}
                      className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left flex items-center gap-2.5 riso-stamp-btn ${
                        track.id === "off" ? "col-span-2" : ""
                      } ${
                        active
                          ? "bg-[#1E449E] text-white border-[#111524] shadow-[2px_2px_0px_#111524] dark:bg-[#6B94FF] dark:text-[#0E121E] dark:border-[#06080F]"
                          : "bg-[#F7FAFD] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] border-[#111524]/15 dark:border-[#F3F6FA]/15 hover:border-[#1E449E]/50"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 flex-shrink-0 ${
                          active
                            ? "text-white dark:text-[#0E121E]"
                            : "text-[#1E449E] dark:text-[#6B94FF]"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{track.label}</div>
                        <div
                          className={`text-[11px] truncate ${
                            active
                              ? "text-white/85 dark:text-[#0E121E]/80"
                              : "text-[#4A5568] dark:text-[#98A4BE]"
                          }`}
                        >
                          {track.hint}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Ambient Level Controls */}
              <div className="flex items-center gap-3 pt-1">
                <label
                  htmlFor="ambient-volume-range"
                  className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] flex-shrink-0"
                >
                  Level
                </label>
                <div className="flex-1 min-h-[44px] flex items-center">
                  <input
                    id="ambient-volume-range"
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={ambientVolume}
                    onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                    className="w-full accent-[#1E449E] dark:accent-[#6B94FF] cursor-pointer h-2"
                  />
                </div>
                <span className="font-mono font-numeric text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] w-10 text-right">
                  {Math.round(ambientVolume * 100)}%
                </span>
              </div>
            </section>

            {/* Today's Completed Focus Ledger */}
            <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                  Today&apos;s Focus Log
                </h2>
                <span className="font-mono font-numeric text-xs font-bold px-2 py-0.5 rounded bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#111524] dark:text-[#F3F6FA]">
                  {sessionHistory.length} logged
                </span>
              </div>

              {sessionHistory.length === 0 ? (
                <div className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 p-4 text-xs text-[#4A5568] dark:text-[#98A4BE]">
                  No completed sprints yet today. Finish a Deep Focus block to stamp this ledger.
                </div>
              ) : (
                <ul className="space-y-2 max-h-52 overflow-y-auto custom-scrollbar pr-0.5">
                  {sessionHistory.slice(0, 8).map((item) => {
                    const timeStr = new Date(item.createdAtMs).toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                    });
                    return (
                      <li
                        key={item.id}
                        className="rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                            {item.habitName || "Unlinked Deep Focus"}
                          </div>
                          <div className="font-mono font-numeric text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                            {timeStr} · {item.minutes} min
                          </div>
                        </div>

                        {item.autoLogged ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/30 text-[#C53024] dark:text-[#F26457] font-mono text-[11px] font-bold flex-shrink-0">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Stamped</span>
                          </span>
                        ) : (
                          <span className="font-mono font-numeric text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0">
                            +{item.minutes}m
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
