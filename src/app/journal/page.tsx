"use client";

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import TopNav from "@/components/TopNav";
import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
  deleteDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { codexAudio } from "@/lib/codexAudio";
import {
  BookOpen,
  Sparkles,
  Search,
  Calendar,
  Flame,
  RotateCcw,
  Bold,
  Italic,
  List,
  Quote,
  Trash2,
  CheckCircle2,
  Minimize2,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Star,
  Timer,
  Sun,
  Moon,
  Brain,
  PenLine,
  Play,
  Pause,
} from "lucide-react";

/* ─── Mood Definitions ─── */
const MOODS = [
  { key: "ignited", label: "Motivated", emoji: "🔥" },
  { key: "grounded", label: "Calm", emoji: "🌿" },
  { key: "triumphant", label: "Happy", emoji: "☀️" },
  { key: "stoic", label: "Okay", emoji: "😐" },
  { key: "weathered", label: "Tired", emoji: "🥱" },
  { key: "crucible", label: "Stressed", emoji: "🌧️" },
];

const MOOD_ALIASES: Record<string, string> = {
  happy: "triumphant",
  triumphant: "triumphant",
  ecstatic: "triumphant",
  amazing: "triumphant",
  great: "triumphant",
  awesome: "triumphant",
  motivated: "ignited",
  energized: "ignited",
  ignited: "ignited",
  good: "ignited",
  excited: "ignited",
  productive: "ignited",
  calm: "grounded",
  peaceful: "grounded",
  grounded: "grounded",
  relaxed: "grounded",
  content: "grounded",
  grateful: "grounded",
  okay: "stoic",
  neutral: "stoic",
  stoic: "stoic",
  fine: "stoic",
  tired: "weathered",
  weathered: "weathered",
  fatigued: "weathered",
  low: "weathered",
  exhausted: "weathered",
  stressed: "crucible",
  crucible: "crucible",
  rough: "crucible",
  anxious: "crucible",
  overwhelmed: "crucible",
};

const EMOJI_MOOD_MAP: Record<string, string> = {
  "🔥": "ignited",
  "⚡": "ignited",
  "🌿": "grounded",
  "😌": "grounded",
  "☀️": "triumphant",
  "😊": "triumphant",
  "😐": "stoic",
  "🥱": "weathered",
  "🌧️": "crucible",
};

const normalizeMood = (rawMood?: string | null): string => {
  if (!rawMood) return "";
  const trimmed = rawMood.trim();
  if (EMOJI_MOOD_MAP[trimmed]) return EMOJI_MOOD_MAP[trimmed];
  const cleaned = trimmed.toLowerCase();
  if (MOODS.some((m) => m.key === cleaned)) return cleaned;
  if (MOOD_ALIASES[cleaned]) return MOOD_ALIASES[cleaned];
  const byLabel = MOODS.find((m) => m.label.toLowerCase() === cleaned);
  if (byLabel) return byLabel.key;
  return cleaned;
};

const getMoodInfo = (rawMood?: string | null) => {
  if (!rawMood) return null;
  const canonical = normalizeMood(rawMood);
  const found = MOODS.find((m) => m.key === canonical);
  if (found) return found;
  return { key: canonical, label: rawMood, emoji: EMOJI_MOOD_MAP[rawMood.trim()] || "📝" };
};

const WRITING_PROMPTS = [
  "What is one small win today that future-you will be grateful you noticed?",
  "What felt effortless today, and what drained your focus?",
  "If today had a single headline, what would it be and why?",
  "What is one thing you are overthinking right now that you can simplify?",
  "Who made today slightly better, or how did you show up for yourself?",
  "What is the #1 thing that will make tomorrow feel like a win?",
];

const GUIDED_TEMPLATES = [
  {
    id: "morning",
    label: "Morning Reset",
    icon: Sun,
    body: "## Morning Intention\n- Today's #1 Priority: \n- Energy right now (1-10): \n- How I want to feel tonight: \n\n### Quick Thoughts\n",
  },
  {
    id: "evening",
    label: "Evening Review",
    icon: Moon,
    body: "## Evening Debrief\n- Best moment today: \n- One lesson I learned: \n- One thing I'm letting go of: \n\n### Reflection\n",
  },
  {
    id: "braindump",
    label: "Brain Dump",
    icon: Brain,
    body: "## Unfiltered Brain Dump\nEverything on my mind right now:\n- \n- \n- \n\n### Next tiny action\n",
  },
];

type PaperMode = "ruled" | "dotgrid" | "grid" | "blank";
type FontMode = "serif" | "typewriter" | "handwriting" | "mono";

type JournalEntry = {
  id: string;
  date: string;
  mood: string;
  content: string;
  gratitude: string;
  tags?: string[];
  bookmarked?: boolean;
  paperMode?: PaperMode;
  fontMode?: FontMode;
  createdAt: any;
};

const getToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const addDays = (dateStr: string, days: number) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
};

