"use client";

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState, useMemo, useRef } from "react";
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
} from "lucide-react";

/* ─── Visceral Mood Definitions (Terracotta, Forest Jade & Honey Harmony) ─── */
const MOODS = [
  { key: "ignited", label: "Ignited", emoji: "🔥", color: "from-[#EA580C] to-[#F59E0B]", bg: "bg-orange-500/15 border-orange-500", text: "text-[#EA580C]" },
  { key: "grounded", label: "Grounded", emoji: "🌿", color: "from-[#059669] to-[#10B981]", bg: "bg-emerald-500/15 border-emerald-500", text: "text-[#10B981]" },
  { key: "triumphant", label: "Triumphant", emoji: "☀️", color: "from-[#F59E0B] to-[#FBBF24]", bg: "bg-amber-500/15 border-amber-500", text: "text-[#F59E0B]" },
  { key: "stoic", label: "Stoic", emoji: "🗿", color: "from-stone-500 to-stone-700", bg: "bg-stone-500/15 border-stone-400", text: "text-stone-400" },
  { key: "weathered", label: "Weathered", emoji: "🌫️", color: "from-zinc-500 to-zinc-700", bg: "bg-zinc-500/15 border-zinc-400", text: "text-zinc-400" },
  { key: "crucible", label: "Crucible", emoji: "🌋", color: "from-red-600 to-orange-700", bg: "bg-red-500/15 border-red-500", text: "text-red-400" },
];

/* ─── Backward Compatibility & Mood Normalization ─── */
const MOOD_ALIASES: Record<string, string> = {
  ecstatic: "triumphant",
  amazing: "triumphant",
  great: "triumphant",
  awesome: "triumphant",
  fantastic: "triumphant",
  superb: "triumphant",

  energized: "ignited",
  good: "ignited",
  excited: "ignited",
  motivated: "ignited",
  productive: "ignited",
  high: "ignited",

  content: "grounded",
  happy: "grounded",
  peaceful: "grounded",
  calm: "grounded",
  relaxed: "grounded",
  satisfied: "grounded",
  grateful: "grounded",
  serene: "grounded",

  neutral: "stoic",
  okay: "stoic",
  fine: "stoic",
  normal: "stoic",
  average: "stoic",
  meh: "stoic",

  fatigued: "weathered",
  tired: "weathered",
  low: "weathered",
  exhausted: "weathered",
  sleepy: "weathered",
  drained: "weathered",
  burnout: "weathered",

  stressed: "crucible",
  rough: "crucible",
  bad: "crucible",
  anxious: "crucible",
  overwhelmed: "crucible",
  down: "crucible",
  sad: "crucible",
  frustrated: "crucible",
  upset: "crucible",
};

const EMOJI_MOOD_MAP: Record<string, string> = {
  "🔥": "ignited",
  "⚡": "ignited",
  "💪": "ignited",
  "🌿": "grounded",
  "🌱": "grounded",
  "😊": "grounded",
  "🙂": "grounded",
  "😌": "grounded",
  "☀️": "triumphant",
  "🌟": "triumphant",
  "⭐": "triumphant",
  "✨": "triumphant",
  "🗿": "stoic",
  "😐": "stoic",
  "😶": "stoic",
  "🌫️": "weathered",
  "🥱": "weathered",
  "😴": "weathered",
  "😔": "weathered",
  "🌋": "crucible",
  "🌧️": "crucible",
  "😞": "crucible",
  "😫": "crucible",
  "😡": "crucible",
  "🤯": "crucible",
};

