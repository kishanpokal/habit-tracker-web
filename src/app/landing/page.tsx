"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  Check,
  Flame,
  ShieldCheck,
  Sun,
  Moon,
  Sunset,
  BookOpen,
  Timer,
  Volume2,
  VolumeX,
  CalendarDays,
} from "lucide-react";
import RitualisLogo from "@/components/RitualisLogo";
import LiveHabitLab from "@/components/landing/LiveHabitLab";
import { soundFX } from "@/lib/soundEffects";
import { useAuth } from "@/context/AuthContext";

// Deterministic 18-week sample heatmap for the product preview card
const SAMPLE_HEATMAP = Array.from({ length: 18 }, (_, week) =>
  Array.from({ length: 7 }, (_, day) => {
    const idx = week * 7 + day;
    if (idx === 45 || idx === 88) return 4; // Streak Shield used
    if ((idx * 7 + 3) % 11 === 0) return 0; // Missed
    if ((idx * 3 + 1) % 5 === 0) return 2; // Partial
    return 3; // Full green day
  })
);

export default function LandingPage() {
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isMuted, setIsMuted] = useState(soundFX.getMuted());

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleSound = () => {
    const next = soundFX.toggleMute();
    setIsMuted(next);
    if (!next) soundFX.playClick();
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] overflow-x-hidden transition-colors">
      {/* ━━━━━ TOP NAVIGATION BAR ━━━━━ */}
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? "bg-[#F5F4F0]/92 dark:bg-[#09090B]/92 backdrop-blur-xl border-b border-[#E2DFD7] dark:border-[#24242A]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <RitualisLogo size="sm" animated={false} />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-bold text-[#52525B] dark:text-[#A1A1AA]">
            <a href="#preview" className="hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors">
              Live Board
            </a>
            <a href="#daily-loop" className="hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors">
              Features
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {mounted && (
              <button
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
                className="p-2 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors"
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="w-4 h-4 text-[#FBBF24]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#141416]" />
                )}
              </button>
            )}

            <button
              onClick={toggleSound}
              aria-label="Toggle sound"
              className="p-2 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#E54837] dark:hover:text-[#FF5C4A] transition-colors"
              title={isMuted ? "Unmute sound effects" : "Mute sound effects"}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />}
            </button>

            {user ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] text-xs font-bold shadow-sm hover:opacity-90 transition-all flex items-center gap-1.5"
              >
                <span>Open Today</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3 py-2 rounded-xl text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] text-xs font-bold shadow-sm hover:opacity-90 transition-all"
                >
                  Start Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ━━━━━ ASYMMETRIC SPLIT HERO WITH LIVE APP BOARD ━━━━━ */}
      <section id="preview" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Clear Editorial Pitch */}
          <div className="lg:col-span-5 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 border border-[#E54837]/20 text-[11px] font-bold text-[#E54837] dark:text-[#FF5C4A]">
              <Flame className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C] fill-current" />
              <span>Designed to bring you back every day</span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold font-display tracking-tight leading-[1.06] text-[#141416] dark:text-[#FAFAFA]">
              Make checking in the best part of your day.
            </h1>

            <p className="text-base sm:text-lg text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
              See your 14-day habit chains at a glance, tap to check off routines, protect busy days with Streak Shields, and reflect in a calm paper journal.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                href={user ? "/dashboard" : "/register"}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white text-sm font-bold shadow-lg shadow-black/15 hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span>{user ? "Go to Today's Board" : "Create Free Habit Board"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!user && (
                <Link
                  href="/login"
                  className="px-6 py-3.5 rounded-2xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-[#141416] dark:text-[#FAFAFA] text-sm font-bold hover:border-[#E54837]/40 transition-all text-center"
                >
                  Sign In
                </Link>
              )}
            </div>

            {/* Grounded Feature Checklist */}
            <div className="pt-3 grid grid-cols-3 gap-3 border-t border-[#E2DFD7] dark:border-[#24242A]">
              <div>
                <p className="text-base font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">14-Day</p>
                <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">Chain per habit</p>
              </div>
              <div>
                <p className="text-base font-extrabold font-display text-[#D99B26] dark:text-[#F5B942]">2 / wk</p>
                <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">Streak shields</p>
              </div>
              <div>
                <p className="text-base font-extrabold font-display text-[#D97706] dark:text-[#FBBF24]">Free</p>
                <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">Synced everywhere</p>
              </div>
            </div>
          </div>

          {/* Right: Live Interactive App Board */}
          <div className="lg:col-span-7">
            <LiveHabitLab />
          </div>
        </div>
      </section>

      {/* ━━━━━ VISUAL PRODUCT SHOWCASE (HEATMAP + ROUTINE TIMELINE) ━━━━━ */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-t border-[#E2DFD7] dark:border-[#24242A]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Showcase 1: Living Heatmap + Streak Shields */}
          <div className="rounded-3xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E54837] dark:text-[#FF5C4A]">
                  <CalendarDays className="w-4 h-4" />
                  <span>Visual Consistency Grid</span>
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#D99B26]/10 text-[#D99B26] dark:text-[#F5B942]">
                  Never Miss Twice
                </span>
              </div>
              <h2 className="text-2xl font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
                Don&apos;t break your daily chain.
              </h2>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] mt-1.5 leading-relaxed">
                Every day you show up lights up another vermilion square. Have an unavoidable travel or sick day? Tap a champagne Streak Shield so your streak stays intact.
              </p>
            </div>

            {/* Real Visual Heatmap Preview */}
            <div className="p-4 rounded-2xl bg-[#F5F4F0] dark:bg-[#09090B] border border-[#E2DFD7] dark:border-[#24242A] overflow-x-auto">
              <div className="flex gap-1.5 min-w-max">
                {SAMPLE_HEATMAP.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1.5">
                    {week.map((val, dIdx) => (
                      <div
                        key={dIdx}
                        className={`w-3.5 h-3.5 rounded-[4px] ${
                          val === 3
                            ? "bg-[#E54837] dark:bg-[#FF5C4A]"
                            : val === 2
                            ? "bg-[#E54837]/45 dark:bg-[#FF5C4A]/45"
                            : val === 4
                            ? "bg-[#D99B26]"
                            : "bg-[#E2DFD7] dark:bg-[#1A1A20]"
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-3 text-[10px] font-bold text-[#71717A]">
                <span>18 weeks of momentum</span>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-[3px] bg-[#E54837] dark:bg-[#FF5C4A]" /> Done
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-[3px] bg-[#D99B26]" /> Shielded
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Showcase 2: Routine Timeline + Focus + Journal */}
          <div className="rounded-3xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D97706] dark:text-[#FBBF24]">
                  <Sun className="w-4 h-4" />
                  <span>Structured by Time of Day</span>
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA]">
                  Morning · Noon · Night
                </span>
              </div>
              <h2 className="text-2xl font-extrabold font-display text-[#141416] dark:text-[#FAFAFA]">
                Your whole day, calmly organized.
              </h2>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] mt-1.5 leading-relaxed">
                Stack habits into Morning, Afternoon, and Evening blocks, run a built-in Pomodoro timer, and capture evening reflections in your personal notebook.
              </p>
            </div>

            {/* Visual Timeline Card */}
            <div className="space-y-2.5">
              {[
                { label: "Morning Anchor", progress: "3 / 3 done", pct: 100, icon: <Sun className="w-3.5 h-3.5 text-[#D97706]" />, bar: "bg-[#E54837] dark:bg-[#FF5C4A]" },
                { label: "Afternoon Focus", progress: "1 / 2 done", pct: 50, icon: <Sunset className="w-3.5 h-3.5 text-[#D99B26]" />, bar: "bg-[#D99B26]" },
                { label: "Evening Wind-Down", progress: "Ready tonight", pct: 20, icon: <Moon className="w-3.5 h-3.5 text-[#52525B]" />, bar: "bg-[#D97706]" },
              ].map((block) => (
                <div
                  key={block.label}
                  className="p-3.5 rounded-2xl bg-[#F5F4F0] dark:bg-[#09090B] border border-[#E2DFD7] dark:border-[#24242A]"
                >
                  <div className="flex items-center justify-between text-xs font-bold mb-2">
                    <span className="flex items-center gap-2 text-[#141416] dark:text-[#FAFAFA]">
                      {block.icon}
                      {block.label}
                    </span>
                    <span className="text-[#52525B] dark:text-[#A1A1AA] font-numeric">{block.progress}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E2DFD7] dark:bg-[#1A1A20] overflow-hidden">
                    <div className={`h-full rounded-full ${block.bar}`} style={{ width: `${block.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━ 3-STEP DAILY LOOP ━━━━━ */}
      <section id="daily-loop" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 border-t border-[#E2DFD7] dark:border-[#24242A]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-eyebrow text-[#E54837] dark:text-[#FF5C4A]">The Comeback Loop</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-display mt-1">
              Built for real life, not perfection.
            </h2>
          </div>
          <Link
            href={user ? "/dashboard" : "/register"}
            className="text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] hover:underline flex items-center gap-1"
          >
            <span>Start your board in 30 seconds</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: "01",
              icon: <Check className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />,
              title: "One-Tap Daily Check-Ins",
              desc: "Open Today's Board, tap your morning habits or +/- counters, and watch your 14-day chain fill in immediately.",
            },
            {
              step: "02",
              icon: <Timer className="w-4 h-4 text-[#D99B26] dark:text-[#F5B942]" />,
              title: "Focus Timer & Goal Milestones",
              desc: "Pair habits with deep-work Pomodoro sessions and track long-term milestone checklists without leaving the app.",
            },
            {
              step: "03",
              icon: <BookOpen className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24]" />,
              title: "Evening Journal & Badges",
              desc: "Capture quick mood check-ins on lined paper and unlock 75+ milestone badges as your streaks compound.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-3xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-xl bg-[#F5F4F0] dark:bg-[#09090B] border border-[#E2DFD7] dark:border-[#24242A] flex items-center justify-center">
                  {item.icon}
                </div>
                <span className="text-xs font-black font-numeric text-[#71717A]">{item.step}</span>
              </div>
              <h3 className="text-lg font-bold font-display text-[#141416] dark:text-[#FAFAFA]">{item.title}</h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ━━━━━ COMPACT FOOTER CTA ━━━━━ */}
      <footer className="border-t border-[#E2DFD7] dark:border-[#24242A] bg-white/60 dark:bg-[#111114]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <RitualisLogo size="xs" />
            <span className="text-xs text-[#71717A]">© {new Date().getFullYear()} Ritualis</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={user ? "/dashboard" : "/register"}
              className="px-5 py-2.5 rounded-xl bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] text-xs font-bold hover:opacity-90 transition-all"
            >
              {user ? "Open Dashboard →" : "Get Started Free →"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
