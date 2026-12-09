"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import RitualisLogo from "./RitualisLogo";
import CommandPalette from "./CommandPalette";
import { FIRESTORE_RULES_SNIPPET } from "@/lib/firestoreError";
import { NAV_GROUPS, NAV_ITEMS, MOBILE_PRIMARY_HREFS } from "@/content/navigation";
import {
  LayoutDashboard,
  Timer,
  BookOpen,
  BarChart3,
  Target,
  Award,
  Compass,
  SlidersHorizontal,
  User,
  Settings,
  LogOut,
  Moon,
  Sun,
  MoreHorizontal,
  Search,
  X,
  ShieldAlert,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";

const ROUTE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "/dashboard": LayoutDashboard,
  "/focus": Timer,
  "/journal": BookOpen,
  "/analytics": BarChart3,
  "/goals": Target,
  "/badges": Award,
  "/manifest": Compass,
  "/habits": SlidersHorizontal,
  "/profile": User,
  "/settings": Settings,
};

const G_CHORD_MAP: Record<string, string> = {
  d: "/dashboard",
  f: "/focus",
  j: "/journal",
  a: "/analytics",
  g: "/goals",
  b: "/badges",
  m: "/manifest",
  h: "/habits",
  p: "/profile",
  s: "/settings",
};

const TEXT_INPUT_TYPES = new Set([
  "text",
  "email",
  "password",
  "search",
  "url",
  "tel",
  "number",
  "date",
  "time",
  "",
]);

function isTextEditable(el: HTMLElement | null): boolean {
  if (!el) return false;
  if (el.tagName === "TEXTAREA" || el.isContentEditable) return true;
  if (el.tagName === "INPUT") {
    const type = ((el as HTMLInputElement).type || "text").toLowerCase();
    return TEXT_INPUT_TYPES.has(type);
  }
  return false;
}

