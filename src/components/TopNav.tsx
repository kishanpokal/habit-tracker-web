"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  BarChart3,
  Award,
  BookOpen,
  Timer,
  Target,
  User,
  Settings,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  ListChecks,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import RitualisLogo from "@/components/RitualisLogo";

export default function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => setShowMore(false), [pathname]);

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/login");
  };

  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  const userInitial = (user?.displayName?.charAt(0) || user?.email?.charAt(0) || "U").toUpperCase();
  const displayName = user?.displayName || user?.email?.split("@")[0] || "Account";

  const primaryNav = [
    { name: "Today's Habits", short: "Today", href: "/dashboard", icon: LayoutDashboard },
    { name: "Manage Habits", short: "Habits", href: "/habits", icon: ListChecks },
    { name: "Focus Timer", short: "Focus", href: "/focus", icon: Timer },
  ];

  const growthNav = [
    { name: "Analytics", short: "Stats", href: "/analytics", icon: BarChart3 },
    { name: "Daily Journal", short: "Journal", href: "/journal", icon: BookOpen },
    { name: "Goals", short: "Goals", href: "/goals", icon: Target },
    { name: "Badges", short: "Badges", href: "/badges", icon: Award },
    { name: "Manifest", short: "Manifest", href: "/manifest", icon: Sparkles },
  ];

  const allNav = [
    ...primaryNav,
    ...growthNav,
    { name: "Profile", short: "Profile", href: "/profile", icon: User },
    { name: "Settings", short: "Settings", href: "/settings", icon: Settings },
  ];

  const bottomBarItems = [
    { name: "Today", short: "Today", href: "/dashboard", icon: LayoutDashboard },
    { name: "Habits", short: "Habits", href: "/habits", icon: ListChecks },
    { name: "Stats", short: "Stats", href: "/analytics", icon: BarChart3 },
    { name: "Journal", short: "Journal", href: "/journal", icon: BookOpen },
  ];

  const moreItems = allNav.filter(
    (item) => !bottomBarItems.some((b) => b.href === item.href)
  );

  return (
    <>
      {/* ━━━━━ DESKTOP LEFT NAVIGATION RAIL (lg+) ━━━━━ */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 z-40 flex-col bg-white/95 dark:bg-[#111114]/95 backdrop-blur-xl border-r border-[#E2DFD7] dark:border-[#24242A]">
        {/* Brand Header */}
        <div className="px-5 pt-6 pb-5 border-b border-[#E2DFD7]/70 dark:border-[#24242A]/70 flex items-center justify-between">
          <Link href="/dashboard" className="group flex items-center">
            <RitualisLogo size="sm" animated={false} />
          </Link>
          {mounted && (
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl bg-[#F5F4F0] dark:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA] border border-[#E2DFD7] dark:border-[#24242A] transition-colors"
              title={resolvedTheme === "dark" ? "Switch to Warm Stone" : "Switch to Obsidian Black"}
            >
              {resolvedTheme === "dark" ? (
                <Sun className="w-4 h-4 text-[#FBBF24]" />
              ) : (
                <Moon className="w-4 h-4 text-[#141416]" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6 custom-scrollbar">
          {/* Daily Practice */}
          <div>
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A] dark:text-[#71717A]">
              Daily Practice
            </p>
            <nav className="space-y-1">
              {primaryNav.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? "bg-[#141416] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] shadow-sm shadow-black/15"
                        : "text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F5F4F0] dark:hover:bg-[#1A1A20] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </span>
                    {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Growth & Reflection */}
          <div>
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A] dark:text-[#71717A]">
              Progress &amp; Mind
            </p>
            <nav className="space-y-1">
              {growthNav.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? "bg-[#E54837]/12 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/20 dark:border-[#FF5C4A]/25"
                        : "text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F5F4F0] dark:hover:bg-[#1A1A20] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Account & Settings Dock */}
        <div className="p-3.5 border-t border-[#E2DFD7]/70 dark:border-[#24242A]/70 space-y-2 bg-[#FAF9F6] dark:bg-[#09090B]/50">
          <div className="grid grid-cols-2 gap-1.5">
            <Link
              href="/profile"
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-[11px] font-bold border transition-colors ${
                pathname === "/profile"
                  ? "bg-[#E54837]/10 border-[#E54837]/30 text-[#E54837] dark:text-[#FF5C4A]"
                  : "bg-white dark:bg-[#111114] border-[#E2DFD7] dark:border-[#24242A] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </Link>
            <Link
              href="/settings"
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-[11px] font-bold border transition-colors ${
                pathname === "/settings"
                  ? "bg-[#E54837]/10 border-[#E54837]/30 text-[#E54837] dark:text-[#FF5C4A]"
                  : "bg-white dark:bg-[#111114] border-[#E2DFD7] dark:border-[#24242A] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A]">
            <Link href="/profile" className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#E54837] to-[#D99B26] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {userInitial}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA] truncate">
                  {displayName}
                </p>
                <p className="text-[10px] text-[#71717A] truncate">Daily Sanctuary</p>
              </div>
            </Link>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-2 rounded-xl text-[#71717A] hover:text-[#EA580C] hover:bg-[#F5F4F0] dark:hover:bg-[#1A1A20] transition-colors flex-shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ━━━━━ MOBILE TOP BAR (< lg) ━━━━━ */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-[#F5F4F0]/92 dark:bg-[#09090B]/92 backdrop-blur-xl border-b border-[#E2DFD7] dark:border-[#24242A]">
        <div className="px-4 h-14 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center">
            <RitualisLogo size="sm" animated={false} />
          </Link>

          <div className="flex items-center gap-2">
            {mounted && (
              <button
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="p-2 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-[#52525B] dark:text-[#A1A1AA]"
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="w-4 h-4 text-[#FBBF24]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#141416]" />
                )}
              </button>
            )}
            <Link
              href="/profile"
              className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#E54837] to-[#D99B26] flex items-center justify-center text-white text-xs font-bold"
            >
              {userInitial}
            </Link>
          </div>
        </div>
      </header>

      {/* ━━━━━ MOBILE BOTTOM BAR (< lg) ━━━━━ */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F5F4F0]/95 dark:bg-[#09090B]/95 backdrop-blur-2xl border-t border-[#E2DFD7] dark:border-[#24242A] safe-bottom">
        <div className="flex items-center justify-around h-15 px-2 max-w-md mx-auto">
          {bottomBarItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 w-14 h-12 rounded-xl transition-all active:scale-90 ${
                  isActive
                    ? "text-[#E54837] dark:text-[#FF5C4A] font-bold"
                    : "text-[#71717A] dark:text-[#A1A1AA] font-medium"
                }`}
              >
                <div
                  className={`p-1 rounded-lg transition-all ${
                    isActive ? "bg-[#E54837]/12 dark:bg-[#FF5C4A]/15" : ""
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] tracking-tight leading-none">{item.short}</span>
              </Link>
            );
          })}

          <button
            onClick={() => setShowMore(!showMore)}
            className={`flex flex-col items-center justify-center gap-1 w-14 h-12 rounded-xl transition-all active:scale-90 ${
              showMore || moreItems.some((i) => pathname === i.href)
                ? "text-[#E54837] dark:text-[#FF5C4A] font-bold"
                : "text-[#71717A] dark:text-[#A1A1AA] font-medium"
            }`}
          >
            <div className={`p-1 rounded-lg transition-all ${showMore ? "bg-[#E54837]/12 dark:bg-[#FF5C4A]/15" : ""}`}>
              <Menu className="w-4 h-4" />
            </div>
            <span className="text-[10px] tracking-tight leading-none">More</span>
          </button>
        </div>
      </nav>

      {/* ━━━━━ MOBILE MORE SHEET ━━━━━ */}
      {showMore && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setShowMore(false)}
          />
          <div className="lg:hidden fixed bottom-18 left-3 right-3 z-50 bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] shadow-2xl p-2 space-y-1">
            <div className="px-3 py-2 flex items-center justify-between border-b border-[#E2DFD7] dark:border-[#24242A] mb-1">
              <span className="text-xs font-bold text-[#71717A] uppercase tracking-wider">Explore</span>
              <button
                onClick={() => setShowMore(false)}
                className="p-1 rounded-lg text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {moreItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setShowMore(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? "bg-[#E54837]/12 text-[#E54837] dark:text-[#FF5C4A]"
                      : "text-[#141416] dark:text-[#FAFAFA] hover:bg-[#F5F4F0] dark:hover:bg-[#1A1A20]"
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />
                  <span>{item.name}</span>
                </Link>
              );
            })}

            <div className="h-px bg-[#E2DFD7] dark:bg-[#24242A] my-1" />

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-[#141416] dark:text-[#FAFAFA] hover:text-[#EA580C] hover:bg-[#F5F4F0] dark:hover:bg-[#1A1A20] transition-colors"
            >
              <LogOut className="w-4 h-4 text-[#D97706]" />
              <span>Sign Out</span>
            </button>
          </div>
        </>
      )}
    </>
  );
}
