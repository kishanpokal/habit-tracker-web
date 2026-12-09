"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { NAV_ITEMS } from "@/content/navigation";
import {
  Search,
  X,
  ArrowRight,
  Sun,
  Moon,
  Plus,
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
  Home,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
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

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const isDark = mounted && resolvedTheme === "dark";

  const commands = useMemo(() => {
    const routeEntries = NAV_ITEMS.map((item) => ({
      id: `route:${item.href}`,
      title: item.label,
      subtitle: item.description,
      badge: item.shortcut || "Route",
      icon: ICON_MAP[item.href] || LayoutDashboard,
      run: () => {
        router.push(item.href);
        onClose();
      },
    }));

    const actionEntries = [
      {
        id: "action:new-habit",
        title: "Create New Habit",
        subtitle: "Open Today board and start a new daily habit",
        badge: "N",
        icon: Plus,
        run: () => {
          if (pathname !== "/dashboard") {
            router.push("/dashboard?new=1");
          } else {
            window.dispatchEvent(new CustomEvent("ritualis:new-habit"));
          }
          onClose();
        },
      },
      {
        id: "action:toggle-theme",
        title: isDark ? "Switch to Daylight Paper Theme" : "Switch to Dark Inkwell Theme",
        subtitle: "Toggle between Studio Paper and Dark Inkwell appearance",
        badge: "Theme",
        icon: isDark ? Sun : Moon,
        run: () => {
          setTheme(isDark ? "light" : "dark");
          onClose();
        },
      },
      {
        id: "route:home",
        title: "Public Home & Interactive Demo",
        subtitle: "Return to the Ritualis front page workbench",
        badge: "Home",
        icon: Home,
        run: () => {
          router.push("/");
          onClose();
        },
      },
    ];

    const all = [...actionEntries, ...routeEntries];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.badge.toLowerCase().includes(q)
    );
  }, [query, router, pathname, isDark, setTheme, onClose]);

  useEffect(() => {
    if (activeIndex >= commands.length) {
      setActiveIndex(0);
    }
  }, [commands.length, activeIndex]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (commands.length ? (prev + 1) % commands.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          commands.length ? (prev - 1 + commands.length) % commands.length : 0
        );
      } else if (e.key === "Enter" && commands[activeIndex]) {
        e.preventDefault();
        commands[activeIndex].run();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, commands, activeIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[100] bg-[#111524]/45 dark:bg-[#06080F]/70 flex items-start justify-center pt-[10vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          onClick={onClose}
        >
          <motion.div
            key="cmd-sheet"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-xl rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/25 dark:border-[#F3F6FA]/25 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[#111524]/15 dark:border-[#F3F6FA]/14">
              <Search className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Jump to workspace page, switch theme, or create habit..."
                aria-label="Search commands and routes"
                className="flex-1 bg-transparent text-base sm:text-sm text-[#111524] dark:text-[#F3F6FA] placeholder-[#4A5568] dark:placeholder-[#98A4BE] outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[56vh] overflow-y-auto divide-y divide-[#111524]/8 dark:divide-[#F3F6FA]/8 custom-scrollbar">
              {commands.length === 0 ? (
                <div className="py-10 px-4 text-center text-sm text-[#4A5568] dark:text-[#98A4BE]">
                  No matching command found.
                </div>
              ) : (
                commands.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={cmd.run}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors min-h-[52px] ${
                        isSelected
                          ? "bg-[#E9EFFC] dark:bg-[#1D2437]"
                          : "hover:bg-[#F7FAFD] dark:hover:bg-[#121726]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${
                            isSelected
                              ? "bg-[#C53024] border-[#C53024] text-white dark:bg-[#F26457] dark:border-[#F26457] dark:text-[#0E121E]"
                              : "bg-[#EEF3F8] border-[#111524]/15 text-[#1E449E] dark:bg-[#0E121E] dark:border-[#F3F6FA]/15 dark:text-[#6B94FF]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                            {cmd.title}
                          </p>
                          <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] truncate">
                            {cmd.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE]">
                          {cmd.badge}
                        </span>
                        {isSelected && (
                          <ArrowRight className="w-3.5 h-3.5 text-[#C53024] dark:text-[#F26457]" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 bg-[#F7FAFD] dark:bg-[#121726] border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between text-[11px] font-mono text-[#4A5568] dark:text-[#98A4BE]">
              <span>Up/Down to select · Enter to open</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