export default function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, permissionError, dismissPermissionError } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [rulesCopied, setRulesCopied] = useState(false);
  const chordArmedRef = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
    if (typeof navigator !== "undefined") {
      setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent));
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
        return;
      }

      if (e.key === "Escape" && moreOpen) {
        setMoreOpen(false);
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        isTextEditable(target) ||
        target?.tagName === "SELECT" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (chordArmedRef.current && Date.now() - chordArmedRef.current < 900) {
        const dest = G_CHORD_MAP[key];
        chordArmedRef.current = null;
        if (dest) {
          e.preventDefault();
          router.push(dest);
        }
        return;
      }

      if (key === "g") {
        chordArmedRef.current = Date.now();
      } else {
        chordArmedRef.current = null;
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    // Restrict mobile dock hide to actual text-entry focus (excluding range/checkbox/select)
    const onFocusIn = (e: FocusEvent) => {
      if (isTextEditable(e.target as HTMLElement | null)) {
        setKeyboardOpen(true);
      }
    };
    const onFocusOut = () => {
      setTimeout(() => {
        if (!isTextEditable(document.activeElement as HTMLElement | null)) {
          setKeyboardOpen(false);
        }
      }, 80);
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, [router, moreOpen]);

  const handleToggleTheme = () => {
    const currentlyDark =
      resolvedTheme === "dark" ||
      (typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark"));
    setTheme(currentlyDark ? "light" : "dark");
  };

  const handleLogout = async () => {
    router.replace("/login");
    await signOut(auth);
  };

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(FIRESTORE_RULES_SNIPPET);
      setRulesCopied(true);
      setTimeout(() => setRulesCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const userName = user?.displayName || user?.email?.split("@")[0] || "Practitioner";
  const initial = userName.charAt(0).toUpperCase();

  const mobilePrimaryItems = MOBILE_PRIMARY_HREFS.map((href) =>
    NAV_ITEMS.find((n) => n.href === href)
  ).filter((x): x is (typeof NAV_ITEMS)[number] => Boolean(x));

  const mobileOverflowItems = NAV_ITEMS.filter(
    (item) => !(MOBILE_PRIMARY_HREFS as readonly string[]).includes(item.href)
  );

  const isMoreActive = mobileOverflowItems.some((item) => pathname === item.href);

  return (
    <>
      {/* Desktop Studio Sidebar */}
      <aside className="hidden lg:flex flex-col fixed top-0 left-0 bottom-0 w-64 bg-white dark:bg-[#161B2A] border-r border-[#111524]/15 dark:border-[#F3F6FA]/14 z-40">
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#111524]/12 dark:border-[#F3F6FA]/12">
          <Link
            href="/"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E449E] rounded-lg"
          >
            <RitualisLogo size="sm" />
          </Link>
          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded border border-[#1E449E]/30 bg-[#E9EFFC] text-[#1E449E] dark:border-[#6B94FF]/35 dark:bg-[#6B94FF]/15 dark:text-[#6B94FF]">
            LOG
          </span>
        </div>

        {/* Quick Command Trigger */}
        <div className="px-3 pt-3 pb-1">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#EEF3F8] dark:bg-[#0E121E] text-xs font-medium text-[#4A5568] dark:text-[#98A4BE] hover:border-[#1E449E]/50 hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors min-h-[40px]"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-[#1E449E] dark:text-[#6B94FF]" />
              <span>Quick jump</span>
            </span>
            <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#111524] dark:text-[#F3F6FA]">
              {mounted && isMac ? "⌘ K" : "Ctrl K"}
            </kbd>
          </button>
        </div>

        {/* 3-Tier Categorized Navigation */}
        <nav
          aria-label="Workspace navigation"
          className="flex-1 overflow-y-auto px-3 py-3 space-y-5 custom-scrollbar"
        >
          {NAV_GROUPS.map((group) => {
            const items = NAV_ITEMS.filter((n) => n.group === group.id);
            return (
              <div key={group.id} className="space-y-1">
                <div className="px-2.5 text-[11px] font-mono font-semibold text-[#4A5568] dark:text-[#98A4BE]">
                  {group.label}
                </div>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = ROUTE_ICONS[item.href] || LayoutDashboard;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center justify-between px-2.5 py-2.5 rounded-lg text-[13px] font-semibold transition-colors min-h-[40px] ${
                          active
                            ? "bg-[#C53024] text-white shadow-[2px_2px_0px_#111524] dark:bg-[#F26457] dark:text-[#0E121E] dark:shadow-[2px_2px_0px_#06080F]"
                            : "text-[#111524]/80 dark:text-[#F3F6FA]/85 hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437]"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon
                            className={`w-4 h-4 flex-shrink-0 ${
                              active
                                ? "text-white dark:text-[#0E121E]"
                                : "text-[#1E449E] dark:text-[#6B94FF]"
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Footer Controls */}
        <div className="p-3 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 space-y-2.5 bg-[#F7FAFD] dark:bg-[#121726]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label="Toggle color theme"
              className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 text-xs font-semibold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E]/50 dark:hover:border-[#6B94FF]/50 transition-colors min-h-[40px]"
            >
              <Sun className="w-3.5 h-3.5 text-[#F5B942] hidden dark:block" />
              <span className="hidden dark:inline">Daylight Paper</span>
              <Moon className="w-3.5 h-3.5 text-[#1E449E] dark:hidden" />
              <span className="dark:hidden">Dark Inkwell</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/12 dark:border-[#F3F6FA]/12">
            <Link
              href="/profile"
              className="flex items-center gap-2.5 min-w-0 flex-1 py-1 hover:opacity-85 transition-opacity"
            >
              <div className="w-8 h-8 rounded-lg bg-[#1E449E] dark:bg-[#6B94FF] text-white dark:text-[#0E121E] flex items-center justify-center font-display font-bold text-sm flex-shrink-0">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                  {userName}
                </p>
                <p className="text-[11px] font-mono text-[#4A5568] dark:text-[#98A4BE] truncate">
                  {user?.email || "Studio account"}
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="w-10 h-10 rounded-lg flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE] hover:text-[#C53024] dark:hover:text-[#F26457] hover:bg-[#FDECEB] dark:hover:bg-[#F26457]/15 transition-colors flex-shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Header with Standalone PWA top safe-area inset */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 pt-[env(safe-area-inset-top)] bg-[#EEF3F8]/95 dark:bg-[#0E121E]/95 border-b border-[#111524]/14 dark:border-[#F3F6FA]/14">
        <div className="h-14 px-3.5 flex items-center justify-between">
          <Link href="/">
            <RitualisLogo size="sm" />
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command menu"
              className="w-11 h-11 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label="Toggle color theme"
              className="w-11 h-11 rounded-lg bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] transition-colors"
            >
              <Sun className="w-4 h-4 text-[#F5B942] hidden dark:block" />
              <Moon className="w-4 h-4 text-[#1E449E] dark:hidden" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Overflow Sheet */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            key="more-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden fixed inset-0 z-50 bg-[#111524]/50 dark:bg-[#06080F]/75 flex items-end"
            role="dialog"
            aria-modal="true"
            aria-label="More workspace routes"
            onClick={() => setMoreOpen(false)}
          >
            <motion.div
              key="more-sheet-panel"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full rounded-t-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/20 p-4 space-y-3 max-h-[82vh] overflow-y-auto safe-bottom"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12">
                <span className="font-display font-bold text-base text-[#111524] dark:text-[#F3F6FA]">
                  All Studio Sections
                </span>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close menu"
                  className="w-11 h-11 rounded-lg flex items-center justify-center border border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#111524] dark:text-[#F3F6FA] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {mobileOverflowItems.map((item) => {
                  const Icon = ROUTE_ICONS[item.href] || LayoutDashboard;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border min-h-[48px] text-sm font-semibold transition-colors ${
                        active
                          ? "bg-[#C53024] border-[#C53024] text-white dark:bg-[#F26457] dark:border-[#F26457] dark:text-[#0E121E]"
                          : "bg-[#EEF3F8] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#111524] dark:text-[#F3F6FA]"
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                    {userName}
                  </p>
                  <p className="text-xs font-mono text-[#4A5568] dark:text-[#98A4BE] truncate">
                    {user?.email || ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#C53024]/40 bg-[#FDECEB] text-[#C53024] dark:bg-[#F26457]/15 dark:text-[#F26457] text-xs font-bold min-h-[44px]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Primary 4 + More Thumb Dock */}
      {!keyboardOpen && (
        <nav
          aria-label="Mobile workspace dock"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[#161B2A] border-t border-[#111524]/20 dark:border-[#F3F6FA]/18 px-2 pt-1.5 safe-bottom"
        >
          <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
            {mobilePrimaryItems.map((item) => {
              const Icon = ROUTE_ICONS[item.href] || LayoutDashboard;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-lg min-h-[48px] px-1 transition-colors ${
                    active
                      ? "bg-[#C53024] text-white dark:bg-[#F26457] dark:text-[#0E121E]"
                      : "text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[11px] font-bold leading-none">
                    {item.shortLabel}
                  </span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg min-h-[48px] px-1 transition-colors ${
                isMoreActive || moreOpen
                  ? "bg-[#1E449E] text-white dark:bg-[#6B94FF] dark:text-[#0E121E]"
                  : "text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
              }`}
            >
              <MoreHorizontal className="w-4 h-4" />
              <span className="text-[11px] font-bold leading-none">More</span>
            </button>
          </div>
        </nav>
      )}

      {user && permissionError && (
        <div
          role="alert"
          className="fixed bottom-20 lg:bottom-5 right-4 left-4 sm:left-auto z-40 max-w-md rounded-xl border-2 border-[#B45309]/50 dark:border-[#F5B942]/50 bg-white dark:bg-[#161B2A] p-4 shadow-[4px_4px_0px_#111524]"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#FEF3C7] dark:bg-[#F5B942]/15 text-[#B45309] dark:text-[#F5B942] border border-[#B45309]/30 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA]">
                  Firestore Permission Blocked
                </p>
                <button
                  type="button"
                  onClick={dismissPermissionError}
                  aria-label="Dismiss Firestore alert"
                  className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 rounded-lg flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] leading-relaxed">
                Publish <code className="font-mono text-[11px]">firestore.rules</code> in Firebase Console so authenticated reads and writes succeed.
              </p>
              <div className="flex items-center gap-2 flex-wrap pt-1">
                <button
                  type="button"
                  onClick={handleCopyRules}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#121726] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] min-h-[44px]"
                >
                  {rulesCopied ? <Check className="w-3.5 h-3.5 text-[#1E449E] dark:text-[#6B94FF]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{rulesCopied ? "Copied Rules" : "Copy Rules"}</span>
                </button>
                <a
                  href={`https://console.firebase.google.com/project/${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "habit-tracker-71c95"}/firestore/rules`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#C53024] dark:bg-[#F26457] text-white dark:text-[#0E121E] text-xs font-bold min-h-[44px]"
                >
                  <span>Open Console</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  );
}
