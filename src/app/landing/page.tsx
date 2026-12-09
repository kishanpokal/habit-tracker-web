"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import RitualisLogo from "@/components/RitualisLogo";
import LiveHabitLab from "@/components/landing/LiveHabitLab";
import {
  HERO_CONTENT,
  SUITE_TABS,
  DAILY_LOOP_STEPS,
  CODEX_FEATURE_SPLIT,
  HONEST_FAQ,
  CTA_FOOTER_CONTENT,
} from "@/content/site";
import {
  ArrowRight,
  Check,
  Shield,
  Timer,
  BookOpen,
  BarChart3,
  LayoutDashboard,
  Moon,
  Sun,
  ChevronDown,
  Flame,
} from "lucide-react";

const SUITE_ICONS = {
  today: LayoutDashboard,
  focus: Timer,
  journal: BookOpen,
  analytics: BarChart3,
} as const;

export default function LandingPage() {
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [activeSuiteId, setActiveSuiteId] =
    useState<(typeof SUITE_TABS)[number]["id"]>("today");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleToggleTheme = () => {
    const currentlyDark =
      resolvedTheme === "dark" ||
      (typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark"));
    setTheme(currentlyDark ? "light" : "dark");
  };

  const activeSuite =
    SUITE_TABS.find((t) => t.id === activeSuiteId) || SUITE_TABS[0];
  const SuiteIcon = SUITE_ICONS[activeSuite.id];

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#EEF3F8]/95 dark:bg-[#0E121E]/95 border-b border-[#111524]/14 dark:border-[#F3F6FA]/14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex-shrink-0">
            <RitualisLogo size="sm" />
          </Link>

          <nav
            aria-label="Landing sections"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#4A5568] dark:text-[#98A4BE]"
          >
            <a
              href="#suite-preview"
              className="hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
            >
              Workspace
            </a>
            <a
              href="#daily-loop"
              className="hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
            >
              Method
            </a>
            <a
              href="#faq"
              className="hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label="Toggle color theme"
              className="w-11 h-11 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/25 bg-white dark:bg-[#161B2A] flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] dark:hover:border-[#6B94FF] transition-colors"
            >
              <Sun className="w-4 h-4 text-[#F5B942] hidden dark:block" />
              <Moon className="w-4 h-4 text-[#1E449E] dark:hidden" />
            </button>

            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-sm font-bold shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn min-h-[44px]"
              >
                <span>Open Today</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center px-3 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/25 bg-white dark:bg-[#161B2A] text-xs sm:text-sm font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] dark:hover:border-[#6B94FF] transition-colors min-h-[44px]"
                >
                  Sign in
                </Link>
                <Link
                  href="/register?from=demo"
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn min-h-[44px]"
                >
                  <span className="sm:hidden">Start</span>
                  <span className="hidden sm:inline">{HERO_CONTENT.primaryCtaGuest}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Asymmetric Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-12 lg:pt-12 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-start">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-6 pt-0 sm:pt-1">
              <h1 className="display-hero text-[#111524] dark:text-[#F3F6FA]">
                {HERO_CONTENT.headlineLine1}{" "}
                <span className="text-[#C53024] dark:text-[#F26457]">
                  {HERO_CONTENT.headlineAccent}
                </span>
              </h1>

              <p className="text-sm sm:text-lg text-[#4A5568] dark:text-[#98A4BE] leading-snug sm:leading-relaxed max-w-xl">
                {HERO_CONTENT.lead}
              </p>

              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 sm:gap-3 pt-0.5 sm:pt-1">
                {user ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-sm font-bold shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn min-h-[48px]"
                  >
                    <span>{HERO_CONTENT.primaryCtaAuthed}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    href="/register?from=demo"
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-3 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-sm font-bold shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn min-h-[48px]"
                  >
                    <span className="sm:hidden">Start free</span>
                    <span className="hidden sm:inline">Start free ledger</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}

                <a
                  href="#suite-preview"
                  className="hidden lg:inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#111524]/25 dark:border-[#F3F6FA]/25 bg-white dark:bg-[#161B2A] text-sm font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] dark:hover:border-[#6B94FF] transition-colors min-h-[48px]"
                >
                  <span>{HERO_CONTENT.secondaryCta}</span>
                </a>
                <a
                  href="#live-workbench"
                  className="lg:hidden inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-lg border border-[#111524]/25 dark:border-[#F3F6FA]/25 bg-white dark:bg-[#161B2A] text-sm font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] dark:hover:border-[#6B94FF] transition-colors min-h-[48px]"
                >
                  <span className="sm:hidden">Try live log</span>
                  <span className="hidden sm:inline">Try live workbench</span>
                </a>
              </div>

              {/* Hairline Specification Ledger (Desktop) */}
              <div className="hidden lg:grid pt-4 border-t border-[#111524]/15 dark:border-[#F3F6FA]/14 grid-cols-3 gap-3 text-xs font-mono text-[#111524] dark:text-[#F3F6FA]">
                {HERO_CONTENT.trustStrip.map((spec) => (
                  <div key={spec} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0 mt-0.5" />
                    <span className="leading-snug">{spec}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive Live Workbench Column */}
            <div className="lg:col-span-6 space-y-4">
              <LiveHabitLab />

              {/* Hairline Specification Ledger (Mobile/Tablet below interactive sheet) */}
              <div className="lg:hidden pt-3 border-t border-[#111524]/15 dark:border-[#F3F6FA]/14 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono text-[#111524] dark:text-[#F3F6FA]">
                {HERO_CONTENT.trustStrip.map((spec) => (
                  <div key={spec} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0 mt-0.5" />
                    <span className="leading-snug">{spec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Workspace Suite Preview */}
        <section
          id="suite-preview"
          className="border-t border-[#111524]/14 dark:border-[#F3F6FA]/14 bg-white dark:bg-[#161B2A] py-14 sm:py-16"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-xl space-y-2">
                <h2 className="display-section text-[#111524] dark:text-[#F3F6FA]">
                  One workspace built around your daily log.
                </h2>
                <p className="text-sm sm:text-base text-[#4A5568] dark:text-[#98A4BE]">
                  Check off habits rapidly on desktop or phone, inspect telemetry when you need clarity, and store reflection pages cleanly in one synced notebook.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Workspace suite modules"
                className="flex flex-wrap lg:flex-nowrap gap-2 flex-shrink-0"
              >
                {SUITE_TABS.map((tab) => {
                  const Icon = SUITE_ICONS[tab.id];
                  const active = tab.id === activeSuiteId;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveSuiteId(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold whitespace-nowrap transition-colors min-h-[44px] ${
                        active
                          ? "bg-[#1E449E] border-[#1E449E] text-white dark:bg-[#6B94FF] dark:border-[#6B94FF] dark:text-[#0E121E]"
                          : "bg-[#EEF3F8] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] dark:hover:border-[#6B94FF]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <h3 className="text-2xl sm:text-3xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                  {activeSuite.title}
                </h3>

                <p className="text-sm sm:text-base text-[#4A5568] dark:text-[#98A4BE] leading-relaxed">
                  {activeSuite.summary}
                </p>

                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border border-[#1E449E]/25">
                  <SuiteIcon className="w-3.5 h-3.5" />
                  <span>{activeSuite.telemetryLabel}</span>
                </div>

                <ul className="space-y-2.5 pt-2">
                  {activeSuite.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-sm text-[#111524] dark:text-[#F3F6FA]"
                    >
                      <Check className="w-4 h-4 text-[#C53024] dark:text-[#F26457] flex-shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2">
                  <Link
                    href={user ? activeSuite.route : "/register?from=demo"}
                    className="inline-flex items-center gap-2 min-h-[44px] text-sm font-bold text-[#1E449E] dark:text-[#6B94FF] hover:text-[#C53024] dark:hover:text-[#F26457] transition-colors"
                  >
                    <span>
                      {user ? `Open ${activeSuite.label}` : `Explore ${activeSuite.label}`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Flattened Specimen Panel (1px divider sheet inside main section) */}
              <div className="lg:col-span-6 lg:border-l border-t lg:border-t-0 border-[#111524]/15 dark:border-[#F3F6FA]/14 pt-6 lg:pt-0 lg:pl-8 space-y-4">
                <div className="flex items-center justify-between border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 pb-3">
                  <span className="font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
                    {activeSuite.route}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#C53024] dark:text-[#F26457]">
                    SPECIMEN
                  </span>
                </div>

                {activeSuite.id === "today" && (
                  <div className="divide-y divide-[#111524]/12 dark:divide-[#F3F6FA]/12">
                    {[
                      { label: "Morning · Stretch & Mobility", state: "Stamped", tone: "done" },
                      { label: "Anytime · Hydrate 6 / 8 glasses", state: "+1 Step", tone: "active" },
                      { label: "Evening · Reading Journal", state: "Shield Ready", tone: "shield" },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <span className="text-sm font-semibold">{row.label}</span>
                        <span
                          className={`font-mono text-xs font-bold px-2.5 py-1 rounded whitespace-nowrap flex-shrink-0 ${
                            row.tone === "done"
                              ? "bg-[#C53024] text-white dark:bg-[#F26457] dark:text-[#0E121E]"
                              : row.tone === "active"
                              ? "bg-[#1E449E] text-white dark:bg-[#6B94FF] dark:text-[#0E121E]"
                              : "bg-[#FEF3C7] text-[#B45309] dark:bg-[#F5B942]/20 dark:text-[#F5B942]"
                          }`}
                        >
                          {row.state}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeSuite.id === "focus" && (
                  <div className="space-y-4 py-2 text-center">
                    <div className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#1E449E] dark:text-[#6B94FF]">
                      <Timer className="w-4 h-4" />
                      <span>LINKED TO: Deep Coding Practice</span>
                    </div>
                    <div className="text-5xl font-display font-extrabold font-numeric text-[#111524] dark:text-[#F3F6FA]">
                      25:00
                    </div>
                    <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                      <div className="p-2 rounded bg-[#C53024] text-white font-bold">Focus 25m</div>
                      <div className="p-2 rounded bg-white dark:bg-[#161B2A]">Short 5m</div>
                      <div className="p-2 rounded bg-white dark:bg-[#161B2A]">Long 15m</div>
                    </div>
                  </div>
                )}

                {activeSuite.id === "journal" && (
                  <div className="space-y-3 notebook-paper-ruled rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 p-4 bg-white dark:bg-[#161B2A]">
                    <div className="flex items-center justify-between font-mono text-xs text-[#4A5568] dark:text-[#98A4BE]">
                      <span>Codex Sheet · Ruled Paper</span>
                      <span>Source Serif 4</span>
                    </div>
                    <p className="font-serif italic text-base text-[#111524] dark:text-[#F3F6FA] leading-relaxed">
                      Stopped multitasking between tabs after lunch. Twenty minutes on paper kept the afternoon routine steady.
                    </p>
                  </div>
                )}

                {activeSuite.id === "analytics" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-7 gap-1.5">
                      {[85, 100, 72, 94, 88, 64, 96].map((val, i) => (
                        <div key={i} className="space-y-1 text-center">
                          <div className="h-20 rounded bg-white dark:bg-[#161B2A] flex items-end p-1 border border-[#111524]/10 dark:border-[#F3F6FA]/10">
                            <div
                              className="w-full rounded-sm bg-[#1E449E] dark:bg-[#6B94FF]"
                              style={{ height: `${val}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                            D{i + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between font-mono text-xs text-[#4A5568] dark:text-[#98A4BE]">
                      <span>7-day sample pattern</span>
                      <span className="text-[#C53024] dark:text-[#F26457] font-bold">CSV / PDF Export</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Anti-Guilt Daily Loop */}
        <section
          id="daily-loop"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8"
        >
          <div className="max-w-xl space-y-2">
            <h2 className="display-section text-[#111524] dark:text-[#F3F6FA]">
              Built to keep consistency alive past week two.
            </h2>
            <p className="text-sm sm:text-base text-[#4A5568] dark:text-[#98A4BE]">
              Real routines bend around travel, deadlines, and sleep. Every screen in Ritualis follows a four-step loop with zero guilt resets.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#111524]/16 dark:border-[#F3F6FA]/14 rounded-xl bg-white dark:bg-[#161B2A] divide-y sm:divide-y-0 sm:divide-x divide-[#111524]/12 dark:divide-[#F3F6FA]/12 sm:[&>*:nth-child(n+3)]:border-t lg:[&>*:nth-child(n+3)]:border-t-0 overflow-hidden">
            {DAILY_LOOP_STEPS.map((item) => (
              <div key={item.step} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-extrabold text-[#C53024] dark:text-[#F26457]">
                      {item.step}
                    </span>
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#EEF3F8] dark:bg-[#0E121E] text-[#1E449E] dark:text-[#6B94FF]">
                      {item.metric}
                    </span>
                  </div>
                  <h3 className="text-lg font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4A5568] dark:text-[#98A4BE] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Complementary Split & Honest FAQ */}
        <section
          id="faq"
          className="border-t border-[#111524]/14 dark:border-[#F3F6FA]/14 bg-white dark:bg-[#161B2A] py-14 sm:py-16"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="display-section text-[#111524] dark:text-[#F3F6FA]">
                {CODEX_FEATURE_SPLIT.title}
              </h2>
              <p className="text-sm sm:text-base text-[#4A5568] dark:text-[#98A4BE] leading-relaxed">
                {CODEX_FEATURE_SPLIT.lead}
              </p>

              <div className="space-y-3 pt-2">
                <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 space-y-1">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1E449E] dark:text-[#6B94FF]">
                    <Flame className="w-4 h-4" />
                    <span>{CODEX_FEATURE_SPLIT.leftTitle}</span>
                  </div>
                  <p className="text-sm text-[#4A5568] dark:text-[#98A4BE]">
                    {CODEX_FEATURE_SPLIT.leftSummary}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 space-y-1">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#C53024] dark:text-[#F26457]">
                    <Shield className="w-4 h-4" />
                    <span>{CODEX_FEATURE_SPLIT.rightTitle}</span>
                  </div>
                  <p className="text-sm text-[#4A5568] dark:text-[#98A4BE]">
                    {CODEX_FEATURE_SPLIT.rightSummary}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {HONEST_FAQ.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.question}
                    className="rounded-xl border border-[#111524]/16 dark:border-[#F3F6FA]/16 bg-[#F7FAFD] dark:bg-[#0E121E] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-[#111524] dark:text-[#F3F6FA] min-h-[52px]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#C53024]" : "text-[#4A5568]"
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                          className="px-5 pb-4 text-sm text-[#4A5568] dark:text-[#98A4BE] leading-relaxed border-t border-[#111524]/10 dark:border-[#F3F6FA]/10 pt-3"
                        >
                          {faq.answer}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Grounded End-Plate CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="rounded-xl border border-[#111524]/25 dark:border-[#F3F6FA]/25 bg-white dark:bg-[#161B2A] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="display-section text-[#111524] dark:text-[#F3F6FA]">
                {CTA_FOOTER_CONTENT.headline}
              </h2>
              <p className="text-sm sm:text-base text-[#4A5568] dark:text-[#98A4BE]">
                {CTA_FOOTER_CONTENT.subcopy}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <Link
                href={user ? "/dashboard" : "/register?from=demo"}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-sm font-bold shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn min-h-[48px]"
              >
                <span>
                  {user
                    ? CTA_FOOTER_CONTENT.ctaPrimaryAuthed
                    : "Launch your ledger"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!user && (
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-5 py-3 rounded-lg border border-[#111524]/25 dark:border-[#F3F6FA]/25 bg-[#F7FAFD] dark:bg-[#0E121E] text-sm font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] dark:hover:border-[#6B94FF] transition-colors min-h-[48px]"
                >
                  {CTA_FOOTER_CONTENT.ctaSecondary}
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#111524]/14 dark:border-[#F3F6FA]/14 bg-white dark:bg-[#161B2A]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
          <RitualisLogo size="sm" />
          <div className="flex items-center gap-3">
            <a
              href="#live-workbench"
              className="px-2 py-2.5 min-h-[44px] inline-flex items-center hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
            >
              Live Demo
            </a>
            <Link
              href="/login"
              className="px-2 py-2.5 min-h-[44px] inline-flex items-center hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-2 py-2.5 min-h-[44px] inline-flex items-center hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
            >
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