export const normalizeMood = (rawMood?: string | null): string => {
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

export const getMoodInfo = (rawMood?: string | null) => {
  if (!rawMood) return null;
  const canonical = normalizeMood(rawMood);
  const found = MOODS.find((m) => m.key === canonical);
  if (found) return found;

  return {
    key: canonical,
    label: rawMood.charAt(0).toUpperCase() + rawMood.slice(1),
    emoji: EMOJI_MOOD_MAP[rawMood.trim()] || "📝",
    color: "from-[#EA580C] to-[#F59E0B]",
    bg: "bg-orange-500/15 border-orange-500",
    text: "text-[#EA580C]",
  };
};

const WRITING_PROMPTS = [
  "Raw truth: Where did you encounter genuine friction today, and did you hold the line?",
  "Field report: What single action built real momentum vs. what was just performative noise?",
  "Crucible test: What was the hardest task or moment you faced today, and how did you respond?",
  "Grounded craft: Name one detail of your craft or work that you executed with authentic pride.",
  "Unvarnished inventory: What drained your energy today that you must eliminate tomorrow?",
  "Quiet gratitude: Who showed up for you with zero expectation, and how did it change your posture?",
  "The sacred vow: What is the non-negotiable standard you refuse to drop tomorrow?",
];

type JournalEntry = {
  id: string;
  date: string;
  mood: string;
  content: string;
  gratitude: string;
  tags?: string[];
  createdAt: any;
};

const getToday = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function JournalPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [mood, setMood] = useState("");
  const [content, setContent] = useState("");
  const [gratitude, setGratitude] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">("idle");
  const [searchQuery, setSearchQuery] = useState("");
  const [moodFilter, setMoodFilter] = useState("all");
  const [promptIndex, setPromptIndex] = useState(0);

  // Open Book Full Page Spread State
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [mobileBookPage, setMobileBookPage] = useState<"left" | "right">("right");

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const bookContentRef = useRef<HTMLTextAreaElement>(null);

  // Close book on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isBookOpen) {
        setIsBookOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBookOpen]);

  // When book opens, preserve cursor position and focus seamlessly
  useEffect(() => {
    if (isBookOpen && bookContentRef.current) {
      const el = bookContentRef.current;
      const len = el.value.length;
      el.focus();
      el.setSelectionRange(len, len);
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
    } else {
      setMood("");
      setContent("");
      setGratitude("");
      setTags([]);
    }
    setSaveStatus("idle");
  }, [selectedDate, entries]);

  const handleSave = async () => {
    if (!user) return;
    try {
      setSaving(true);
      await setDoc(
        doc(db, "users", user.uid, "journal", selectedDate),
        {
          date: selectedDate,
          mood,
          content,
          gratitude,
          tags,
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2500);
    } catch (err) {
      console.error(err);
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (date: string) => {
    if (!user || !confirm(`Delete journal reflection for ${date}?`)) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "journal", date));
      if (selectedDate === date) {
        setContent("");
        setGratitude("");
        setMood("");
        setTags([]);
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
    }
  };

  const handleRemoveTag = (t: string) => {
    setTags(tags.filter((item) => item !== t));
  };

  const insertFormatting = (prefix: string, suffix = "") => {
    const el = isBookOpen ? bookContentRef.current : contentRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const text = el.value;
    const selected = text.substring(start, end);
    const replacement = `${prefix}${selected || "text"}${suffix}`;
    const newContent = text.substring(0, start) + replacement + text.substring(end);
    setContent(newContent);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 10);
  };

  const stats = useMemo(() => {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    const chars = content.length;
    const readTime = Math.max(1, Math.ceil(words / 200));
    return { words, chars, readTime };
  }, [content]);

  const streakDays = useMemo(() => {
    let streak = 0;
    for (let i = 0; ; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if (entries.find((e) => e.date === key && e.content)) streak++;
      else break;
    }
    return streak;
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
      const matchesMood = moodFilter === "all" || canonical === moodFilter;
      return matchesSearch && matchesMood;
    });
  }, [entries, searchQuery, moodFilter]);

  return (
    <div className="min-h-screen bg-[#F9F9FB] dark:bg-[#0B0B0F] text-stone-900 dark:text-stone-100 selection:bg-orange-500/25">
      <TopNav />

      <main className="pt-16 sm:pt-20 lg:pt-22 pb-32 lg:pb-16 px-3.5 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">

        {/* ━━━━━ HEADER BANNER: FIELD LOG ━━━━━ */}
        <div className="bg-gradient-to-r from-[#EA580C] via-[#C2410C] to-[#F59E0B] rounded-2xl sm:rounded-3xl p-6 sm:p-7 text-white relative overflow-hidden shadow-lg shadow-orange-600/25">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">Daily Field Journal</h1>
                  <span className="text-[10px] font-mono tracking-widest text-amber-200 uppercase">ARCHIVAL NOTEBOOK // UNVARNISHED THOUGHT</span>
                </div>
              </div>
              <p className="text-white/90 text-xs sm:text-sm font-medium flex items-center gap-3 mt-1">
                <span>{entries.length} reflections etched</span>
                <span>•</span>
                <span className="flex items-center gap-1 font-bold text-amber-200 font-numeric">
                  <Flame className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                  {streakDays}-day unbroken writing chain
                </span>
              </p>
            </div>

            {/* Date Picker & Open Book Trigger */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setIsBookOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-black/25 hover:bg-black/40 border border-white/20 text-xs font-bold text-white transition-all backdrop-blur-md active:scale-95 shadow-sm"
                title="Open Archival Book Spread (Esc to close)"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                <span>Open Book</span>
              </button>

              <div className="flex items-center gap-2 bg-black/25 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20">
                <Calendar className="w-4 h-4 text-amber-300" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent text-white text-xs sm:text-sm font-bold outline-none cursor-pointer [color-scheme:dark]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ━━━━━ VISCERAL MOOD PULSE BAR ━━━━━ */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {MOODS.map((m) => (
            <div
              key={m.key}
              className="bg-white dark:bg-[#121218] border border-stone-200/80 dark:border-[#272732] rounded-xl p-2.5 text-center shadow-xs transition-transform hover:-translate-y-0.5"
            >
              <div className="text-lg mb-0.5">{m.emoji}</div>
              <div className="text-sm font-extrabold font-display font-numeric text-stone-900 dark:text-white">
                {moodStats[m.key] || 0}
              </div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-stone-400 dark:text-zinc-500">{m.label}</div>
            </div>
          ))}
        </div>

        {/* ━━━━━ TWO COLUMN WORKSPACE ━━━━━ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT 8 COLS: TACTILE FIELD EDITOR */}
          <div className="lg:col-span-8 space-y-4">

            {/* 1. Visceral State Selection */}
            <div className="bg-white dark:bg-[#121218] rounded-2xl border border-stone-200/80 dark:border-[#272732] p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-500 dark:text-[#9090A0] uppercase tracking-wider block">
                  Current Internal State
                </span>
                {mood && (
                  <span className="text-xs font-bold text-[#EA580C] dark:text-[#F59E0B] flex items-center gap-1.5 font-display">
                    <span>{getMoodInfo(mood)?.emoji}</span>
                    <span>{getMoodInfo(mood)?.label} State</span>
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {MOODS.map((m) => {
                  const isSelected = normalizeMood(mood) === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setMood(m.key)}
                      className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all select-none ${
                        isSelected
                          ? `${m.bg} shadow-xs scale-102`
                          : "border-stone-100 dark:border-[#272732] hover:bg-stone-50 dark:hover:bg-[#1A1A22]"
                      }`}
                    >
                      <span className="text-2xl">{m.emoji}</span>
                      <span className="text-[11px] font-bold text-stone-700 dark:text-stone-300">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Raw Prompt of the Day */}
            <div className="bg-gradient-to-r from-[#EA580C]/10 via-[#F59E0B]/10 to-transparent border border-[#EA580C]/25 rounded-2xl p-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#EA580C] dark:text-[#F59E0B] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Prompt of the Day
                </span>
                <p className="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
                  {WRITING_PROMPTS[promptIndex]}
                </p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const promptText = `\n\n**${WRITING_PROMPTS[promptIndex]}**\n> `;
                    setContent((prev) => prev + promptText);
                  }}
                  className="px-2.5 py-1 text-[11px] font-bold bg-[#EA580C]/15 hover:bg-[#EA580C]/25 text-[#EA580C] dark:text-[#F59E0B] rounded-lg transition-colors"
                >
                  Insert
                </button>
                <button
                  type="button"
                  onClick={() => setPromptIndex((prev) => (prev + 1) % WRITING_PROMPTS.length)}
                  className="p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                  title="Next prompt"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 3. Physical Archival Field Notebook Folio (Lined + Monospace Only) */}
            <div className="relative rounded-2xl sm:rounded-3xl border-2 border-stone-300/80 dark:border-[#2A2B36] bg-[#FCFAF7] dark:bg-[#13141B] shadow-[0_4px_16px_rgba(0,0,0,0.06),3px_3px_0_#eae7de,6px_6px_0_#dfdbce,10px_10px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.45),3px_3px_0_#1b1c24,6px_6px_0_#15161d,10px_10px_28px_rgba(0,0,0,0.65)] overflow-hidden transition-all">

              {/* Physical Terracotta Bookmark Ribbon hanging from top */}
              <div className="absolute -top-1 right-12 z-20 pointer-events-none w-5 h-9 bg-gradient-to-b from-[#EA580C] to-[#C2410C] rounded-b-sm shadow-md flex items-end justify-center pb-1">
                <div className="w-1.5 h-1.5 border-b-2 border-r-2 border-amber-200/90 rotate-45" />
              </div>

              {/* Notebook Header Bar / Folio Controls */}
              <div className="flex items-center justify-between border-b border-stone-200/90 dark:border-[#272734] px-3.5 sm:px-5 py-2.5 bg-stone-100/85 dark:bg-[#181923]/95 backdrop-blur-md flex-wrap gap-2.5">
                {/* Left Toolbar: Text formatting */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => insertFormatting("**", "**")}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-[#252532] text-stone-600 dark:text-stone-300 transition-colors"
                    title="Bold (**text**)"
                  >
                    <Bold className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting("*", "*")}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-[#252532] text-stone-600 dark:text-stone-300 transition-colors"
                    title="Italic (*text*)"
                  >
                    <Italic className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting("- ")}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-[#252532] text-stone-600 dark:text-stone-300 transition-colors"
                    title="List (- item)"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting("> ")}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-[#252532] text-stone-600 dark:text-stone-300 transition-colors"
                    title="Blockquote (> quote)"
                  >
                    <Quote className="w-4 h-4" />
                  </button>
                </div>

                {/* Center Badge: Archival Lined Paper */}
                <div className="hidden sm:flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold tracking-widest text-stone-500 dark:text-stone-400 uppercase">
                    ARCHIVAL LINED FOLIO // MONOSPACE
                  </span>
                </div>

                {/* Right Toolbar: Telemetry & Open Book Trigger */}
                <div className="flex items-center gap-2.5">
                  <div className="hidden sm:flex items-center gap-2 text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400">
                    <span>{stats.words} words</span>
                    <span>•</span>
                    <span>{stats.readTime}m read</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsBookOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-[#EA580C] dark:text-[#F59E0B] text-xs font-bold border border-orange-500/25 transition-all active:scale-95"
                    title="Open Full Book Pages Spread"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Book</span>
                  </button>
                </div>
              </div>

              {/* Physical Notebook Body */}
              <div className="flex relative min-h-[360px]">
                {/* Left Column: Spiral Wire Binding & Perforated Margin */}
                <div className="w-8 sm:w-11 bg-stone-100/90 dark:bg-[#0E0F15] border-r border-stone-300/80 dark:border-stone-800 flex flex-col justify-around py-5 items-center select-none flex-shrink-0 relative">
                  {/* Classic Crimson/Terracotta Red Margin Guide Line */}
                  <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-[#EA580C]/45 dark:bg-[#EA580C]/35" />

                  {/* Wire Spiral Coils */}
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-0.5 sm:gap-1 my-1.5 -ml-1 sm:-ml-1.5">
                      <div className="w-4 sm:w-5 h-2 rounded-full bg-gradient-to-r from-stone-400 via-stone-200 to-stone-400 dark:from-stone-600 dark:via-stone-300 dark:to-stone-700 shadow-sm border border-black/25" />
                      <div className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-stone-300 dark:bg-[#08080C] shadow-inner" />
                    </div>
                  ))}
                </div>

                {/* Right Column: Ruled Paper Sheet in Monospace */}
                <div className="flex-1 flex flex-col p-4 sm:p-6 sm:pl-7 relative bg-[#FCFAF7] dark:bg-[#14151D]">
                  {/* Printed Vintage Notebook Header Line */}
                  <div className="flex items-center justify-between pb-3 mb-2 border-b border-stone-300 dark:border-stone-700/60 font-mono text-[10px] sm:text-xs text-stone-500 dark:text-stone-400 select-none tracking-wider">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#EA580C] uppercase tracking-widest">DATE:</span>
                      <span className="font-semibold underline underline-offset-4 decoration-stone-300 dark:decoration-stone-700">
                        {formattedDateString}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#F59E0B] uppercase tracking-widest">STATE:</span>
                      <span className="font-semibold">{mood ? `${getMoodInfo(mood)?.emoji} ${getMoodInfo(mood)?.label}` : "—"}</span>
                    </div>
                    <div className="hidden sm:flex items-center gap-2">
                      <span className="text-stone-400 uppercase tracking-widest">ENTRY NO:</span>
                      <span className="font-bold font-numeric text-stone-700 dark:text-stone-300">#{String(entries.length + 1).padStart(3, '0')}</span>
                    </div>
                  </div>

                  {/* Textarea: Typing or clicking instantly opens the full book spread */}
                  <div className="relative flex-1">
                    <textarea
                      ref={contentRef}
                      value={content}
                      onFocus={() => setIsBookOpen(true)}
                      onChange={(e) => {
                        setContent(e.target.value);
                        if (!isBookOpen) {
                          setIsBookOpen(true);
                        }
                      }}
                      placeholder="Click or start typing to open full archival book pages..."
                      className="w-full min-h-[300px] sm:min-h-[360px] bg-transparent outline-none p-1 sm:p-2 text-sm sm:text-base leading-[32px] resize-none transition-all placeholder:text-stone-400/80 dark:placeholder:text-stone-600 notebook-paper-ruled font-mono cursor-pointer"
                    />
                  </div>

                  {/* Notebook Bottom Page Stamp */}
                  <div className="pt-3 mt-2 border-t border-stone-200 dark:border-stone-800/80 flex items-center justify-between text-[10px] font-mono text-stone-400 select-none">
                    <span className="tracking-widest uppercase">RITUALIS ARCHIVAL FIELD LOG // CODEX VI</span>
                    <span className="tabular-nums font-numeric">{stats.words} words • {stats.chars} characters</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Gratitude & Tags */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-[#121218] rounded-2xl border border-stone-200/80 dark:border-[#272732] p-4 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-500 dark:text-[#9090A0] uppercase tracking-wider block">
                    🌿 Grounded Gratitudes
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!gratitude.trim()) {
                        setGratitude("1. \n2. \n3. ");
                      } else {
                        setGratitude((prev) => prev + "\n- ");
                      }
                    }}
                    className="text-[10px] font-bold text-[#EA580C] dark:text-[#F59E0B] hover:underline"
                  >
                    + 3 Bullets
                  </button>
                </div>
                <textarea
                  value={gratitude}
                  onChange={(e) => setGratitude(e.target.value)}
                  placeholder="1. Quiet moment before dawn&#10;2. Meaningful challenge overcome&#10;3. Physical strength & clarity"
                  className="w-full min-h-[105px] rounded-xl border border-stone-200/80 dark:border-[#272732] bg-[#FAF8F5] dark:bg-[#14151D] notebook-paper-ruled p-3 text-xs sm:text-sm text-stone-800 dark:text-stone-200 outline-none focus:ring-2 focus:ring-orange-500/20 transition-all resize-none placeholder:text-stone-400 font-mono"
                />
              </div>

              <div className="bg-white dark:bg-[#121218] rounded-2xl border border-stone-200/80 dark:border-[#272732] p-4 shadow-xs space-y-2.5">
                <span className="text-xs font-bold text-stone-500 dark:text-[#9090A0] uppercase tracking-wider block">
                  🏷️ Field Tags
                </span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddTag())}
                    placeholder="e.g. deepwork, stoic, milestone"
                    className="flex-1 rounded-xl border border-stone-200 dark:border-[#272732] bg-stone-50 dark:bg-[#1A1A22] px-3 py-1.5 text-xs outline-none focus:border-[#EA580C] font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 transition-transform"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-orange-500/10 text-[#EA580C] dark:text-[#F59E0B] text-[11px] font-bold border border-orange-500/20 font-mono"
                    >
                      #{t}
                      <button onClick={() => handleRemoveTag(t)} className="hover:text-orange-400">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Save CTA */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-3 bg-gradient-to-r from-[#EA580C] to-[#C2410C] hover:brightness-110 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-orange-600/25 transition-all active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Etching reflection...</span>
                  </>
                ) : saveStatus === "saved" ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Reflection Etched in Field Book!</span>
                  </>
                ) : (
                  <>
                    <span>Etch Journal Reflection</span>
                  </>
                )}
              </button>

              {entries.some((e) => e.date === selectedDate) && (
                <button
                  onClick={() => handleDeleteEntry(selectedDate)}
                  className="p-3 rounded-xl border border-stone-200 dark:border-[#272732] text-stone-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                  title="Delete this entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* RIGHT 4 COLS: ARCHIVE */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-[#121218] rounded-2xl border border-stone-200/80 dark:border-[#272732] p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold font-heading">Past Reflections</h3>
                <span className="text-xs text-stone-400 font-semibold">{filteredEntries.length} found</span>
              </div>

              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reflections..."
                  className="w-full rounded-xl border border-stone-200 dark:border-[#272732] bg-stone-50 dark:bg-[#1A1A22] pl-8 pr-3 py-2 text-xs outline-none focus:border-[#EA580C] font-mono"
                />
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>

              {/* Mood Filter */}
              <div className="flex gap-1 overflow-x-auto pb-1 custom-scrollbar">
                <button
                  onClick={() => setMoodFilter("all")}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap ${
                    moodFilter === "all"
                      ? "bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white shadow-xs"
                      : "bg-stone-100 dark:bg-[#1A1A22] text-stone-500 dark:text-[#9090A0]"
                  }`}
                >
                  All
                </button>
                {MOODS.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setMoodFilter(m.key)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap flex items-center gap-1 ${
                      moodFilter === m.key
                        ? "bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white shadow-xs"
                        : "bg-stone-100 dark:bg-[#1A1A22] text-stone-500"
                    }`}
                  >
                    <span>{m.emoji}</span>
                  </button>
                ))}
              </div>

              {/* Entry List */}
              <div className="space-y-2 max-h-[480px] overflow-y-auto custom-scrollbar pr-1">
                {filteredEntries.length === 0 ? (
                  <p className="text-center text-xs text-stone-400 py-8">No reflections matching criteria.</p>
                ) : (
                  filteredEntries.map((e) => {
                    const moodItem = getMoodInfo(e.mood);
                    const isSelected = selectedDate === e.date;
                    const dateObj = new Date(e.date + "T00:00:00");
                    const dateLabel = dateObj.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      weekday: "short",
                    });

                    return (
                      <div
                        key={e.id}
                        onClick={() => setSelectedDate(e.date)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? "bg-orange-500/10 border-[#EA580C]/50 shadow-xs"
                            : "bg-stone-50/50 dark:bg-[#1A1A22]/40 border-stone-100 dark:border-[#272732] hover:border-stone-200 dark:hover:border-[#383848]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-stone-800 dark:text-stone-200">
                            {dateLabel}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {moodItem && (
                              <span className="text-[10px] font-semibold text-stone-400 dark:text-[#9090A0]">
                                {moodItem.label}
                              </span>
                            )}
                            <span className="text-sm" title={moodItem?.label || "Reflection"}>
                              {moodItem?.emoji || "📝"}
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-stone-500 dark:text-[#9090A0] line-clamp-2 leading-relaxed font-mono">
                          {e.content || "Empty reflection"}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ━━━━━ FULL-PAGE OPEN BOOK SPREAD VIEW (TRIGGERS ON TYPING) ━━━━━ */}
      {isBookOpen && (
        <div className="fixed inset-0 z-50 bg-[#07080B]/95 backdrop-blur-xl text-stone-100 flex flex-col p-2.5 sm:p-5 lg:p-7 overflow-y-auto animate-fadeIn custom-scrollbar">
          
          {/* Atmospheric Desk Top Bar */}
          <div className="max-w-6xl w-full mx-auto flex items-center justify-between pb-3 mb-3 border-b border-[#23262D] flex-wrap gap-2.5">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C] animate-pulse" />
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#F59E0B]" />
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#F59E0B]">
                  CODEX RITUALIS // OPEN FOLIO
                </span>
                <span className="hidden sm:inline text-stone-500 text-xs">•</span>
                <span className="hidden sm:inline font-mono text-xs text-stone-300 font-semibold">{formattedDateString}</span>
              </div>
            </div>

            {/* Telemetry & Action Buttons */}
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <div className="hidden md:flex items-center gap-2 text-xs font-mono text-stone-400 tabular-nums">
                <span>{stats.words} words</span>
                <span>•</span>
                <span>{stats.readTime}m read</span>
                <span>•</span>
                <span className={saveStatus === "saved" ? "text-emerald-400 font-bold" : "text-stone-400"}>
                  {saving ? "Etching in ink..." : saveStatus === "saved" ? "Etched in ink ✓" : "Draft preserved"}
                </span>
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#C2410C] hover:brightness-110 active:scale-95 text-xs font-bold text-white shadow-md shadow-orange-600/30 transition-all flex items-center gap-1.5"
              >
                {saving ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : saveStatus === "saved" ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                ) : null}
                <span>{saving ? "Etching..." : saveStatus === "saved" ? "Etched!" : "Etch Entry"}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsBookOpen(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14161C] border border-[#2B2F38] text-xs font-bold text-stone-300 hover:text-white hover:border-stone-500 transition-colors"
                title="Close Book Spread (or press Esc)"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Close Book (Esc)</span>
              </button>
            </div>
          </div>

          {/* Mobile Page Selector (Shown only on small screens < md) */}
          <div className="md:hidden max-w-6xl w-full mx-auto flex items-center justify-center mb-3">
            <div className="flex items-center bg-[#14151D] p-1 rounded-xl border border-[#272734] text-xs font-bold">
              <button
                type="button"
                onClick={() => setMobileBookPage("left")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  mobileBookPage === "left" ? "bg-[#252636] text-[#F59E0B] shadow-xs" : "text-stone-400"
                }`}
              >
                📖 Folio Overview & State
              </button>
              <button
                type="button"
                onClick={() => setMobileBookPage("right")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  mobileBookPage === "right" ? "bg-[#252636] text-[#EA580C] shadow-xs" : "text-stone-400"
                }`}
              >
                ✍️ Lined Writing Sheet
              </button>
            </div>
          </div>

          {/* Centered Hardcover Open Book Spread */}
          <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col my-auto py-1 sm:py-2">
            <div className="relative flex-1 flex flex-col rounded-2xl sm:rounded-3xl border-4 sm:border-8 border-[#26170E] dark:border-[#1A110B] bg-[#26170E] dark:bg-[#1A110B] shadow-[0_25px_70px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.06)] p-1.5 sm:p-2.5">
              
              {/* Physical Terracotta Silk Bookmark Ribbon hanging from center spine */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-5 sm:w-6 h-14 bg-gradient-to-b from-[#EA580C] via-[#C2410C] to-[#9A3412] shadow-xl flex items-end justify-center pb-1.5 rounded-b-xs">
                <div className="w-2 h-2 border-b-2 border-r-2 border-amber-200/95 rotate-45" />
              </div>

              {/* Facing Two-Page Book Spread Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 flex-1 rounded-xl sm:rounded-2xl overflow-hidden relative shadow-inner bg-[#FAF7F2] dark:bg-[#13141C] text-stone-900 dark:text-stone-100">
                
                {/* Center Spine Crease / Gutter Shadow (Desktop) */}
                <div className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-10 pointer-events-none z-20 bg-gradient-to-r from-black/15 via-black/35 to-black/15 dark:from-black/40 dark:via-black/75 dark:to-black/40" />
                <div className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] pointer-events-none z-20 bg-black/40 dark:bg-black/80" />

                {/* ════════ LEFT PAGE (VERSO) ════════ */}
                <div
                  className={`p-5 sm:p-7 md:pr-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-stone-300/70 dark:border-stone-800 bg-[#FAF7F2] dark:bg-[#12131A] relative ${
                    mobileBookPage === "left" ? "flex" : "hidden md:flex"
                  }`}
                >
                  <div className="space-y-4">
                    {/* Header: Vintage Book Stamp */}
                    <div className="flex items-center justify-between pb-3 border-b border-stone-300/80 dark:border-stone-800 font-mono text-[11px] text-stone-500 dark:text-stone-400 select-none">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#EA580C]" />
                        <span className="font-bold tracking-widest text-[#EA580C] uppercase">FOLIO VERSO</span>
                      </div>
                      <div className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                        {formattedDateString}
                      </div>
                    </div>

                    {/* 1. Visceral State Selector */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-stone-500 dark:text-stone-400">
                          CURRENT STATE // MOOD
                        </span>
                        {mood && (
                          <span className="text-[11px] font-bold text-[#EA580C] dark:text-[#F59E0B]">
                            {getMoodInfo(mood)?.emoji} {getMoodInfo(mood)?.label}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {MOODS.map((m) => {
                          const isSelected = normalizeMood(mood) === m.key;
                          return (
                            <button
                              key={m.key}
                              type="button"
                              onClick={() => setMood(m.key)}
                              className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-center transition-all ${
                                isSelected
                                  ? `${m.bg} shadow-xs scale-102 font-bold`
                                  : "border-stone-200 dark:border-[#272732] hover:bg-stone-100/70 dark:hover:bg-[#1B1B24] text-stone-600 dark:text-stone-400"
                              }`}
                            >
                              <span className="text-xl">{m.emoji}</span>
                              <span className="text-[10px]">{m.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. Prompt of the Day */}
                    <div className="bg-stone-100/80 dark:bg-[#181923] border border-orange-500/25 rounded-xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#EA580C] dark:text-[#F59E0B] flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Prompt of the Day
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              const promptText = `\n\n**${WRITING_PROMPTS[promptIndex]}**\n> `;
                              setContent((prev) => prev + promptText);
                            }}
                            className="px-2 py-0.5 text-[10px] font-bold bg-[#EA580C]/15 hover:bg-[#EA580C]/25 text-[#EA580C] dark:text-[#F59E0B] rounded transition-colors"
                          >
                            Insert to Page ✍️
                          </button>
                          <button
                            type="button"
                            onClick={() => setPromptIndex((prev) => (prev + 1) % WRITING_PROMPTS.length)}
                            className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                            title="Next prompt"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs font-medium text-stone-700 dark:text-stone-300 leading-relaxed font-sans">
                        {WRITING_PROMPTS[promptIndex]}
                      </p>
                    </div>

                    {/* 3. Grounded Gratitudes */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-stone-500 dark:text-stone-400">
                          🌿 GROUNDED GRATITUDES
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (!gratitude.trim()) {
                              setGratitude("1. \n2. \n3. ");
                            } else {
                              setGratitude((prev) => prev + "\n- ");
                            }
                          }}
                          className="text-[10px] font-bold text-[#EA580C] dark:text-[#F59E0B] hover:underline"
                        >
                          + 3 Bullets
                        </button>
                      </div>
                      <textarea
                        value={gratitude}
                        onChange={(e) => setGratitude(e.target.value)}
                        placeholder="1. Quiet moment before dawn&#10;2. Meaningful challenge overcome&#10;3. Physical strength & clarity"
                        className="w-full min-h-[90px] rounded-xl border border-stone-200/80 dark:border-[#272732] bg-[#FAF8F5] dark:bg-[#14151D] notebook-paper-ruled p-2.5 text-xs text-stone-800 dark:text-stone-200 outline-none focus:ring-1 focus:ring-orange-500/30 resize-none font-mono"
                      />
                    </div>

                    {/* 4. Field Tags */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-stone-500 dark:text-stone-400 block">
                        🏷️ FIELD TAGS
                      </span>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddTag())}
                          placeholder="tag and press Enter..."
                          className="flex-1 rounded-lg border border-stone-200 dark:border-[#272732] bg-white dark:bg-[#181923] px-2.5 py-1 text-xs outline-none focus:border-[#EA580C] font-mono"
                        />
                        <button
                          type="button"
                          onClick={handleAddTag}
                          className="px-3 py-1 bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white rounded-lg text-xs font-bold active:scale-95 transition-transform"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1 pt-1 max-h-16 overflow-y-auto custom-scrollbar">
                        {tags.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-500/10 text-[#EA580C] dark:text-[#F59E0B] text-[10px] font-bold border border-orange-500/20 font-mono"
                          >
                            #{t}
                            <button onClick={() => handleRemoveTag(t)} className="hover:text-orange-400">×</button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Left Page Stamp */}
                  <div className="pt-3 mt-4 border-t border-stone-200 dark:border-stone-800/80 flex items-center justify-between text-[10px] font-mono text-stone-400 select-none">
                    <span>FOLIO • VERSO [LEFT]</span>
                    <span>ENTRY #{String(entries.length + 1).padStart(3, "0")}</span>
                  </div>
                </div>

                {/* ════════ RIGHT PAGE (RECTO) ════════ */}
                <div
                  className={`p-5 sm:p-7 sm:pl-8 flex flex-col bg-[#FCFAF7] dark:bg-[#14151D] relative ${
                    mobileBookPage === "right" ? "flex" : "hidden md:flex"
                  }`}
                >
                  {/* Header: Vintage Header & Formatting Tools */}
                  <div className="flex items-center justify-between pb-3 mb-2 border-b border-stone-300 dark:border-stone-700/60 font-mono text-[10px] sm:text-xs text-stone-500 dark:text-stone-400 select-none">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#EA580C] uppercase tracking-widest">FOLIO RECTO:</span>
                      <span className="font-semibold underline underline-offset-4 decoration-stone-300 dark:decoration-stone-700">
                        {formattedDateString}
                      </span>
                    </div>

                    {/* Quick Formatting Toolbar (Bold, Italic, List, Quote) */}
                    <div className="flex items-center gap-1 bg-stone-200/60 dark:bg-[#1C1D28] px-1.5 py-0.5 rounded-lg border border-stone-300/50 dark:border-stone-800">
                      <button
                        type="button"
                        onClick={() => insertFormatting("**", "**")}
                        className="p-1 rounded hover:bg-stone-300/60 dark:hover:bg-[#2A2B3A] text-stone-600 dark:text-stone-300 transition-colors"
                        title="Bold (**text**)"
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting("*", "*")}
                        className="p-1 rounded hover:bg-stone-300/60 dark:hover:bg-[#2A2B3A] text-stone-600 dark:text-stone-300 transition-colors"
                        title="Italic (*text*)"
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting("- ")}
                        className="p-1 rounded hover:bg-stone-300/60 dark:hover:bg-[#2A2B3A] text-stone-600 dark:text-stone-300 transition-colors"
                        title="List (- item)"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting("> ")}
                        className="p-1 rounded hover:bg-stone-300/60 dark:hover:bg-[#2A2B3A] text-stone-600 dark:text-stone-300 transition-colors"
                        title="Blockquote (> quote)"
                      >
                        <Quote className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="hidden sm:flex items-center gap-1.5 text-stone-400">
                      <span className="font-bold text-[#F59E0B]">RULED PAPER</span>
                    </div>
                  </div>

                  {/* Ruled Notebook Paper with Crimson Red Margin Line */}
                  <div className="relative flex-1 flex flex-col border-l-2 border-[#EA580C]/40 dark:border-[#EA580C]/30 pl-3 sm:pl-5">
                    <textarea
                      ref={bookContentRef}
                      autoFocus
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Record what happened today. What went well? What raw truth must be faced?"
                      className="w-full flex-1 bg-transparent outline-none p-1 text-sm sm:text-base leading-[32px] resize-none font-mono text-stone-900 dark:text-stone-100 placeholder:text-stone-400/80 dark:placeholder:text-stone-600 notebook-paper-ruled"
                    />
                  </div>

                  {/* Right Page Footer */}
                  <div className="pt-3 mt-2 border-t border-stone-200 dark:border-stone-800/80 flex items-center justify-between text-[10px] font-mono text-stone-400 select-none">
                    <span className="tracking-widest uppercase">FOLIO • RECTO [RIGHT]</span>
                    <span className="tabular-nums font-numeric">{stats.words} words • {stats.chars} characters</span>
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