const DAILY_WORD_GOAL = 150;

export default function JournalPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [mood, setMood] = useState("");
  const [content, setContent] = useState("");
  const [gratitude, setGratitude] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle");
  const [searchQuery, setSearchQuery] = useState("");
  const [moodFilter, setMoodFilter] = useState("all");
  const [promptIndex, setPromptIndex] = useState(0);

  // Studio preferences & tactile states
  const [paperMode, setPaperMode] = useState<PaperMode>("ruled");
  const [fontMode, setFontMode] = useState<FontMode>("serif");
  const [soundActive, setSoundActive] = useState(false);
  const [candlePos, setCandlePos] = useState({ x: 320, y: 220 });
  const [isInkCuring, setIsInkCuring] = useState(false);
  const [showCodexStamp, setShowCodexStamp] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);

  // 3-Minute Writing Sprint Timer
  const [sprintSeconds, setSprintSeconds] = useState(180);
  const [sprintRunning, setSprintRunning] = useState(false);

  // Open Book Fullscreen Spread
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [mobileBookPage, setMobileBookPage] = useState<"left" | "right">("right");

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const bookContentRef = useRef<HTMLTextAreaElement>(null);
  const today = useMemo(getToday, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSoundActive(codexAudio.isEnabled());
      const savedPaper = localStorage.getItem("codex_paper_mode") as PaperMode;
      if (savedPaper) setPaperMode(savedPaper);
      const savedFont = localStorage.getItem("codex_font_mode") as FontMode;
      if (savedFont) setFontMode(savedFont);
    }
  }, []);

  useEffect(() => {
    if (!sprintRunning) return;
    const t = setInterval(() => {
      setSprintSeconds((prev) => {
        if (prev <= 1) {
          setSprintRunning(false);
          codexAudio.playEtchRitual();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [sprintRunning]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isBookOpen) setIsBookOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBookOpen]);

  useEffect(() => {
    if (isBookOpen && bookContentRef.current) {
      const el = bookContentRef.current;
      const len = el.value.length;
      el.focus();
      el.setSelectionRange(len, len);
      codexAudio.playPageTurn();
    }
  }, [isBookOpen]);

  const formattedDateString = useMemo(() => {
    try {
      const d = new Date(selectedDate + "T00:00:00");
      return d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return selectedDate;
    }
  }, [selectedDate]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      router.replace("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "users", user.uid, "journal"), orderBy("date", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() } as JournalEntry)));
      setLoading(false);
    });
    return unsub;
  }, [user]);

  useEffect(() => {
    const existing = entries.find((e) => e.date === selectedDate);
    if (existing) {
      setMood(normalizeMood(existing.mood));
      setContent(existing.content || "");
      setGratitude(existing.gratitude || "");
      setTags(existing.tags || []);
      setIsBookmarked(Boolean(existing.bookmarked));
      if (existing.paperMode) setPaperMode(existing.paperMode);
      if (existing.fontMode) setFontMode(existing.fontMode);
    } else {
      setMood("");
      setContent("");
      setGratitude("");
      setTags([]);
      setIsBookmarked(false);
    }
    setSaveStatus("idle");
    setShowCodexStamp(false);
  }, [selectedDate, entries]);

  const handleSave = async () => {
    if (!user) return;
    try {
      setSaving(true);
      setIsInkCuring(true);
      codexAudio.playEtchRitual();

      await setDoc(
        doc(db, "users", user.uid, "journal", selectedDate),
        {
          date: selectedDate,
          mood,
          content,
          gratitude,
          tags,
          bookmarked: isBookmarked,
          paperMode,
          fontMode,
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
      setSaveStatus("saved");
      setShowCodexStamp(true);
      setTimeout(() => setIsInkCuring(false), 2000);
      setTimeout(() => setSaveStatus("idle"), 3500);
    } catch (err) {
      console.error(err);
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (date: string) => {
    if (!user || !confirm(`Delete journal entry for ${date}?`)) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "journal", date));
      if (selectedDate === date) {
        setContent("");
        setGratitude("");
        setMood("");
        setTags([]);
        setIsBookmarked(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim().replace(/^#/, "");
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput("");
      codexAudio.playWaxSeal();
    }
  };

  const handleRemoveTag = (t: string) => setTags(tags.filter((item) => item !== t));

  const insertFormatting = (prefix: string, suffix = "") => {
    const el = isBookOpen ? bookContentRef.current : contentRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const text = el.value;
    const selected = text.substring(start, end);
    const replacement = `${prefix}${selected || "text"}${suffix}`;
    setContent(text.substring(0, start) + replacement + text.substring(end));
    codexAudio.playPenScratch();
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 10);
  };

  const handleInsertPrompt = () => {
    const promptText = `> *"${WRITING_PROMPTS[promptIndex]}"*\n\n`;
    const cleanContent = content.replace(/^> \*"[^"]+"\*\n\n/, "");
    setContent(promptText + cleanContent);
    codexAudio.playPenScratch();
    setTimeout(() => {
      const el = isBookOpen ? bookContentRef.current : contentRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(promptText.length, promptText.length);
      }
    }, 50);
  };

  const applyGuidedTemplate = (body: string) => {
    setContent((prev) => (prev.trim() ? `${prev.trimEnd()}\n\n${body}` : body));
    codexAudio.playPageTurn();
    setTimeout(() => contentRef.current?.focus(), 40);
  };

  const flipPage = (direction: -1 | 1) => {
    const newDate = addDays(selectedDate, direction);
    setSelectedDate(newDate);
    codexAudio.playPageTurn();
    setIsFlipping(true);
    setTimeout(() => setIsFlipping(false), 380);
  };

  const handleRectoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCandlePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const stats = useMemo(() => {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    const chars = content.length;
    const readTime = Math.max(1, Math.ceil(words / 200));
    const goalPct = Math.min(100, Math.round((words / DAILY_WORD_GOAL) * 100));
    return { words, chars, readTime, goalPct };
  }, [content]);

  const totalWordsAllTime = useMemo(
    () => entries.reduce((sum, e) => sum + (e.content?.trim() ? e.content.trim().split(/\s+/).length : 0), 0),
    [entries]
  );

  const streakDays = useMemo(() => {
    let streak = 0;
    for (let i = 0; ; i++) {
      const key = addDays(today, -i);
      if (entries.find((e) => e.date === key && e.content?.trim())) streak++;
      else break;
    }
    return streak;
  }, [entries, today]);

  // Last 30 days writing activity map
  const last30Days = useMemo(
    () => Array.from({ length: 30 }).map((_, i) => addDays(today, i - 29)),
    [today]
  );

  const entryWordMap = useMemo(() => {
    const map: Record<string, { words: number; mood?: string }> = {};
    entries.forEach((e) => {
      const w = e.content?.trim() ? e.content.trim().split(/\s+/).length : 0;
      map[e.date] = { words: w, mood: normalizeMood(e.mood) };
    });
    return map;
  }, [entries]);

  const moodStats = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach((e) => {
      const canonical = normalizeMood(e.mood);
      if (canonical) counts[canonical] = (counts[canonical] || 0) + 1;
    });
    return counts;
  }, [entries]);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      const matchesSearch =
        !searchQuery.trim() ||
        e.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.gratitude?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      const canonical = normalizeMood(e.mood);
      const matchesMood =
        moodFilter === "all" ||
        (moodFilter === "bookmarked" ? Boolean(e.bookmarked) : canonical === moodFilter);
      return matchesSearch && matchesMood;
    });
  }, [entries, searchQuery, moodFilter]);

  // Theme-aware typography classes (crisp ink on both Light & Dark!)
  const getFontClass = (mode: FontMode) => {
    switch (mode) {
      case "serif":
        return "font-serif text-[17px] sm:text-[18px] italic tracking-wide text-[#141416] dark:text-[#FAFAFA]";
      case "typewriter":
        return "font-typewriter text-[15px] tracking-tight text-[#141416] dark:text-[#FAFAFA]";
      case "handwriting":
        return "font-handwriting text-[22px] sm:text-[24px] font-medium tracking-wide text-[#141416] dark:text-[#FDE68A]";
      case "mono":
      default:
        return "font-mono text-[14px] text-[#141416] dark:text-[#FAFAFA]";
    }
  };

  const getPaperClass = (mode: PaperMode) => {
    switch (mode) {
      case "dotgrid":
        return "paper-mode-dotgrid";
      case "grid":
        return "paper-mode-grid";
      case "blank":
        return "paper-mode-blank";
      case "ruled":
      default:
        return "paper-mode-ruled";
    }
  };

  const sprintMin = String(Math.floor(sprintSeconds / 60)).padStart(1, "0");
  const sprintSec = String(sprintSeconds % 60).padStart(2, "0");

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#E54837]/25 border-t-[#E54837] dark:border-[#FF5C4A]/25 dark:border-t-[#FF5C4A] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] lg:pl-64 transition-colors">
      <TopNav />

      <main className="pt-18 lg:pt-8 pb-32 lg:pb-14 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto space-y-6">
        {/* ━━━━━ STUDIO HEADER + STATS ━━━━━ */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#E54837] dark:text-[#FF5C4A]">
              <PenLine className="w-3.5 h-3.5" />
              <span>Daily Writing Studio</span>
              <span className="text-[#71717A]">•</span>
              <span className="text-[#52525B] dark:text-[#A1A1AA] font-numeric">
                {entries.length} entries · {totalWordsAllTime.toLocaleString()} words written
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight mt-1">
              {selectedDate === today ? "Today's Page" : formattedDateString}
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Writing Streak Badge */}
            <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-xs font-bold font-numeric">
              <Flame className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A] fill-current" />
              <span>{streakDays}-day writing streak</span>
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={() => setSoundActive(codexAudio.toggle())}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                soundActive
                  ? "bg-[#D99B26]/15 border-[#D99B26]/40 text-[#D99B26] dark:text-[#F5B942]"
                  : "bg-white dark:bg-[#111114] border-[#E2DFD7] dark:border-[#24242A] text-[#52525B] dark:text-[#A1A1AA]"
              }`}
              title="Toggle mechanical typewriter / pen sound"
            >
              {soundActive ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{soundActive ? "Key Sound On" : "Sound"}</span>
            </button>

            {/* Open Fullscreen Book Spread */}
            <button
              type="button"
              onClick={() => setIsBookOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] hover:border-[#E54837]/40 text-xs font-bold transition-all"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#E54837] dark:text-[#FF5C4A]" />
              <span>Zen Book View</span>
            </button>

            {/* Date Picker */}
            <div className="flex items-center gap-1.5 bg-white dark:bg-[#111114] px-3 py-2 rounded-xl border border-[#E2DFD7] dark:border-[#24242A]">
              <Calendar className="w-3.5 h-3.5 text-[#71717A]" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-xs font-bold outline-none cursor-pointer dark:[color-scheme:dark]"
              />
            </div>
          </div>
        </header>

        {/* ━━━━━ 30-DAY WRITING STREAK CHAIN STRIP ━━━━━ */}
        <section className="bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-eyebrow text-[#71717A]">30-Day Writing Chain (Click any day to open)</span>
            <span className="text-[11px] font-bold text-[#D99B26] dark:text-[#F5B942]">
              Daily Goal: {DAILY_WORD_GOAL} words
            </span>
          </div>

          <div className="grid grid-cols-15 sm:grid-cols-30 gap-1.5">
            {last30Days.map((dStr) => {
              const info = entryWordMap[dStr];
              const words = info?.words || 0;
              const isSelected = dStr === selectedDate;
              const isHit = words >= DAILY_WORD_GOAL;
              const hasAny = words > 0;

              return (
                <button
                  key={dStr}
                  onClick={() => {
                    setSelectedDate(dStr);
                    codexAudio.playPageTurn();
                  }}
                  title={`${dStr}: ${words} words`}
                  className={`h-7 rounded-md transition-all flex items-center justify-center text-[9px] font-bold font-numeric ${
                    isHit
                      ? "bg-[#E54837] dark:bg-[#FF5C4A] text-white shadow-xs"
                      : hasAny
                      ? "bg-[#D99B26]/70 dark:bg-[#F5B942]/75 text-[#141416]"
                      : "bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#71717A] hover:border hover:border-[#71717A]"
                  } ${isSelected ? "ring-2 ring-offset-1 ring-[#141416] dark:ring-[#FAFAFA] dark:ring-offset-[#111114]" : ""}`}
                >
                  {new Date(dStr + "T00:00:00").getDate()}
                </button>
              );
            })}
          </div>
        </section>

        {/* ━━━━━ TWO-COLUMN WRITING STUDIO ━━━━━ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT 8 COLS: WRITING WORKSPACE */}
          <div className="lg:col-span-8 space-y-4">
            {/* 1. Mood Check-In Pill Strip */}
            <div className="bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-eyebrow text-[#71717A]">How does today feel?</span>
                {mood && (
                  <span className="text-xs font-bold text-[#E54837] dark:text-[#FF5C4A]">
                    {getMoodInfo(mood)?.emoji} {getMoodInfo(mood)?.label}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {MOODS.map((m) => {
                  const active = normalizeMood(mood) === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => {
                        setMood(m.key);
                        codexAudio.playWaxSeal();
                      }}
                      className={`py-2 px-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                        active
                          ? "bg-[#141416] dark:bg-[#FAFAFA] border-[#141416] dark:border-[#FAFAFA] text-white dark:text-[#09090B] shadow-sm"
                          : "bg-[#FAF9F6] dark:bg-[#151519] border-[#E2DFD7] dark:border-[#24242A] text-[#52525B] dark:text-[#A1A1AA] hover:border-[#71717A]/50"
                      }`}
                    >
                      <span className="text-lg">{m.emoji}</span>
                      <span className="text-[10px] font-bold">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Guided Frameworks + Prompt of the Day */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Quick Frameworks */}
              <div className="md:col-span-5 bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-2xl p-3.5 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#71717A] block">
                  Quick Templates (Beat Blank Page)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {GUIDED_TEMPLATES.map((tpl) => {
                    const Icon = tpl.icon;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyGuidedTemplate(tpl.body)}
                        className="px-2.5 py-1.5 rounded-xl bg-[#ECEAE4] dark:bg-[#1A1A20] hover:bg-[#E54837]/15 hover:text-[#E54837] dark:hover:text-[#FF5C4A] text-[11px] font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <Icon className="w-3 h-3" />
                        <span>{tpl.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rotating Prompt */}
              <div className="md:col-span-7 bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-2xl p-3.5 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#D99B26] dark:text-[#F5B942] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Today&apos;s Prompt
                  </span>
                  <p className="text-xs font-serif italic text-[#141416] dark:text-[#FAFAFA] leading-relaxed">
                    &ldquo;{WRITING_PROMPTS[promptIndex]}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={handleInsertPrompt}
                    className="px-2.5 py-1 rounded-lg bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] text-[11px] font-bold hover:brightness-110"
                  >
                    Use
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPromptIndex((prev) => (prev + 1) % WRITING_PROMPTS.length);
                      codexAudio.playPageTurn();
                    }}
                    className="p-1.5 rounded-lg text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                    title="Shuffle prompt"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Tactile Studio Notebook Card */}
            <div className="relative rounded-3xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] shadow-sm overflow-hidden">
              {/* Bookmark Ribbon */}
              <button
                type="button"
                onClick={() => {
                  const next = !isBookmarked;
                  setIsBookmarked(next);
                  codexAudio.playWaxSeal();
                }}
                className={`absolute top-0 right-10 z-20 w-6 rounded-b-md bg-gradient-to-b from-[#E54837] to-[#D99B26] text-white flex items-end justify-center pb-1 transition-all shadow-md ${
                  isBookmarked ? "h-12" : "h-7 opacity-75 hover:h-9 hover:opacity-100"
                }`}
                title={isBookmarked ? "Starred Entry" : "Bookmark this entry"}
              >
                <Star className={`w-3 h-3 ${isBookmarked ? "fill-white" : ""}`} />
              </button>

              {/* Editor Top Toolbar */}
              <div className="px-4 sm:px-5 py-3 border-b border-[#E2DFD7] dark:border-[#24242A] bg-[#FAF9F6] dark:bg-[#151519] flex flex-wrap items-center justify-between gap-2 pr-16">
                {/* Format + Font Nib + Paper Surface */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <div className="flex items-center gap-0.5 bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-lg p-0.5">
                    <button type="button" onClick={() => insertFormatting("**", "**")} className="p-1.5 rounded hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26]" title="Bold">
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => insertFormatting("*", "*")} className="p-1.5 rounded hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26]" title="Italic">
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => insertFormatting("- ")} className="p-1.5 rounded hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26]" title="Bullet List">
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => insertFormatting("> ")} className="p-1.5 rounded hover:bg-[#ECEAE4] dark:hover:bg-[#1F1F26]" title="Quote">
                      <Quote className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Font Switcher */}
                  <div className="flex items-center gap-0.5 bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] rounded-lg p-0.5">
                    {(["serif", "typewriter", "handwriting", "mono"] as FontMode[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => {
                          setFontMode(f);
                          localStorage.setItem("codex_font_mode", f);
                        }}
                        className={`px-2 py-1 rounded text-[10px] font-bold capitalize transition-colors ${
                          fontMode === f
                            ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
                            : "text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                        }`}
                      >
                        {f === "handwriting" ? "Script" : f}
                      </button>
                    ))}
                  </div>

                  {/* Paper Mode Cycle */}
                  <button
                    type="button"
                    onClick={() => {
                      const modes: PaperMode[] = ["ruled", "dotgrid", "grid", "blank"];
                      const next = modes[(modes.indexOf(paperMode) + 1) % modes.length];
                      setPaperMode(next);
                      localStorage.setItem("codex_paper_mode", next);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-[10px] font-bold text-[#52525B] dark:text-[#A1A1AA] hover:border-[#71717A]"
                  >
                    {paperMode === "ruled" && "Ruled"}
                    {paperMode === "dotgrid" && "Dot Grid"}
                    {paperMode === "grid" && "Square Grid"}
                    {paperMode === "blank" && "Blank"}
                  </button>
                </div>

                {/* Right: 3-Min Writing Sprint Timer */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (sprintSeconds === 0) setSprintSeconds(180);
                      setSprintRunning(!sprintRunning);
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold font-numeric transition-all ${
                      sprintRunning
                        ? "bg-[#E54837]/12 border-[#E54837]/40 text-[#E54837] dark:text-[#FF5C4A]"
                        : "bg-white dark:bg-[#111114] border-[#E2DFD7] dark:border-[#24242A] text-[#52525B] dark:text-[#A1A1AA]"
                    }`}
                    title="3-Minute Distraction-Free Writing Sprint"
                  >
                    <Timer className="w-3 h-3" />
                    <span>{sprintMin}:{sprintSec}</span>
                    {sprintRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              {/* Writing Sheet */}
              <div className="flex relative min-h-[360px]">
                {/* Left Margin Line */}
                <div className="hidden sm:block w-10 border-r-2 border-[#E54837]/30 dark:border-[#FF5C4A]/25 bg-[#FAF9F6]/60 dark:bg-[#0D0D10] flex-shrink-0" />

                <div className="flex-1 p-4 sm:p-6 relative">
                  <textarea
                    ref={contentRef}
                    value={content}
                    onChange={(e) => {
                      setContent(e.target.value);
                      codexAudio.playTypingSound(fontMode === "typewriter" ? "typewriter" : "pen");
                    }}
                    placeholder="Start writing freely... What happened today? How are you really feeling?"
                    className={`w-full min-h-[320px] bg-transparent outline-none p-1 resize-none folio-recto-editor ${getPaperClass(
                      paperMode
                    )} ${getFontClass(fontMode)} placeholder:text-[#A1A1AA] dark:placeholder:text-[#52525B]`}
                  />
                  {isInkCuring && <div className="animate-ink-curing" />}
                </div>
              </div>

              {/* Daily Word Goal Progress Footer */}
              <div className="px-4 sm:px-6 py-3 border-t border-[#E2DFD7] dark:border-[#24242A] bg-[#FAF9F6] dark:bg-[#151519] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold font-numeric text-[#141416] dark:text-[#FAFAFA]">
                    {stats.words} / {DAILY_WORD_GOAL} words
                  </span>
                  <div className="w-32 h-2 rounded-full bg-[#ECEAE4] dark:bg-[#1E1E24] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#E54837] to-[#F5B942] transition-all duration-300"
                      style={{ width: `${stats.goalPct}%` }}
                    />
                  </div>
                  {stats.words >= DAILY_WORD_GOAL && (
                    <span className="text-[11px] font-bold text-[#D99B26] dark:text-[#F5B942]">Daily Goal Hit ✨</span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-[11px] text-[#71717A] font-numeric">
                  <span>{stats.readTime} min read</span>
                  <span>•</span>
                  <span>{stats.chars} chars</span>
                </div>
              </div>
            </div>

            {/* 4. Gratitude + Tags */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#71717A] uppercase tracking-wider">
                    3 Things I&apos;m Grateful For
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!gratitude.trim()) {
                        setGratitude("1. A calm moment today\n2. Someone who helped me\n3. Progress I made");
                      } else {
                        setGratitude((prev) => prev + "\n- ");
                      }
                      codexAudio.playPenScratch();
                    }}
                    className="text-[11px] font-bold text-[#E54837] dark:text-[#FF5C4A] hover:underline"
                  >
                    + Fill 1-2-3
                  </button>
                </div>
                <textarea
                  value={gratitude}
                  onChange={(e) => {
                    setGratitude(e.target.value);
                    codexAudio.playTypingSound(fontMode === "typewriter" ? "typewriter" : "pen");
                  }}
                  placeholder={"1. ...\n2. ...\n3. ..."}
                  rows={3}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#FAF9F6] dark:bg-[#09090B] p-3 text-xs sm:text-sm outline-none focus:border-[#E54837] dark:focus:border-[#FF5C4A] resize-none font-serif italic"
                />
              </div>

              <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-4 space-y-2.5">
                <span className="text-xs font-bold text-[#71717A] uppercase tracking-wider block">Entry Tags</span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddTag())}
                    placeholder="e.g. clarity, work, gratitude"
                    className="flex-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#FAF9F6] dark:bg-[#09090B] px-3 py-1.5 text-xs outline-none focus:border-[#E54837]"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3.5 py-1.5 bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] rounded-xl text-xs font-bold"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] text-[11px] font-bold"
                    >
                      #{t}
                      <button onClick={() => handleRemoveTag(t)} className="hover:opacity-70">
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Save Entry Bar */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-3.5 bg-gradient-to-r from-[#E54837] to-[#D99B26] hover:brightness-105 text-white font-bold text-sm rounded-2xl shadow-md transition-all active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Saving entry...</span>
                  </>
                ) : saveStatus === "saved" ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Saved to Your Journal!</span>
                  </>
                ) : (
                  <span>Save Entry</span>
                )}
              </button>

              {entries.some((e) => e.date === selectedDate) && (
                <button
                  onClick={() => handleDeleteEntry(selectedDate)}
                  className="p-3.5 rounded-2xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-[#71717A] hover:text-[#E54837] transition-colors"
                  title="Delete this entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* RIGHT 4 COLS: MOOD SUMMARY & ARCHIVE TIMELINE */}
          <aside className="lg:col-span-4 space-y-4">
            {/* Mood Pulse Summary */}
            <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-4 sm:p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#71717A]">Mood Pulse</h3>
              <div className="grid grid-cols-3 gap-2">
                {MOODS.map((m) => (
                  <div
                    key={m.key}
                    className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#151519] border border-[#E2DFD7]/70 dark:border-[#24242A] text-center"
                  >
                    <div className="text-base">{m.emoji}</div>
                    <div className="text-sm font-extrabold font-numeric mt-0.5">{moodStats[m.key] || 0}</div>
                    <div className="text-[10px] text-[#71717A] font-semibold">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Past Entries Archive */}
            <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold font-heading">Past Entries</h3>
                <span className="text-xs text-[#71717A] font-semibold">{filteredEntries.length} total</span>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes, tags, gratitude..."
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#FAF9F6] dark:bg-[#09090B] pl-8 pr-3 py-2 text-xs outline-none focus:border-[#E54837]"
                />
                <Search className="w-3.5 h-3.5 text-[#71717A] absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>

              <div className="flex gap-1 overflow-x-auto pb-1 custom-scrollbar">
                <button
                  onClick={() => setMoodFilter("all")}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap ${
                    moodFilter === "all"
                      ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
                      : "bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#71717A]"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setMoodFilter("bookmarked")}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap ${
                    moodFilter === "bookmarked"
                      ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
                      : "bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#71717A]"
                  }`}
                >
                  ★ Starred
                </button>
                {MOODS.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setMoodFilter(m.key)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap ${
                      moodFilter === m.key
                        ? "bg-[#E54837] text-white"
                        : "bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#71717A]"
                    }`}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>

              <div className="space-y-2 max-h-[460px] overflow-y-auto custom-scrollbar pr-1">
                {filteredEntries.length === 0 ? (
                  <p className="text-center text-xs text-[#71717A] py-8">No entries found.</p>
                ) : (
                  filteredEntries.map((e) => {
                    const moodItem = getMoodInfo(e.mood);
                    const isSelected = selectedDate === e.date;
                    const words = e.content?.trim() ? e.content.trim().split(/\s+/).length : 0;
                    const dateLabel = new Date(e.date + "T00:00:00").toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      weekday: "short",
                    });

                    return (
                      <div
                        key={e.id}
                        onClick={() => {
                          setSelectedDate(e.date);
                          codexAudio.playPageTurn();
                        }}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? "bg-[#E54837]/[0.08] dark:bg-[#FF5C4A]/[0.1] border-[#E54837]/50"
                            : "bg-[#FAF9F6] dark:bg-[#151519] border-[#E2DFD7]/70 dark:border-[#24242A] hover:border-[#71717A]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold">{dateLabel}</span>
                            {e.bookmarked && <span className="text-[10px] text-[#D99B26] dark:text-[#F5B942]">★</span>}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold font-numeric text-[#71717A]">{words}w</span>
                            <span className="text-sm">{moodItem?.emoji || "📝"}</span>
                          </div>
                        </div>
                        <p className="text-[11px] text-[#52525B] dark:text-[#A1A1AA] line-clamp-2 leading-relaxed font-serif italic">
                          {e.content || "Empty entry"}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* ━━━━━ FULLSCREEN ZEN BOOK SPREAD MODAL ━━━━━ */}
      {isBookOpen && (
        <div className="fixed inset-0 z-50 bg-[#09090B]/95 backdrop-blur-xl text-[#FAFAFA] flex flex-col p-3 sm:p-6 overflow-y-auto custom-scrollbar">
          <div className="max-w-6xl w-full mx-auto flex items-center justify-between pb-3 mb-3 border-b border-[#24242A] flex-wrap gap-2.5">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5C4A] animate-pulse" />
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#F5B942]">
                ZEN BOOK VIEW
              </span>
              <span className="hidden sm:inline font-mono text-xs text-[#A1A1AA]">{formattedDateString}</span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <span className="text-xs font-mono text-[#A1A1AA] font-numeric">{stats.words} words</span>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#E54837] to-[#D99B26] text-xs font-bold text-white transition-all"
              >
                {saving ? "Saving..." : saveStatus === "saved" ? "Saved ✓" : "Save Entry"}
              </button>

              <button
                type="button"
                onClick={() => setIsBookOpen(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111114] border border-[#24242A] text-xs font-bold text-[#FAFAFA] hover:border-[#71717A]"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Exit (Esc)</span>
              </button>
            </div>
          </div>

          <div className="lg:hidden max-w-6xl w-full mx-auto flex items-center justify-center mb-3">
            <div className="flex items-center bg-[#111114] p-1 rounded-xl border border-[#24242A] text-xs font-bold">
              <button
                type="button"
                onClick={() => setMobileBookPage("left")}
                className={`px-3 py-1.5 rounded-lg ${
                  mobileBookPage === "left" ? "bg-[#24242A] text-[#F5B942]" : "text-[#71717A]"
                }`}
              >
                Mood &amp; Gratitude
              </button>
              <button
                type="button"
                onClick={() => setMobileBookPage("right")}
                className={`px-3 py-1.5 rounded-lg ${
                  mobileBookPage === "right" ? "bg-[#24242A] text-[#FF5C4A]" : "text-[#71717A]"
                }`}
              >
                Writing Page
              </button>
            </div>
          </div>

          <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col my-auto">
            <div
              className={`relative flex-1 flex flex-col rounded-3xl border-4 border-[#1A1A20] bg-[#111114] folio-tome-spread p-2 transition-transform duration-300 ${
                isFlipping ? "scale-[0.99]" : ""
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 flex-1 rounded-2xl overflow-hidden relative bg-[#141418] text-[#FAFAFA]">
                <div className="hidden lg:block folio-spine-gutter" />

                {/* Left Page */}
                <div
                  className={`p-6 sm:p-8 lg:pr-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#24242A] ${
                    mobileBookPage === "left" ? "flex" : "hidden lg:flex"
                  }`}
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-[#24242A] font-mono text-xs text-[#A1A1AA]">
                      <span className="font-bold text-[#FF5C4A]">PAGE 1 • CONTEXT</span>
                      <span>{formattedDateString}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {MOODS.map((m) => {
                        const active = normalizeMood(mood) === m.key;
                        return (
                          <button
                            key={m.key}
                            type="button"
                            onClick={() => {
                              setMood(m.key);
                              codexAudio.playWaxSeal();
                            }}
                            className={`p-2.5 rounded-xl border text-center transition-all ${
                              active
                                ? "border-[#F5B942] bg-[#F5B942]/15 text-[#F5B942]"
                                : "border-[#24242A] text-[#A1A1AA] hover:bg-[#1A1A20]"
                            }`}
                          >
                            <div className="text-lg">{m.emoji}</div>
                            <div className="text-[10px] font-bold mt-0.5">{m.label}</div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#71717A]">
                        3 Gratitudes
                      </span>
                      <textarea
                        value={gratitude}
                        onChange={(e) => setGratitude(e.target.value)}
                        rows={4}
                        placeholder={"1. ...\n2. ...\n3. ..."}
                        className="w-full bg-transparent outline-none p-2 text-sm text-[#FAFAFA] font-serif italic paper-mode-ruled folio-recto-editor resize-none"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#24242A] flex items-center justify-between text-[11px] font-mono text-[#71717A] relative">
                    <button type="button" onClick={() => flipPage(-1)} className="hover:text-[#F5B942] flex items-center gap-1">
                      <ChevronLeft className="w-3.5 h-3.5" /> PREV DAY
                    </button>
                    <span>ENTRY #{String(entries.length + 1).padStart(3, "0")}</span>
                    <div onClick={() => flipPage(-1)} className="page-corner-curl-left" />
                  </div>
                </div>

                {/* Right Page */}
                <div
                  onMouseMove={handleRectoMouseMove}
                  className={`p-6 sm:p-8 lg:pl-10 flex flex-col relative overflow-hidden ${
                    mobileBookPage === "right" ? "flex" : "hidden lg:flex"
                  }`}
                >
                  <div
                    className="absolute inset-0 pointer-events-none z-10"
                    style={{
                      background: `radial-gradient(500px circle at ${candlePos.x}px ${candlePos.y}px, rgba(255, 92, 74, 0.05), transparent 70%)`,
                    }}
                  />

                  <div className="relative z-20 flex items-center justify-between pb-3 mb-2 border-b border-[#24242A] font-mono text-xs text-[#A1A1AA]">
                    <span className="font-bold text-[#FF5C4A]">PAGE 2 • FREE WRITE</span>
                    <span>{stats.words} / {DAILY_WORD_GOAL} words</span>
                  </div>

                  <div className="relative flex-1 flex flex-col border-l-2 border-[#FF5C4A]/30 pl-4 z-20">
                    <textarea
                      ref={bookContentRef}
                      autoFocus
                      value={content}
                      onChange={(e) => {
                        setContent(e.target.value);
                        codexAudio.playTypingSound(fontMode === "typewriter" ? "typewriter" : "pen");
                      }}
                      placeholder="Write without distractions..."
                      className={`w-full flex-1 bg-transparent outline-none p-1 resize-none folio-recto-editor ${getPaperClass(
                        paperMode
                      )} text-[#FAFAFA] ${fontMode === "serif" ? "font-serif text-lg italic" : fontMode === "typewriter" ? "font-typewriter text-base" : fontMode === "handwriting" ? "font-handwriting text-2xl" : "font-mono text-sm"}`}
                    />
                    {isInkCuring && <div className="animate-ink-curing" />}
                    {showCodexStamp && (
                      <div className="absolute bottom-6 right-6 z-30 pointer-events-none select-none animate-codex-stamp">
                        <div className="w-24 h-24 rounded-full border-2 border-double border-[#F5B942]/80 bg-[#111114]/80 flex flex-col items-center justify-center text-center">
                          <span className="text-[7px] font-mono text-[#F5B942] font-bold">SAVED ✓</span>
                          <span className="text-base my-0.5">✦</span>
                          <span className="text-[7px] font-mono text-[#A1A1AA]">{selectedDate}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="relative z-20 pt-3 mt-2 border-t border-[#24242A] flex items-center justify-between text-[11px] font-mono text-[#71717A]">
                    <span>{stats.readTime} min read</span>
                    <button type="button" onClick={() => flipPage(1)} className="hover:text-[#F5B942] flex items-center gap-1">
                      NEXT DAY <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <div onClick={() => flipPage(1)} className="page-corner-curl-right" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
