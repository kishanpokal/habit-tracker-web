"use client";

import { useAuth } from "@/context/AuthContext";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import TopNav from "@/components/TopNav";
import JournalHero from "@/components/journal/JournalHero";
import JournalWorkspace from "@/components/journal/JournalWorkspace";
import JournalSidebar from "@/components/journal/JournalSidebar";
import ZenBookModal from "@/components/journal/ZenBookModal";
import {
  DAILY_WORD_GOAL,
  FontMode,
  JournalEntry,
  PaperMode,
  WRITING_PROMPTS,
  addDays,
  getToday,
  normalizeMood,
} from "@/components/journal/types";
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
  const [isInkCuring, setIsInkCuring] = useState(false);
  const [showCodexStamp, setShowCodexStamp] = useState(false);
  const [stampPulseKey, setStampPulseKey] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);

  // 3-Minute Writing Sprint Timer
  const [sprintSeconds, setSprintSeconds] = useState(180);
  const [sprintRunning, setSprintRunning] = useState(false);

  // Open Book Fullscreen Spread
  const [isBookOpen, setIsBookOpen] = useState(false);

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const bookContentRef = useRef<HTMLTextAreaElement>(null);
  const stampTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const today = useMemo(getToday, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setSoundActive(codexAudio.isEnabled());
      const savedPaper = localStorage.getItem("codex_paper_mode") as PaperMode | null;
      if (savedPaper) setPaperMode(savedPaper);
      const savedFont = localStorage.getItem("codex_font_mode") as FontMode | null;
      if (savedFont) setFontMode(savedFont);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    return () => {
      if (stampTimerRef.current) clearTimeout(stampTimerRef.current);
      if (inkTimerRef.current) clearTimeout(inkTimerRef.current);
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    };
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
  }, [selectedDate, entries]);

  const handleSave = useCallback(async () => {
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
      setStampPulseKey((k) => k + 1);

      if (stampTimerRef.current) clearTimeout(stampTimerRef.current);
      if (inkTimerRef.current) clearTimeout(inkTimerRef.current);
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);

      // Show dramatic stamp animation for 3 full seconds
      stampTimerRef.current = setTimeout(() => {
        setShowCodexStamp(false);
      }, 3000);

      inkTimerRef.current = setTimeout(() => {
        setIsInkCuring(false);
      }, 1600);

      statusTimerRef.current = setTimeout(() => {
        setSaveStatus("idle");
      }, 3400);
    } catch (err) {
      console.error(err);
      setSaveStatus("error");
      setIsInkCuring(false);
    } finally {
      setSaving(false);
    }
  }, [user, selectedDate, mood, content, gratitude, tags, isBookmarked, paperMode, fontMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isBookOpen) {
        setIsBookOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBookOpen, handleSave]);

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

  const stats = useMemo(() => {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    const chars = content.length;
    const readTime = Math.max(1, Math.ceil(words / 200));
    const goalPct = Math.min(100, Math.round((words / DAILY_WORD_GOAL) * 100));
    return { words, chars, readTime, goalPct };
  }, [content]);

  const totalWordsAllTime = useMemo(
    () =>
      entries.reduce(
        (sum, e) => sum + (e.content?.trim() ? e.content.trim().split(/\s+/).length : 0),
        0
      ),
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#E54837]/25 border-t-[#E54837] dark:border-[#FF5C4A]/25 dark:border-t-[#FF5C4A] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] lg:pl-64 transition-colors relative overflow-x-hidden">
      {/* Ambient Canvas Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-40 dark:opacity-25 bg-[radial-gradient(ellipse_75%_50%_at_55%_-15%,rgba(229,72,55,0.16),rgba(217,155,38,0.08)_45%,transparent_75%)]"
      />

      <TopNav />

      <main className="relative z-10 pt-18 lg:pt-8 pb-32 lg:pb-14 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto space-y-5">
        <JournalHero
          selectedDate={selectedDate}
          today={today}
          formattedDateString={formattedDateString}
          entriesCount={entries.length}
          totalWordsAllTime={totalWordsAllTime}
          streakDays={streakDays}
          soundActive={soundActive}
          last30Days={last30Days}
          entryWordMap={entryWordMap}
          onToggleSound={() => setSoundActive(codexAudio.toggle())}
          onOpenZenBook={() => setIsBookOpen(true)}
          onSelectDate={(d) => {
            setSelectedDate(d);
            codexAudio.playPageTurn();
          }}
          onFlipDay={flipPage}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <JournalWorkspace
            selectedDate={selectedDate}
            mood={mood}
            content={content}
            gratitude={gratitude}
            tags={tags}
            tagInput={tagInput}
            isBookmarked={isBookmarked}
            saving={saving}
            saveStatus={saveStatus}
            hasExistingEntry={entries.some((e) => e.date === selectedDate)}
            promptIndex={promptIndex}
            paperMode={paperMode}
            fontMode={fontMode}
            sprintSeconds={sprintSeconds}
            sprintRunning={sprintRunning}
            isInkCuring={isInkCuring}
            showCodexStamp={showCodexStamp}
            stampPulseKey={stampPulseKey}
            stats={stats}
            contentRef={contentRef}
            onSelectMood={(mKey) => {
              setMood(mKey);
              codexAudio.playWaxSeal();
            }}
            onChangeContent={(val) => {
              setContent(val);
              codexAudio.playTypingSound(fontMode === "typewriter" ? "typewriter" : "pen");
            }}
            onChangeGratitude={(val) => {
              setGratitude(val);
              codexAudio.playTypingSound(fontMode === "typewriter" ? "typewriter" : "pen");
            }}
            onChangeTagInput={setTagInput}
            onAddTag={handleAddTag}
            onRemoveTag={(t) => setTags(tags.filter((item) => item !== t))}
            onToggleBookmark={() => {
              setIsBookmarked(!isBookmarked);
              codexAudio.playWaxSeal();
            }}
            onInsertFormatting={insertFormatting}
            onInsertPrompt={handleInsertPrompt}
            onShufflePrompt={() => {
              setPromptIndex((prev) => (prev + 1) % WRITING_PROMPTS.length);
              codexAudio.playPageTurn();
            }}
            onApplyTemplate={applyGuidedTemplate}
            onChangeFontMode={(f) => {
              setFontMode(f);
              localStorage.setItem("codex_font_mode", f);
            }}
            onCyclePaperMode={() => {
              const modes: PaperMode[] = ["ruled", "dotgrid", "grid", "blank"];
              const next = modes[(modes.indexOf(paperMode) + 1) % modes.length];
              setPaperMode(next);
              localStorage.setItem("codex_paper_mode", next);
            }}
            onToggleSprint={() => {
              if (sprintSeconds === 0) setSprintSeconds(180);
              setSprintRunning(!sprintRunning);
            }}
            onQuickFillGratitude={() => {
              if (!gratitude.trim()) {
                setGratitude(
                  "1. A calm moment today\n2. Someone who helped me\n3. Progress I made"
                );
              } else {
                setGratitude((prev) => prev + "\n- ");
              }
              codexAudio.playPenScratch();
            }}
            onSave={handleSave}
            onDelete={() => handleDeleteEntry(selectedDate)}
            onDismissStamp={() => setShowCodexStamp(false)}
          />

          <JournalSidebar
            moodStats={moodStats}
            entriesCount={entries.length}
            filteredEntries={filteredEntries}
            selectedDate={selectedDate}
            searchQuery={searchQuery}
            moodFilter={moodFilter}
            onSearchChange={setSearchQuery}
            onMoodFilterChange={setMoodFilter}
            onSelectEntry={(date) => {
              setSelectedDate(date);
              codexAudio.playPageTurn();
            }}
          />
        </div>
      </main>

      <ZenBookModal
        isOpen={isBookOpen}
        selectedDate={selectedDate}
        formattedDateString={formattedDateString}
        entriesCount={entries.length}
        mood={mood}
        content={content}
        gratitude={gratitude}
        paperMode={paperMode}
        fontMode={fontMode}
        saving={saving}
        saveStatus={saveStatus}
        isFlipping={isFlipping}
        isInkCuring={isInkCuring}
        showCodexStamp={showCodexStamp}
        stampPulseKey={stampPulseKey}
        stats={stats}
        bookContentRef={bookContentRef}
        onClose={() => setIsBookOpen(false)}
        onSave={handleSave}
        onSelectMood={(mKey) => {
          setMood(mKey);
          codexAudio.playWaxSeal();
        }}
        onChangeContent={(val) => {
          setContent(val);
          codexAudio.playTypingSound(fontMode === "typewriter" ? "typewriter" : "pen");
        }}
        onChangeGratitude={setGratitude}
        onFlipPage={flipPage}
        onDismissStamp={() => setShowCodexStamp(false)}
      />
    </div>
  );
}
