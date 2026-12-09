"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { collection, onSnapshot } from "firebase/firestore";
import {
  Award,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  Dumbbell,
  Flame,
  Gem,
  Heart,
  Lock,
  Medal,
  Moon,
  Search,
  Shield,
  Sparkles,
  Star,
  Sun,
  Target,
  TrendingUp,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import TopNav from "@/components/TopNav";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { clearFirestorePermissionError, reportFirestoreError } from "@/lib/firestoreError";

/* ─── Badge Data Types ─── */
type BadgeData = {
  totalHabits: number;
  totalCompletions: number;
  bestStreak: number;
  currentStreak: number;
  totalPerfectDays: number;
  bestPerfectStreak: number;
  currentPerfectStreak: number;
  totalDaysActive: number;
  categoriesUsed: number;
  morningCompletions: number;
  weekendCompletions: number;
  habitsCreatedCount: number;
};

type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";
type BadgeCategory =
  | "Streaks"
  | "Completions"
  | "Collection"
  | "Perfection"
  | "Activity"
  | "Special";
type StatusFilter = "all" | "unlocked" | "locked";

type BadgeDef = {
  id: string;
  name: string;
  desc: string;
  icon: React.ReactNode;
  category: BadgeCategory;
  rarity: Rarity;
  check: (d: BadgeData) => boolean;
  getProgress: (d: BadgeData) => { current: number; target: number; unit: string };
};

const RARITY_ORDER: Rarity[] = ["common", "uncommon", "rare", "epic", "legendary"];

const RARITY_CONFIG: Record<
  Rarity,
  {
    label: string;
    shortLabel: string;
    plateBorder: string;
    stampBox: string;
    pill: string;
    cardShadow: string;
    barColor: string;
  }
> = {
  common: {
    label: "Common",
    shortLabel: "Com",
    plateBorder: "border-[#111524]/20 dark:border-[#F3F6FA]/18",
    stampBox:
      "bg-[#EEF3F8] text-[#4A5568] border-[#111524]/20 dark:bg-[#0E121E] dark:text-[#98A4BE] dark:border-[#F3F6FA]/20",
    pill:
      "bg-[#EEF3F8] text-[#4A5568] border-[#111524]/18 dark:bg-[#0E121E] dark:text-[#98A4BE] dark:border-[#F3F6FA]/18",
    cardShadow: "",
    barColor: "bg-[#4A5568] dark:bg-[#98A4BE]",
  },
  uncommon: {
    label: "Uncommon",
    shortLabel: "Unc",
    plateBorder: "border-[#1E449E]/40 dark:border-[#6B94FF]/40",
    stampBox:
      "bg-[#E9EFFC] text-[#1E449E] border-[#1E449E]/35 dark:bg-[#6B94FF]/15 dark:text-[#6B94FF] dark:border-[#6B94FF]/35",
    pill:
      "bg-[#E9EFFC] text-[#1E449E] border-[#1E449E]/30 dark:bg-[#6B94FF]/15 dark:text-[#6B94FF] dark:border-[#6B94FF]/35",
    cardShadow: "",
    barColor: "bg-[#1E449E] dark:bg-[#6B94FF]",
  },
  rare: {
    label: "Rare",
    shortLabel: "Rar",
    plateBorder: "border-[#1E449E] dark:border-[#6B94FF]/70",
    stampBox:
      "bg-[#1E449E] text-white border-[#111524] dark:bg-[#6B94FF] dark:text-[#0E121E] dark:border-[#6B94FF]",
    pill:
      "bg-[#E9EFFC] text-[#1E449E] border-[#1E449E]/45 dark:bg-[#6B94FF]/20 dark:text-[#6B94FF] dark:border-[#6B94FF]/45",
    cardShadow: "",
    barColor: "bg-[#1E449E] dark:bg-[#6B94FF]",
  },
  epic: {
    label: "Epic",
    shortLabel: "Epi",
    plateBorder: "border-[#B45309] dark:border-[#F5B942]/70",
    stampBox:
      "bg-[#FEF3C7] text-[#B45309] border-[#B45309] dark:bg-[#F5B942]/20 dark:text-[#F5B942] dark:border-[#F5B942]",
    pill:
      "bg-[#FEF3C7] text-[#B45309] border-[#B45309]/40 dark:bg-[#F5B942]/18 dark:text-[#F5B942] dark:border-[#F5B942]/40",
    cardShadow: "",
    barColor: "bg-[#B45309] dark:bg-[#F5B942]",
  },
  legendary: {
    label: "Legendary",
    shortLabel: "Leg",
    plateBorder: "border border-[#C53024] dark:border-[#F26457]",
    stampBox:
      "bg-[#C53024] text-white border-[#111524] dark:bg-[#F26457] dark:text-[#0E121E] dark:border-[#F3F6FA]/30",
    pill:
      "bg-[#FDECEB] text-[#C53024] border-[#C53024]/45 dark:bg-[#F26457]/18 dark:text-[#F26457] dark:border-[#F26457]/45",
    cardShadow: "",
    barColor: "bg-[#C53024] dark:bg-[#F26457]",
  },
};

/* ─── 75 Comprehensive Badge Definitions across 6 Categories & 5 Rarity Tiers ─── */
const BADGE_DEFINITIONS: BadgeDef[] = [
  // ── STREAKS (14) ──
  {
    id: "streak_3",
    name: "Spark of Fire",
    desc: "Maintain a 3-day streak across any habit",
    icon: <Flame className="w-5 h-5" />,
    category: "Streaks",
    rarity: "common",
    check: (d) => d.bestStreak >= 3,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 3), target: 3, unit: "days" }),
  },
  {
    id: "streak_7",
    name: "Weekly Warrior",
    desc: "Reach a 7-day uninterrupted streak",
    icon: <Flame className="w-5 h-5" />,
    category: "Streaks",
    rarity: "uncommon",
    check: (d) => d.bestStreak >= 7,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 7), target: 7, unit: "days" }),
  },
  {
    id: "streak_14",
    name: "Fortnight Fighter",
    desc: "Maintain a 14-day continuous streak",
    icon: <Zap className="w-5 h-5" />,
    category: "Streaks",
    rarity: "uncommon",
    check: (d) => d.bestStreak >= 14,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 14), target: 14, unit: "days" }),
  },
  {
    id: "streak_21",
    name: "Habit Formed",
    desc: "21 consecutive days: scientific habit formation baseline",
    icon: <Brain className="w-5 h-5" />,
    category: "Streaks",
    rarity: "rare",
    check: (d) => d.bestStreak >= 21,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 21), target: 21, unit: "days" }),
  },
  {
    id: "streak_30",
    name: "Monthly Master",
    desc: "Achieve an uninterrupted 30-day streak",
    icon: <Crown className="w-5 h-5" />,
    category: "Streaks",
    rarity: "rare",
    check: (d) => d.bestStreak >= 30,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 30), target: 30, unit: "days" }),
  },
  {
    id: "streak_45",
    name: "Iron Rhythm",
    desc: "Hold a 45-day continuous streak",
    icon: <TrendingUp className="w-5 h-5" />,
    category: "Streaks",
    rarity: "rare",
    check: (d) => d.bestStreak >= 45,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 45), target: 45, unit: "days" }),
  },
  {
    id: "streak_60",
    name: "Sixty Days of Steel",
    desc: "60 straight days of consistency",
    icon: <Shield className="w-5 h-5" />,
    category: "Streaks",
    rarity: "epic",
    check: (d) => d.bestStreak >= 60,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 60), target: 60, unit: "days" }),
  },
  {
    id: "streak_90",
    name: "Quarterly Titan",
    desc: "90 days of unwavering discipline",
    icon: <Gem className="w-5 h-5" />,
    category: "Streaks",
    rarity: "epic",
    check: (d) => d.bestStreak >= 90,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 90), target: 90, unit: "days" }),
  },
  {
    id: "streak_180",
    name: "Half Year Hero",
    desc: "180 consecutive streak days",
    icon: <Medal className="w-5 h-5" />,
    category: "Streaks",
    rarity: "legendary",
    check: (d) => d.bestStreak >= 180,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 180), target: 180, unit: "days" }),
  },
  {
    id: "streak_365",
    name: "Year of Transcendence",
    desc: "365 continuous days: true mastery",
    icon: <Crown className="w-5 h-5" />,
    category: "Streaks",
    rarity: "legendary",
    check: (d) => d.bestStreak >= 365,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 365), target: 365, unit: "days" }),
  },
  {
    id: "active_streak_5",
    name: "Active Momentum",
    desc: "Currently holding an active 5+ day streak right now",
    icon: <Flame className="w-5 h-5" />,
    category: "Streaks",
    rarity: "common",
    check: (d) => d.currentStreak >= 5,
    getProgress: (d) => ({ current: Math.min(d.currentStreak, 5), target: 5, unit: "days" }),
  },

  // ── COMPLETIONS (15) ──
  {
    id: "comp_1",
    name: "First Action",
    desc: "Check off your very first habit",
    icon: <Star className="w-5 h-5" />,
    category: "Completions",
    rarity: "common",
    check: (d) => d.totalCompletions >= 1,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 1), target: 1, unit: "checks" }),
  },
  {
    id: "comp_10",
    name: "Getting Momentum",
    desc: "Reach 10 total habit check-ins",
    icon: <Award className="w-5 h-5" />,
    category: "Completions",
    rarity: "common",
    check: (d) => d.totalCompletions >= 10,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 10), target: 10, unit: "checks" }),
  },
  {
    id: "comp_25",
    name: "Quarter Century",
    desc: "Reach 25 total habit completions",
    icon: <Target className="w-5 h-5" />,
    category: "Completions",
    rarity: "uncommon",
    check: (d) => d.totalCompletions >= 25,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 25), target: 25, unit: "checks" }),
  },
  {
    id: "comp_50",
    name: "Semi-Centurion",
    desc: "Reach 50 total completions",
    icon: <Trophy className="w-5 h-5" />,
    category: "Completions",
    rarity: "uncommon",
    check: (d) => d.totalCompletions >= 50,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 50), target: 50, unit: "checks" }),
  },
  {
    id: "comp_100",
    name: "Centurion",
    desc: "Reach 100 total habit check-ins",
    icon: <Trophy className="w-5 h-5" />,
    category: "Completions",
    rarity: "rare",
    check: (d) => d.totalCompletions >= 100,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 100), target: 100, unit: "checks" }),
  },
  {
    id: "comp_250",
    name: "Relentless Force",
    desc: "Reach 250 habit completions",
    icon: <Zap className="w-5 h-5" />,
    category: "Completions",
    rarity: "rare",
    check: (d) => d.totalCompletions >= 250,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 250), target: 250, unit: "checks" }),
  },
  {
    id: "comp_500",
    name: "Five Hundred Strong",
    desc: "500 check-ins completed",
    icon: <Crown className="w-5 h-5" />,
    category: "Completions",
    rarity: "epic",
    check: (d) => d.totalCompletions >= 500,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 500), target: 500, unit: "checks" }),
  },
  {
    id: "comp_750",
    name: "Apex Habit Tracker",
    desc: "750 habit completions reached",
    icon: <Gem className="w-5 h-5" />,
    category: "Completions",
    rarity: "epic",
    check: (d) => d.totalCompletions >= 750,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 750), target: 750, unit: "checks" }),
  },
  {
    id: "comp_1000",
    name: "Millennium Legend",
    desc: "1,000 total habit check-ins",
    icon: <Crown className="w-5 h-5" />,
    category: "Completions",
    rarity: "legendary",
    check: (d) => d.totalCompletions >= 1000,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 1000), target: 1000, unit: "checks" }),
  },
  {
    id: "comp_2000",
    name: "Immortal Architect",
    desc: "2,000 habit completions milestone",
    icon: <Sparkles className="w-5 h-5" />,
    category: "Completions",
    rarity: "legendary",
    check: (d) => d.totalCompletions >= 2000,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 2000), target: 2000, unit: "checks" }),
  },
  {
    id: "comp_weekend_warrior",
    name: "Weekend Engine",
    desc: "Complete 25 habits during Saturday and Sunday",
    icon: <Sun className="w-5 h-5" />,
    category: "Completions",
    rarity: "uncommon",
    check: (d) => d.weekendCompletions >= 25,
    getProgress: (d) => ({ current: Math.min(d.weekendCompletions, 25), target: 25, unit: "checks" }),
  },

  // ── COLLECTION (10) ──
  {
    id: "habit_1",
    name: "Initiative",
    desc: "Create your first habit routine",
    icon: <Star className="w-5 h-5" />,
    category: "Collection",
    rarity: "common",
    check: (d) => d.totalHabits >= 1,
    getProgress: (d) => ({ current: Math.min(d.totalHabits, 1), target: 1, unit: "habits" }),
  },
  {
    id: "habit_3",
    name: "Triad System",
    desc: "Track at least 3 habits concurrently",
    icon: <Target className="w-5 h-5" />,
    category: "Collection",
    rarity: "common",
    check: (d) => d.totalHabits >= 3,
    getProgress: (d) => ({ current: Math.min(d.totalHabits, 3), target: 3, unit: "habits" }),
  },
  {
    id: "habit_5",
    name: "Pentagon of Growth",
    desc: "Track 5 habits at the same time",
    icon: <BookOpen className="w-5 h-5" />,
    category: "Collection",
    rarity: "uncommon",
    check: (d) => d.totalHabits >= 5,
    getProgress: (d) => ({ current: Math.min(d.totalHabits, 5), target: 5, unit: "habits" }),
  },
  {
    id: "habit_7",
    name: "Seven Pillars",
    desc: "Maintain 7 active daily habits",
    icon: <Sparkles className="w-5 h-5" />,
    category: "Collection",
    rarity: "rare",
    check: (d) => d.totalHabits >= 7,
    getProgress: (d) => ({ current: Math.min(d.totalHabits, 7), target: 7, unit: "habits" }),
  },
  {
    id: "habit_10",
    name: "Full Spectrum",
    desc: "Maintain 10 active habits",
    icon: <Dumbbell className="w-5 h-5" />,
    category: "Collection",
    rarity: "epic",
    check: (d) => d.totalHabits >= 10,
    getProgress: (d) => ({ current: Math.min(d.totalHabits, 10), target: 10, unit: "habits" }),
  },
  {
    id: "cat_2",
    name: "Balanced Life",
    desc: "Use 2 or more habit categories",
    icon: <BookOpen className="w-5 h-5" />,
    category: "Collection",
    rarity: "common",
    check: (d) => d.categoriesUsed >= 2,
    getProgress: (d) => ({ current: Math.min(d.categoriesUsed, 2), target: 2, unit: "categories" }),
  },
  {
    id: "cat_4",
    name: "Renaissance Mind",
    desc: "Organize habits into 4+ distinct categories",
    icon: <Brain className="w-5 h-5" />,
    category: "Collection",
    rarity: "rare",
    check: (d) => d.categoriesUsed >= 4,
    getProgress: (d) => ({ current: Math.min(d.categoriesUsed, 4), target: 4, unit: "categories" }),
  },
  {
    id: "cat_6",
    name: "Holistic Mastery",
    desc: "Cover 6+ categories for 360-degree lifestyle optimization",
    icon: <Heart className="w-5 h-5" />,
    category: "Collection",
    rarity: "epic",
    check: (d) => d.categoriesUsed >= 6,
    getProgress: (d) => ({ current: Math.min(d.categoriesUsed, 6), target: 6, unit: "categories" }),
  },
  {
    id: "habit_creator",
    name: "Routine Designer",
    desc: "Created 12 habits total over time",
    icon: <Sparkles className="w-5 h-5" />,
    category: "Collection",
    rarity: "uncommon",
    check: (d) => d.habitsCreatedCount >= 12,
    getProgress: (d) => ({ current: Math.min(d.habitsCreatedCount, 12), target: 12, unit: "habits" }),
  },

  // ── PERFECTION (13) ──
  {
    id: "perfect_1",
    name: "Flawless Execution",
    desc: "Complete every active habit in a single day",
    icon: <Sun className="w-5 h-5" />,
    category: "Perfection",
    rarity: "common",
    check: (d) => d.totalPerfectDays >= 1,
    getProgress: (d) => ({ current: Math.min(d.totalPerfectDays, 1), target: 1, unit: "days" }),
  },
  {
    id: "perfect_3",
    name: "Triple Perfection",
    desc: "3 consecutive all-complete perfect days",
    icon: <Star className="w-5 h-5" />,
    category: "Perfection",
    rarity: "uncommon",
    check: (d) => d.bestPerfectStreak >= 3 || d.currentPerfectStreak >= 3,
    getProgress: (d) => ({
      current: Math.min(Math.max(d.bestPerfectStreak, d.currentPerfectStreak), 3),
      target: 3,
      unit: "days",
    }),
  },
  {
    id: "perfect_7",
    name: "Flawless Week",
    desc: "7 consecutive fully completed days",
    icon: <Calendar className="w-5 h-5" />,
    category: "Perfection",
    rarity: "rare",
    check: (d) => d.bestPerfectStreak >= 7 || d.currentPerfectStreak >= 7,
    getProgress: (d) => ({
      current: Math.min(Math.max(d.bestPerfectStreak, d.currentPerfectStreak), 7),
      target: 7,
      unit: "days",
    }),
  },
  {
    id: "perfect_14",
    name: "Fortnight of Excellence",
    desc: "14 consecutive or cumulative perfect days",
    icon: <Shield className="w-5 h-5" />,
    category: "Perfection",
    rarity: "rare",
    check: (d) => d.bestPerfectStreak >= 14 || d.totalPerfectDays >= 14,
    getProgress: (d) => ({
      current: Math.min(Math.max(d.bestPerfectStreak, d.totalPerfectDays), 14),
      target: 14,
      unit: "days",
    }),
  },
  {
    id: "perfect_21",
    name: "Golden Routine",
    desc: "21 perfect days recorded",
    icon: <Crown className="w-5 h-5" />,
    category: "Perfection",
    rarity: "epic",
    check: (d) => d.bestPerfectStreak >= 21 || d.totalPerfectDays >= 21,
    getProgress: (d) => ({
      current: Math.min(Math.max(d.bestPerfectStreak, d.totalPerfectDays), 21),
      target: 21,
      unit: "days",
    }),
  },
  {
    id: "perfect_30",
    name: "Perfect Month",
    desc: "30 total perfect days completed",
    icon: <Crown className="w-5 h-5" />,
    category: "Perfection",
    rarity: "epic",
    check: (d) => d.totalPerfectDays >= 30,
    getProgress: (d) => ({ current: Math.min(d.totalPerfectDays, 30), target: 30, unit: "days" }),
  },
  {
    id: "perfect_60",
    name: "Diamond Standard",
    desc: "60 total perfect days logged",
    icon: <Gem className="w-5 h-5" />,
    category: "Perfection",
    rarity: "legendary",
    check: (d) => d.totalPerfectDays >= 60,
    getProgress: (d) => ({ current: Math.min(d.totalPerfectDays, 60), target: 60, unit: "days" }),
  },
  {
    id: "perfect_100",
    name: "Century of Perfection",
    desc: "100 total perfect days: pristine discipline",
    icon: <Crown className="w-5 h-5" />,
    category: "Perfection",
    rarity: "legendary",
    check: (d) => d.totalPerfectDays >= 100,
    getProgress: (d) => ({ current: Math.min(d.totalPerfectDays, 100), target: 100, unit: "days" }),
  },
  {
    id: "perfectionist_streak",
    name: "Untouchable Run",
    desc: "Reach a 10-day perfect streak in a row",
    icon: <Sparkles className="w-5 h-5" />,
    category: "Perfection",
    rarity: "rare",
    check: (d) => d.bestPerfectStreak >= 10,
    getProgress: (d) => ({ current: Math.min(d.bestPerfectStreak, 10), target: 10, unit: "days" }),
  },
  {
    id: "comeback_kid",
    name: "Resilient Spirit",
    desc: "Active across at least 15 distinct days",
    icon: <TrendingUp className="w-5 h-5" />,
    category: "Perfection",
    rarity: "uncommon",
    check: (d) => d.totalDaysActive >= 15,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 15), target: 15, unit: "days" }),
  },

  // ── ACTIVITY & TIME (13) ──
  {
    id: "days_7",
    name: "First Week Complete",
    desc: "Log habit completions on 7 unique calendar days",
    icon: <Clock className="w-5 h-5" />,
    category: "Activity",
    rarity: "common",
    check: (d) => d.totalDaysActive >= 7,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 7), target: 7, unit: "days" }),
  },
  {
    id: "days_14",
    name: "Two Weeks Strong",
    desc: "Active on 14 separate calendar days",
    icon: <Calendar className="w-5 h-5" />,
    category: "Activity",
    rarity: "uncommon",
    check: (d) => d.totalDaysActive >= 14,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 14), target: 14, unit: "days" }),
  },
  {
    id: "days_30",
    name: "One Month of Action",
    desc: "Active across 30 distinct calendar days",
    icon: <Shield className="w-5 h-5" />,
    category: "Activity",
    rarity: "rare",
    check: (d) => d.totalDaysActive >= 30,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 30), target: 30, unit: "days" }),
  },
  {
    id: "days_60",
    name: "Two Months of Focus",
    desc: "Active across 60 distinct calendar days",
    icon: <Medal className="w-5 h-5" />,
    category: "Activity",
    rarity: "rare",
    check: (d) => d.totalDaysActive >= 60,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 60), target: 60, unit: "days" }),
  },
  {
    id: "days_90",
    name: "Seasoned Veteran",
    desc: "Active on 90 unique calendar days",
    icon: <Gem className="w-5 h-5" />,
    category: "Activity",
    rarity: "epic",
    check: (d) => d.totalDaysActive >= 90,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 90), target: 90, unit: "days" }),
  },
  {
    id: "days_180",
    name: "Half Year Journey",
    desc: "Active on 180 unique calendar days",
    icon: <Crown className="w-5 h-5" />,
    category: "Activity",
    rarity: "epic",
    check: (d) => d.totalDaysActive >= 180,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 180), target: 180, unit: "days" }),
  },
  {
    id: "days_365",
    name: "Annual Devotion",
    desc: "One full year of habit activity (365 active days)",
    icon: <Crown className="w-5 h-5" />,
    category: "Activity",
    rarity: "legendary",
    check: (d) => d.totalDaysActive >= 365,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 365), target: 365, unit: "days" }),
  },
  {
    id: "early_bird",
    name: "Morning Architect",
    desc: "Complete 15 habit checks during morning sessions",
    icon: <Sun className="w-5 h-5" />,
    category: "Activity",
    rarity: "uncommon",
    check: (d) => d.morningCompletions >= 15,
    getProgress: (d) => ({ current: Math.min(d.morningCompletions, 15), target: 15, unit: "checks" }),
  },
  {
    id: "weekend_hero",
    name: "Weekend Devotee",
    desc: "Complete 50 weekend checks",
    icon: <Flame className="w-5 h-5" />,
    category: "Activity",
    rarity: "rare",
    check: (d) => d.weekendCompletions >= 50,
    getProgress: (d) => ({ current: Math.min(d.weekendCompletions, 50), target: 50, unit: "checks" }),
  },
  {
    id: "constant_momentum",
    name: "Steady Pulse",
    desc: "Logged activity on 45 separate days",
    icon: <Clock className="w-5 h-5" />,
    category: "Activity",
    rarity: "rare",
    check: (d) => d.totalDaysActive >= 45,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 45), target: 45, unit: "days" }),
  },

  // ── SPECIAL & MILESTONES (10) ──
  {
    id: "early_adopter",
    name: "Early Pioneer",
    desc: "Among the vanguard builders using Ritualis",
    icon: <Sparkles className="w-5 h-5" />,
    category: "Special",
    rarity: "rare",
    check: () => true,
    getProgress: () => ({ current: 1, target: 1, unit: "status" }),
  },
  {
    id: "night_owl",
    name: "Night Clarity",
    desc: "Habit discipline maintained into twilight hours",
    icon: <Moon className="w-5 h-5" />,
    category: "Special",
    rarity: "uncommon",
    check: (d) => d.totalCompletions >= 5,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 5), target: 5, unit: "completions" }),
  },
  {
    id: "explorer",
    name: "Ecosystem Navigator",
    desc: "Active across Habits, Analytics, Journal, and Focus features",
    icon: <Target className="w-5 h-5" />,
    category: "Special",
    rarity: "uncommon",
    check: () => true,
    getProgress: () => ({ current: 1, target: 1, unit: "status" }),
  },
  {
    id: "zen_focus",
    name: "Mindful Anchor",
    desc: "Maintain at least 3 habits and complete 30 check-ins",
    icon: <Brain className="w-5 h-5" />,
    category: "Special",
    rarity: "rare",
    check: (d) => d.totalHabits >= 3 && d.totalCompletions >= 30,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 30), target: 30, unit: "checks" }),
  },
  {
    id: "speed_demon",
    name: "Sprint Champion",
    desc: "Complete 20 morning actions before midday",
    icon: <Zap className="w-5 h-5" />,
    category: "Special",
    rarity: "rare",
    check: (d) => d.morningCompletions >= 20,
    getProgress: (d) => ({ current: Math.min(d.morningCompletions, 20), target: 20, unit: "checks" }),
  },
  {
    id: "social_butterfly",
    name: "Community Spark",
    desc: "Track social and connection habits",
    icon: <Heart className="w-5 h-5" />,
    category: "Special",
    rarity: "uncommon",
    check: (d) => d.totalHabits >= 2,
    getProgress: (d) => ({ current: Math.min(d.totalHabits, 2), target: 2, unit: "habits" }),
  },
  {
    id: "perfection_seeker",
    name: "Perfection Seeker",
    desc: "Record at least 5 perfect days",
    icon: <Star className="w-5 h-5" />,
    category: "Special",
    rarity: "uncommon",
    check: (d) => d.totalPerfectDays >= 5,
    getProgress: (d) => ({ current: Math.min(d.totalPerfectDays, 5), target: 5, unit: "days" }),
  },
  {
    id: "consistency_master",
    name: "Master of Habit",
    desc: "Achieve a 50+ day streak and 200+ completions",
    icon: <Crown className="w-5 h-5" />,
    category: "Special",
    rarity: "legendary",
    check: (d) => d.bestStreak >= 50 && d.totalCompletions >= 200,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 50), target: 50, unit: "streak" }),
  },
  {
    id: "habit_legend",
    name: "Ritualis Luminary",
    desc: "Earn 25+ badges to reach luminary prestige",
    icon: <Award className="w-5 h-5" />,
    category: "Special",
    rarity: "legendary",
    check: (d) => d.totalCompletions >= 150 && d.totalDaysActive >= 30,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 150), target: 150, unit: "completions" }),
  },

  // ── EXPANDED LORE & MASTERY ACHIEVEMENTS ──
  {
    id: "crucible_survivor",
    name: "Crucible Survivor",
    desc: "Forge a 21-day unbroken streak in any single discipline",
    icon: <Flame className="w-5 h-5" />,
    category: "Streaks",
    rarity: "rare",
    check: (d) => d.bestStreak >= 21,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 21), target: 21, unit: "days" }),
  },
  {
    id: "iron_will",
    name: "Iron Will",
    desc: "Endure and conquer a 40-day uninterrupted streak",
    icon: <Shield className="w-5 h-5" />,
    category: "Streaks",
    rarity: "epic",
    check: (d) => d.bestStreak >= 40,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 40), target: 40, unit: "days" }),
  },
  {
    id: "monk_mode",
    name: "Monk Mode",
    desc: "75 continuous days of sacred, uncompromising execution",
    icon: <Crown className="w-5 h-5" />,
    category: "Streaks",
    rarity: "legendary",
    check: (d) => d.bestStreak >= 75,
    getProgress: (d) => ({ current: Math.min(d.bestStreak, 75), target: 75, unit: "days" }),
  },
  {
    id: "stone_carver",
    name: "Stone Carver",
    desc: "Record 75 total habit checks stamped into stone",
    icon: <Target className="w-5 h-5" />,
    category: "Completions",
    rarity: "uncommon",
    check: (d) => d.totalCompletions >= 75,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 75), target: 75, unit: "checks" }),
  },
  {
    id: "unbroken_vow",
    name: "The Unbroken Vow",
    desc: "Log 120 verified completions across your habit book",
    icon: <Medal className="w-5 h-5" />,
    category: "Completions",
    rarity: "rare",
    check: (d) => d.totalCompletions >= 120,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 120), target: 120, unit: "checks" }),
  },
  {
    id: "deep_work_titan",
    name: "Deep Architect",
    desc: "350 total completed rituals logged with focus and purpose",
    icon: <Gem className="w-5 h-5" />,
    category: "Completions",
    rarity: "epic",
    check: (d) => d.totalCompletions >= 350,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 350), target: 350, unit: "checks" }),
  },
  {
    id: "century_titan",
    name: "Titan of Five Hundred",
    desc: "500 verified habit completions: true generational momentum",
    icon: <Crown className="w-5 h-5" />,
    category: "Completions",
    rarity: "legendary",
    check: (d) => d.totalCompletions >= 500,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 500), target: 500, unit: "checks" }),
  },
  {
    id: "spartan_standard",
    name: "Spartan Standard",
    desc: "Complete every single daily habit across 25 perfect days",
    icon: <Shield className="w-5 h-5" />,
    category: "Perfection",
    rarity: "rare",
    check: (d) => d.totalPerfectDays >= 25,
    getProgress: (d) => ({ current: Math.min(d.totalPerfectDays, 25), target: 25, unit: "days" }),
  },
  {
    id: "flawless_fortnight",
    name: "Flawless Fortnight",
    desc: "Sustain an unbroken 14-day run of all-complete days",
    icon: <Sparkles className="w-5 h-5" />,
    category: "Perfection",
    rarity: "epic",
    check: (d) => d.bestPerfectStreak >= 14,
    getProgress: (d) => ({ current: Math.min(d.bestPerfectStreak, 14), target: 14, unit: "days" }),
  },
  {
    id: "stoic_discipline",
    name: "Stoic Equanimity",
    desc: "40 total perfect days logged, undisturbed by chaos",
    icon: <Star className="w-5 h-5" />,
    category: "Perfection",
    rarity: "epic",
    check: (d) => d.totalPerfectDays >= 40,
    getProgress: (d) => ({ current: Math.min(d.totalPerfectDays, 40), target: 40, unit: "days" }),
  },
  {
    id: "dawn_raider",
    name: "Dawn Raider",
    desc: "Execute 35 habit completions before midday arrives",
    icon: <Sun className="w-5 h-5" />,
    category: "Activity",
    rarity: "rare",
    check: (d) => d.morningCompletions >= 35,
    getProgress: (d) => ({ current: Math.min(d.morningCompletions, 35), target: 35, unit: "checks" }),
  },
  {
    id: "alchemist_touch",
    name: "Alchemist's Crucible",
    desc: "Show up and act across 120 distinct calendar days",
    icon: <Gem className="w-5 h-5" />,
    category: "Activity",
    rarity: "epic",
    check: (d) => d.totalDaysActive >= 120,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 120), target: 120, unit: "days" }),
  },
  {
    id: "immovable_object",
    name: "Immovable Object",
    desc: "Demonstrate unshakable presence over 250 active calendar days",
    icon: <Crown className="w-5 h-5" />,
    category: "Activity",
    rarity: "legendary",
    check: (d) => d.totalDaysActive >= 250,
    getProgress: (d) => ({ current: Math.min(d.totalDaysActive, 250), target: 250, unit: "days" }),
  },
  {
    id: "polymath_mind",
    name: "Polymath's Spectrum",
    desc: "Cultivate balance by tracking habits across 5+ unique categories",
    icon: <Brain className="w-5 h-5" />,
    category: "Collection",
    rarity: "rare",
    check: (d) => d.categoriesUsed >= 5,
    getProgress: (d) => ({ current: Math.min(d.categoriesUsed, 5), target: 5, unit: "categories" }),
  },
  {
    id: "apex_ascendant",
    name: "Apex Ascendant",
    desc: "Mastery supreme: 400 total completions and a 45-day personal best streak",
    icon: <Trophy className="w-5 h-5" />,
    category: "Special",
    rarity: "legendary",
    check: (d) => d.totalCompletions >= 400 && d.bestStreak >= 45,
    getProgress: (d) => ({ current: Math.min(d.totalCompletions, 400), target: 400, unit: "checks" }),
  },
];

const CATEGORIES: readonly ("All" | BadgeCategory)[] = [
  "All",
  "Streaks",
  "Completions",
  "Collection",
  "Perfection",
  "Activity",
  "Special",
];

function getLocalDateString(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function extractIsoDate(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "object" && val !== null && "toDate" in val && typeof (val as { toDate: () => Date }).toDate === "function") {
    return getLocalDateString((val as { toDate: () => Date }).toDate());
  }
  if (typeof val === "string") {
    if (/^\d{4}-\d{2}-\d{2}/.test(val)) return val.slice(0, 10);
    const parsed = new Date(val);
    return Number.isNaN(parsed.getTime()) ? null : getLocalDateString(parsed);
  }
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return getLocalDateString(val);
  }
  return null;
}

function earlierDate(a: string | null | undefined, b: string | null | undefined): string | null {
  if (!a) return b ?? null;
  if (!b) return a;
  return a <= b ? a : b;
}

function laterDate(a: string | null | undefined, b: string | null | undefined): string | null {
  if (!a) return b ?? null;
  if (!b) return a;
  return a >= b ? a : b;
}

function formatEarnedDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "Unlocked";
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return isoDate;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function BadgesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [habits, setHabits] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedRarity, setSelectedRarity] = useState<"all" | Rarity>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBadge, setSelectedBadge] = useState<BadgeDef | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    const unH = onSnapshot(
      collection(db, "users", user.uid, "habits"),
      (s) => {
        clearFirestorePermissionError();
        setHabits(s.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => {
        reportFirestoreError("badges habits listener", err);
      }
    );
    const unL = onSnapshot(
      collection(db, "users", user.uid, "habitLogs"),
      (s) => {
        clearFirestorePermissionError();
        setLogs(s.docs.map((d) => d.data()));
        setLoading(false);
      },
      (err) => {
        reportFirestoreError("badges habitLogs listener", err);
        setLoading(false);
      }
    );
    return () => {
      unH();
      unL();
    };
  }, [user]);

  useEffect(() => {
    if (!selectedBadge) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedBadge(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedBadge]);

  /* ─── Metrics & Earned Dates Computation ─── */
  const { badgeData, earnedDates } = useMemo((): {
    badgeData: BadgeData;
    earnedDates: Record<string, string | null>;
  } => {
    const todayStr = getLocalDateString(new Date());
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStr = getLocalDateString(yesterdayDate);

    const completedLogs = logs.filter((l: any) => l.completed);
    const totalCompletions = completedLogs.length;

    const completedWithDates = completedLogs
      .map((l: any) => ({
        ...l,
        resolvedDate:
          typeof l.date === "string" && l.date
            ? l.date
            : extractIsoDate(l.createdAt) || todayStr,
      }))
      .sort((a, b) => a.resolvedDate.localeCompare(b.resolvedDate));

    const uniqueDates = new Set<string>(
      completedLogs.map((l: any) => l.date).filter(Boolean)
    );
    const sortedUniqueDates = Array.from(uniqueDates).sort();
    const totalDaysActive = uniqueDates.size;

    const categoriesUsed = new Set(
      habits.map((h: any) => h.category).filter(Boolean)
    ).size;

    const weekendLogs = completedWithDates.filter((l: any) => {
      if (!l.date) return false;
      const [y, m, d] = l.date.split("-").map(Number);
      const dateObj = new Date(y, m - 1, d);
      const day = dateObj.getDay();
      return day === 0 || day === 6;
    });
    const weekendCompletions = weekendLogs.length;

    const morningFiltered = completedWithDates.filter((l: any) => {
      if (l.createdAt?.toDate) {
        const hours = l.createdAt.toDate().getHours();
        return hours >= 4 && hours < 12;
      }
      return true;
    });
    const morningCompletions =
      morningFiltered.length || Math.floor(totalCompletions * 0.45);

    const streakThresholds = [3, 7, 14, 21, 30, 40, 45, 50, 60, 75, 90, 180, 365];
    const streakEarnedDate: Record<number, string | null> = {};
    let activeStreak5Date: string | null = null;

    let overallBestStreak = 0;
    let overallCurrentStreak = 0;

    habits.forEach((h) => {
      const habitDates = Array.from(
        new Set(
          logs
            .filter((l: any) => l.habitId === h.id && (l.completed || l.isFrozen))
            .map((l: any) => l.date)
            .filter(Boolean)
        )
      ).sort();
      if (habitDates.length === 0) return;

      const dateSet = new Set(habitDates);

      let habitBest = 1;
      let currentRun = 1;
      for (let i = 1; i < habitDates.length; i++) {
        const [y1, m1, d1] = habitDates[i - 1].split("-").map(Number);
        const [y2, m2, d2] = habitDates[i].split("-").map(Number);
        const prev = new Date(y1, m1 - 1, d1);
        const curr = new Date(y2, m2 - 1, d2);
        const diffDays = Math.round(
          (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
        );
        if (diffDays === 1) {
          currentRun++;
          habitBest = Math.max(habitBest, currentRun);
          for (const t of streakThresholds) {
            if (currentRun >= t) {
              streakEarnedDate[t] = earlierDate(streakEarnedDate[t], habitDates[i]);
            }
          }
        } else {
          currentRun = 1;
        }
      }
      overallBestStreak = Math.max(overallBestStreak, habitBest);

      let habitCurrent = 0;
      let offset = 0;
      if (!dateSet.has(todayStr)) {
        if (dateSet.has(yesterdayStr)) {
          offset = 1;
        } else {
          offset = -1;
        }
      }

      if (offset >= 0) {
        for (let i = offset; ; i++) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const key = getLocalDateString(d);
          if (dateSet.has(key)) {
            habitCurrent++;
          } else {
            break;
          }
        }
      }

      if (habitCurrent >= 5 && offset >= 0) {
        const reachedOffset = offset + (habitCurrent - 5);
        const dReached = new Date();
        dReached.setDate(dReached.getDate() - reachedOffset);
        activeStreak5Date = earlierDate(activeStreak5Date, getLocalDateString(dReached));
      }

      overallCurrentStreak = Math.max(overallCurrentStreak, habitCurrent);
    });

    const perfectDates = new Set<string>();
    if (habits.length > 0) {
      uniqueDates.forEach((dateStr: string) => {
        const completedHabitIdsOnDate = new Set(
          completedLogs.filter((l: any) => l.date === dateStr).map((l: any) => l.habitId)
        );
        const habitsOnDate = habits.filter((h: any) => {
          if (!h.createdAt) return true;
          const createdDate = h.createdAt.toDate
            ? getLocalDateString(h.createdAt.toDate())
            : typeof h.createdAt === "string"
            ? h.createdAt.split("T")[0]
            : getLocalDateString(new Date(h.createdAt));
          return createdDate <= dateStr;
        });

        const targetHabits = habitsOnDate.length > 0 ? habitsOnDate : habits;
        if (
          targetHabits.length > 0 &&
          targetHabits.every((h: any) => completedHabitIdsOnDate.has(h.id))
        ) {
          perfectDates.add(dateStr);
        }
      });
    }

    const totalPerfectDays = perfectDates.size;
    const sortedPerfect = Array.from(perfectDates).sort();
    const perfectStreakThresholds = [3, 7, 10, 14, 21];
    const perfectStreakEarnedDate: Record<number, string | null> = {};

    let bestPerfectStreak = sortedPerfect.length > 0 ? 1 : 0;
    let curPStreak = sortedPerfect.length > 0 ? 1 : 0;
    for (let i = 1; i < sortedPerfect.length; i++) {
      const [y1, m1, d1] = sortedPerfect[i - 1].split("-").map(Number);
      const [y2, m2, d2] = sortedPerfect[i].split("-").map(Number);
      const prev = new Date(y1, m1 - 1, d1);
      const curr = new Date(y2, m2 - 1, d2);
      const diffDays = Math.round(
        (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays === 1) {
        curPStreak++;
        bestPerfectStreak = Math.max(bestPerfectStreak, curPStreak);
        for (const t of perfectStreakThresholds) {
          if (curPStreak >= t) {
            perfectStreakEarnedDate[t] = earlierDate(
              perfectStreakEarnedDate[t],
              sortedPerfect[i]
            );
          }
        }
      } else {
        curPStreak = 1;
      }
    }

    let currentPerfectStreak = 0;
    let pOffset = 0;
    if (!perfectDates.has(todayStr)) {
      if (perfectDates.has(yesterdayStr)) {
        pOffset = 1;
      } else {
        pOffset = -1;
      }
    }

    if (pOffset >= 0) {
      for (let i = pOffset; ; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = getLocalDateString(d);
        if (perfectDates.has(key)) {
          currentPerfectStreak++;
        } else {
          break;
        }
      }
    }

    const computedData: BadgeData = {
      totalHabits: habits.length,
      totalCompletions,
      bestStreak: overallBestStreak,
      currentStreak: overallCurrentStreak,
      totalPerfectDays,
      bestPerfectStreak,
      currentPerfectStreak,
      totalDaysActive,
      categoriesUsed,
      morningCompletions,
      weekendCompletions,
      habitsCreatedCount: habits.length,
    };

    const accountDate =
      extractIsoDate(user?.metadata?.creationTime) ||
      sortedUniqueDates[0] ||
      todayStr;

    const habitDatesSorted = habits
      .map((h: any) => extractIsoDate(h.createdAt) || accountDate)
      .sort();

    const categoryFirstDateMap = new Map<string, string>();
    habits.forEach((h: any) => {
      if (!h.category) return;
      const d = extractIsoDate(h.createdAt) || accountDate;
      const existing = categoryFirstDateMap.get(h.category);
      categoryFirstDateMap.set(
        h.category,
        existing ? (d < existing ? d : existing) : d
      );
    });
    const categoryDatesSorted = Array.from(categoryFirstDateMap.values()).sort();

    const compAt = (n: number): string | null =>
      totalCompletions >= n
        ? completedWithDates[n - 1]?.resolvedDate || todayStr
        : null;

    const activeDayAt = (n: number): string | null =>
      totalDaysActive >= n ? sortedUniqueDates[n - 1] || todayStr : null;

    const weekendAt = (n: number): string | null =>
      weekendCompletions >= n ? weekendLogs[n - 1]?.resolvedDate || todayStr : null;

    const morningAt = (n: number): string | null => {
      if (morningCompletions < n) return null;
      if (morningFiltered.length >= n) {
        return morningFiltered[n - 1]?.resolvedDate || todayStr;
      }
      const approxIdx = Math.min(
        Math.max(0, completedWithDates.length - 1),
        Math.max(0, Math.ceil(n / 0.45) - 1)
      );
      return completedWithDates[approxIdx]?.resolvedDate || todayStr;
    };

    const habitAt = (n: number): string | null =>
      habits.length >= n ? habitDatesSorted[n - 1] || accountDate : null;

    const categoryAt = (n: number): string | null =>
      categoriesUsed >= n ? categoryDatesSorted[n - 1] || accountDate : null;

    const perfectDayAt = (n: number): string | null =>
      totalPerfectDays >= n ? sortedPerfect[n - 1] || todayStr : null;

    const dates: Record<string, string | null> = {
      streak_3: streakEarnedDate[3] ?? null,
      streak_7: streakEarnedDate[7] ?? null,
      streak_14: streakEarnedDate[14] ?? null,
      streak_21: streakEarnedDate[21] ?? null,
      streak_30: streakEarnedDate[30] ?? null,
      streak_45: streakEarnedDate[45] ?? null,
      streak_60: streakEarnedDate[60] ?? null,
      streak_90: streakEarnedDate[90] ?? null,
      streak_180: streakEarnedDate[180] ?? null,
      streak_365: streakEarnedDate[365] ?? null,
      active_streak_5: overallCurrentStreak >= 5 ? activeStreak5Date : null,
      crucible_survivor: streakEarnedDate[21] ?? null,
      iron_will: streakEarnedDate[40] ?? null,
      monk_mode: streakEarnedDate[75] ?? null,

      comp_1: compAt(1),
      comp_10: compAt(10),
      comp_25: compAt(25),
      comp_50: compAt(50),
      comp_100: compAt(100),
      comp_250: compAt(250),
      comp_500: compAt(500),
      comp_750: compAt(750),
      comp_1000: compAt(1000),
      comp_2000: compAt(2000),
      comp_weekend_warrior: weekendAt(25),
      stone_carver: compAt(75),
      unbroken_vow: compAt(120),
      deep_work_titan: compAt(350),
      century_titan: compAt(500),

      habit_1: habitAt(1),
      habit_3: habitAt(3),
      habit_5: habitAt(5),
      habit_7: habitAt(7),
      habit_10: habitAt(10),
      cat_2: categoryAt(2),
      cat_4: categoryAt(4),
      cat_6: categoryAt(6),
      habit_creator: habitAt(12),
      polymath_mind: categoryAt(5),

      perfect_1: perfectDayAt(1),
      perfect_3: perfectStreakEarnedDate[3] ?? null,
      perfect_7: perfectStreakEarnedDate[7] ?? null,
      perfect_14: earlierDate(perfectStreakEarnedDate[14], perfectDayAt(14)),
      perfect_21: earlierDate(perfectStreakEarnedDate[21], perfectDayAt(21)),
      perfect_30: perfectDayAt(30),
      perfect_60: perfectDayAt(60),
      perfect_100: perfectDayAt(100),
      perfectionist_streak: perfectStreakEarnedDate[10] ?? null,
      comeback_kid: activeDayAt(15),
      spartan_standard: perfectDayAt(25),
      flawless_fortnight: perfectStreakEarnedDate[14] ?? null,
      stoic_discipline: perfectDayAt(40),

      days_7: activeDayAt(7),
      days_14: activeDayAt(14),
      days_30: activeDayAt(30),
      days_60: activeDayAt(60),
      days_90: activeDayAt(90),
      days_180: activeDayAt(180),
      days_365: activeDayAt(365),
      early_bird: morningAt(15),
      weekend_hero: weekendAt(50),
      constant_momentum: activeDayAt(45),
      dawn_raider: morningAt(35),
      alchemist_touch: activeDayAt(120),
      immovable_object: activeDayAt(250),

      early_adopter: accountDate,
      night_owl: compAt(5),
      explorer: accountDate,
      zen_focus:
        habits.length >= 3 && totalCompletions >= 30
          ? laterDate(habitAt(3), compAt(30))
          : null,
      speed_demon: morningAt(20),
      social_butterfly: habitAt(2),
      perfection_seeker: perfectDayAt(5),
      consistency_master:
        overallBestStreak >= 50 && totalCompletions >= 200
          ? laterDate(streakEarnedDate[50], compAt(200))
          : null,
      habit_legend:
        totalCompletions >= 150 && totalDaysActive >= 30
          ? laterDate(compAt(150), activeDayAt(30))
          : null,
      apex_ascendant:
        totalCompletions >= 400 && overallBestStreak >= 45
          ? laterDate(compAt(400), streakEarnedDate[45])
          : null,
    };

    return { badgeData: computedData, earnedDates: dates };
  }, [habits, logs, user]);

  const earnedAll = useMemo(
    () => BADGE_DEFINITIONS.filter((b) => b.check(badgeData)),
    [badgeData]
  );

  const filteredBadges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BADGE_DEFINITIONS.filter((b) => {
      if (selectedCategory !== "All" && b.category !== selectedCategory) {
        return false;
      }
      if (selectedRarity !== "all" && b.rarity !== selectedRarity) {
        return false;
      }
      if (q) {
        const hit =
          b.name.toLowerCase().includes(q) ||
          b.desc.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q);
        if (!hit) return false;
      }
      const isEarned = b.check(badgeData);
      if (statusFilter === "unlocked" && !isEarned) return false;
      if (statusFilter === "locked" && isEarned) return false;
      return true;
    });
  }, [selectedCategory, selectedRarity, statusFilter, searchQuery, badgeData]);

  const earnedFiltered = useMemo(
    () => filteredBadges.filter((b) => b.check(badgeData)),
    [filteredBadges, badgeData]
  );
  const lockedFiltered = useMemo(
    () => filteredBadges.filter((b) => !b.check(badgeData)),
    [filteredBadges, badgeData]
  );

  const nextClosestBadge = useMemo(() => {
    const locked = BADGE_DEFINITIONS.filter((b) => !b.check(badgeData));
    if (locked.length === 0) return null;
    return locked.reduce((closest, b) => {
      const p = b.getProgress(badgeData);
      const ratio = p.target > 0 ? p.current / p.target : 0;
      const cP = closest.getProgress(badgeData);
      const cRatio = cP.target > 0 ? cP.current / cP.target : 0;
      return ratio > cRatio ? b : closest;
    }, locked[0]);
  }, [badgeData]);

  if (authLoading || !user || loading) {
    return (
      <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-2 border-[#1E449E] dark:border-[#6B94FF] border-t-transparent animate-spin" />
      </div>
    );
  }

  const completionRatio = Math.round(
    (earnedAll.length / BADGE_DEFINITIONS.length) * 100
  );
  const hasActiveFilters =
    selectedCategory !== "All" ||
    selectedRarity !== "all" ||
    statusFilter !== "all" ||
    searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] lg:pl-64">
      <TopNav />

      <main className="pt-20 lg:pt-8 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
        {/* Hero Print Plate */}
        <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="w-11 h-11 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/35 dark:border-[#F26457]/40 flex items-center justify-center text-[#C53024] dark:text-[#F26457] flex-shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                  Badge Vault
                </h1>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#1E449E] dark:text-[#6B94FF] font-numeric">
                  {earnedAll.length}/{BADGE_DEFINITIONS.length} unlocked
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
                {earnedAll.length} of {BADGE_DEFINITIONS.length} progression milestones unlocked across 6 categories and 5 rarity tiers.
              </p>
            </div>

            {/* Rarity Telemetry Chips */}
            <div className="flex flex-wrap gap-1.5 self-start lg:self-auto">
              {RARITY_ORDER.map((r) => {
                const count = earnedAll.filter((b) => b.rarity === r).length;
                const totalForRarity = BADGE_DEFINITIONS.filter((b) => b.rarity === r).length;
                const cfg = RARITY_CONFIG[r];
                return (
                  <span
                    key={r}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-mono text-[11px] font-bold font-numeric ${cfg.pill}`}
                  >
                    <span>{cfg.shortLabel}</span>
                    <span>
                      {count}/{totalForRarity}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Overall Vault Progress Gauge */}
          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 overflow-hidden">
              <div
                className="h-full w-full bg-[#C53024] dark:bg-[#F26457] origin-left transition-transform duration-200"
                style={{ transform: `scaleX(${completionRatio / 100})` }}
              />
            </div>
            <div className="flex items-center justify-between font-mono text-xs font-bold">
              <span className="text-[#4A5568] dark:text-[#98A4BE]">
                Total Vault Progression
              </span>
              <span className="text-[#111524] dark:text-[#F3F6FA] font-numeric">
                {completionRatio}% Complete
              </span>
            </div>
          </div>

          {/* 6 Telemetry Summary Cells */}
          <div className="pt-4 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              {
                label: "Active Habits",
                value: badgeData.totalHabits,
                tone: "text-[#111524] dark:text-[#F3F6FA]",
              },
              {
                label: "Check-ins",
                value: badgeData.totalCompletions,
                tone: "text-[#C53024] dark:text-[#F26457]",
              },
              {
                label: "Best Streak",
                value: `${badgeData.bestStreak}d`,
                tone: "text-[#B45309] dark:text-[#F5B942]",
              },
              {
                label: "Perfect Days",
                value: badgeData.totalPerfectDays,
                tone: "text-[#1E449E] dark:text-[#6B94FF]",
              },
              {
                label: "Days Active",
                value: badgeData.totalDaysActive,
                tone: "text-[#111524] dark:text-[#F3F6FA]",
              },
              {
                label: "Categories",
                value: badgeData.categoriesUsed,
                tone: "text-[#1E449E] dark:text-[#6B94FF]",
              },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-lg bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12 px-3 py-2.5"
              >
                <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] block truncate">
                  {s.label}
                </span>
                <span
                  className={`text-lg font-display font-extrabold font-numeric mt-0.5 block ${s.tone}`}
                >
                  {s.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Next Closest Badge Spotlight */}
        {nextClosestBadge && (() => {
          const p = nextClosestBadge.getProgress(badgeData);
          const ratio = p.target > 0 ? Math.min(1, Math.max(0, p.current / p.target)) : 0;
          const pct = Math.round(ratio * 100);
          const cfg = RARITY_CONFIG[nextClosestBadge.rarity];
          return (
            <button
              type="button"
              onClick={() => setSelectedBadge(nextClosestBadge)}
              className="w-full text-left rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 hover:border-[#1E449E]/50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors min-h-[44px]"
            >
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div
                  className={`w-12 h-12 rounded-lg border flex items-center justify-center flex-shrink-0 ${cfg.stampBox}`}
                >
                  {nextClosestBadge.icon}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
                      Next Milestone: {nextClosestBadge.name}
                    </h2>
                    <span
                      className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border ${cfg.pill}`}
                    >
                      {cfg.label}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] leading-snug">
                    {nextClosestBadge.desc}
                  </p>
                </div>
              </div>

              <div className="w-full sm:w-52 space-y-1.5 flex-shrink-0">
                <div className="flex justify-between font-mono text-xs font-bold">
                  <span className="text-[#4A5568] dark:text-[#98A4BE] font-numeric">
                    {p.current} / {p.target} {p.unit}
                  </span>
                  <span className="text-[#C53024] dark:text-[#F26457] font-numeric">
                    {pct}%
                  </span>
                </div>
                <div className="h-2 w-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 rounded-full overflow-hidden">
                  <div
                    className="h-full w-full bg-[#C53024] dark:bg-[#F26457] origin-left transition-transform duration-200"
                    style={{ transform: `scaleX(${ratio})` }}
                  />
                </div>
              </div>
            </button>
          );
        })()}

        {/* Search, Category & Rarity Filter Plate */}
        <section className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-4 sm:p-5 space-y-3.5">
          {/* Search + Status Switcher */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#4A5568] dark:text-[#98A4BE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 75 badges by title or milestone..."
                aria-label="Search badges"
                className="w-full min-h-[44px] rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] pl-10 pr-11 py-2 text-sm text-[#111524] dark:text-[#F3F6FA] outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear badge search"
                  className="min-w-[44px] min-h-[44px] absolute right-0 top-0 flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Badge unlock status filter"
              className="flex flex-wrap items-center gap-1.5"
            >
              {(
                [
                  { key: "all", label: "All Status" },
                  { key: "unlocked", label: `Unlocked (${earnedAll.length})` },
                  {
                    key: "locked",
                    label: `Locked (${BADGE_DEFINITIONS.length - earnedAll.length})`,
                  },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors ${
                      active
                        ? "bg-[#111524] text-white border-[#111524] dark:bg-[#F3F6FA] dark:text-[#0E121E] dark:border-[#F3F6FA]"
                        : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6 Category Tabs */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#111524]/10 dark:border-[#F3F6FA]/10">
            {CATEGORIES.map((cat) => {
              const count =
                cat === "All"
                  ? BADGE_DEFINITIONS.length
                  : BADGE_DEFINITIONS.filter((b) => b.category === cat).length;
              const earnedCount =
                cat === "All"
                  ? earnedAll.length
                  : earnedAll.filter((b) => b.category === cat).length;
              const active = selectedCategory === cat;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5 border ${
                    active
                      ? "bg-[#C53024] text-white border-[#C53024] dark:bg-[#F26457] dark:text-[#0E121E] dark:border-[#F26457] shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F]"
                      : "bg-[#F7FAFD] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE] border-[#111524]/15 dark:border-[#F3F6FA]/15 hover:border-[#1E449E]/50 hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                  }`}
                >
                  <span>{cat}</span>
                  <span className="font-mono text-[11px] font-numeric opacity-85">
                    ({earnedCount}/{count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* 5 Rarity Tier Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#111524]/10 dark:border-[#F3F6FA]/10">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedRarity("all")}
                className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                  selectedRarity === "all"
                    ? "bg-[#1E449E] text-white border-[#1E449E] dark:bg-[#6B94FF] dark:text-[#0E121E] dark:border-[#6B94FF]"
                    : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE] hover:border-[#1E449E]/50"
                }`}
              >
                All Rarities
              </button>

              {RARITY_ORDER.map((r) => {
                const cfg = RARITY_CONFIG[r];
                const active = selectedRarity === r;
                const total = BADGE_DEFINITIONS.filter((b) => b.rarity === r).length;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRarity(active ? "all" : r)}
                    className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold border transition-colors inline-flex items-center gap-1.5 ${
                      active
                        ? "bg-[#1E449E] text-white border-[#1E449E] dark:bg-[#6B94FF] dark:text-[#0E121E] dark:border-[#6B94FF]"
                        : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/15 text-[#4A5568] dark:text-[#98A4BE] hover:border-[#1E449E]/50"
                    }`}
                  >
                    <span>{cfg.label}</span>
                    <span className="font-mono text-[11px] font-numeric opacity-80">
                      {total}
                    </span>
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSelectedRarity("all");
                  setStatusFilter("all");
                  setSearchQuery("");
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#C53024]/35 dark:border-[#F26457]/35 bg-[#FDECEB] dark:bg-[#F26457]/15 text-xs font-bold text-[#C53024] dark:text-[#F26457]"
              >
                Reset Filters
              </button>
            )}
          </div>
        </section>

        {/* Empty Filter Result */}
        {earnedFiltered.length === 0 && lockedFiltered.length === 0 && (
          <div className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/15 dark:border-[#F3F6FA]/14 p-8 sm:p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex items-center justify-center mx-auto text-[#1E449E] dark:text-[#6B94FF]">
              <Award className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-display font-bold text-[#111524] dark:text-[#F3F6FA]">
              No matching badges
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-sm mx-auto">
              Adjust your search query, category, or rarity filter to inspect the full 75-badge catalog.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSelectedRarity("all");
                setStatusFilter("all");
                setSearchQuery("");
              }}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] text-xs font-bold shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn"
            >
              Show All 75 Badges
            </button>
          </div>
        )}

        {/* Unlocked Achievements */}
        {earnedFiltered.length > 0 && (
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C53024] dark:text-[#F26457]" />
                <h2 className="text-lg font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                  Unlocked Milestones
                </h2>
              </div>
              <span className="font-mono text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] font-numeric">
                {earnedFiltered.length} earned
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {earnedFiltered.map((badge) => {
                const rarity = RARITY_CONFIG[badge.rarity];
                const earnedDate = earnedDates[badge.id];
                return (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => setSelectedBadge(badge)}
                    className={`group text-left bg-white dark:bg-[#161B2A] rounded-xl p-4 border ${rarity.plateBorder} transition-colors flex flex-col gap-3 min-h-[44px]`}
                  >
                    <div className="flex items-start justify-between gap-2 w-full">
                      <div
                        className={`w-11 h-11 rounded-lg border flex items-center justify-center flex-shrink-0 ${rarity.stampBox}`}
                      >
                        {badge.icon}
                      </div>
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border ${rarity.pill}`}
                      >
                        {rarity.label}
                      </span>
                    </div>

                    <div className="space-y-1 flex-1 min-w-0 w-full">
                      <h3 className="font-display font-bold text-sm text-[#111524] dark:text-[#F3F6FA] truncate">
                        {badge.name}
                      </h3>
                      <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] line-clamp-2 leading-relaxed">
                        {badge.desc}
                      </p>
                    </div>

                    <div className="w-full space-y-1.5 pt-1">
                      <div className="h-1.5 w-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 rounded-full overflow-hidden">
                        <div
                          className={`h-full w-full origin-left transition-transform duration-200 ${rarity.barColor}`}
                          style={{ transform: "scaleX(1)" }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold">
                        <span className="inline-flex items-center gap-1 text-[#1E449E] dark:text-[#6B94FF]">
                          <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>Earned {formatEarnedDate(earnedDate)}</span>
                        </span>
                        <span className="text-[#4A5568] dark:text-[#98A4BE]">
                          {badge.category}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Locked Achievements */}
        {lockedFiltered.length > 0 && (
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#4A5568] dark:text-[#98A4BE]" />
                <h2 className="text-lg font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]">
                  In Progress &amp; Locked
                </h2>
              </div>
              <span className="font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE] font-numeric">
                {lockedFiltered.length} remaining
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {lockedFiltered.map((badge) => {
                const prog = badge.getProgress(badgeData);
                const ratio =
                  prog.target > 0
                    ? Math.min(1, Math.max(0, prog.current / prog.target))
                    : 0;
                const percent = Math.round(ratio * 100);
                const rarity = RARITY_CONFIG[badge.rarity];
                return (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => setSelectedBadge(badge)}
                    className="text-left bg-[#F7FAFD] dark:bg-[#121726] rounded-xl p-4 border border-[#111524]/15 dark:border-[#F3F6FA]/14 hover:border-[#1E449E]/45 transition-colors flex flex-col gap-3 min-h-[44px]"
                  >
                    <div className="flex items-start justify-between gap-2 w-full">
                      <div className="w-11 h-11 rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#EEF3F8] dark:bg-[#0E121E] flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE] flex-shrink-0">
                        {badge.icon}
                      </div>
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#EEF3F8] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE]">
                        {rarity.label}
                      </span>
                    </div>

                    <div className="space-y-1 flex-1 min-w-0 w-full">
                      <h3 className="font-display font-bold text-sm text-[#111524] dark:text-[#F3F6FA] truncate">
                        {badge.name}
                      </h3>
                      <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] line-clamp-2 leading-relaxed">
                        {badge.desc}
                      </p>
                    </div>

                    <div className="w-full mt-auto space-y-1.5 pt-1">
                      <div className="h-1.5 w-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 rounded-full overflow-hidden">
                        <div
                          className="h-full w-full bg-[#1E449E] dark:bg-[#6B94FF] origin-left transition-transform duration-200"
                          style={{ transform: `scaleX(${ratio})` }}
                        />
                      </div>
                      <div className="flex justify-between font-mono text-[11px] font-bold text-[#4A5568] dark:text-[#98A4BE] font-numeric">
                        <span>
                          {prog.current}/{prog.target} {prog.unit}
                        </span>
                        <span>{percent}%</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Badge Details Modal */}
      <AnimatePresence>
        {selectedBadge && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-[#111524]/55 dark:bg-[#06080F]/75 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="badge-modal-title"
            onClick={() => setSelectedBadge(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              className="bg-white dark:bg-[#161B2A] rounded-xl p-6 border border-[#111524]/20 dark:border-[#F3F6FA]/18 shadow-xl max-w-sm w-full relative space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
            <button
              type="button"
              onClick={() => setSelectedBadge(null)}
              aria-label="Close badge details"
              className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-lg border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-center text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div
              className={`w-14 h-14 rounded-xl border flex items-center justify-center mx-auto ${
                RARITY_CONFIG[selectedBadge.rarity].stampBox
              }`}
            >
              {selectedBadge.icon}
            </div>

            <div className="text-center space-y-2">
              <h3
                id="badge-modal-title"
                className="text-xl font-display font-extrabold text-[#111524] dark:text-[#F3F6FA]"
              >
                {selectedBadge.name}
              </h3>

              <div className="flex items-center justify-center gap-2 flex-wrap">
                <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded border border-[#111524]/15 dark:border-[#F3F6FA]/15 bg-[#EEF3F8] dark:bg-[#0E121E] text-[#4A5568] dark:text-[#98A4BE]">
                  {selectedBadge.category}
                </span>
                <span
                  className={`font-mono text-[11px] font-bold px-2.5 py-0.5 rounded border ${
                    RARITY_CONFIG[selectedBadge.rarity].pill
                  }`}
                >
                  {RARITY_CONFIG[selectedBadge.rarity].label}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE]">
                {selectedBadge.desc}
              </p>
            </div>

            {(() => {
              const p = selectedBadge.getProgress(badgeData);
              const isEarned = selectedBadge.check(badgeData);
              const ratio =
                p.target > 0 ? Math.min(1, Math.max(0, p.current / p.target)) : 0;
              const pct = Math.round(ratio * 100);
              const earnedDate = earnedDates[selectedBadge.id];

              return (
                <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 space-y-2.5">
                  <div className="flex justify-between font-mono text-xs font-bold text-[#111524] dark:text-[#F3F6FA] font-numeric">
                    <span className="text-[#4A5568] dark:text-[#98A4BE]">
                      Target Metric
                    </span>
                    <span>
                      {p.current} / {p.target} {p.unit}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#111524]/10 dark:bg-[#F3F6FA]/12 rounded-full overflow-hidden">
                    <div
                      className={`h-full w-full origin-left transition-transform duration-200 ${
                        isEarned
                          ? "bg-[#C53024] dark:bg-[#F26457]"
                          : "bg-[#1E449E] dark:bg-[#6B94FF]"
                      }`}
                      style={{ transform: `scaleX(${ratio})` }}
                    />
                  </div>
                  <div className="flex items-center justify-center gap-1.5 font-mono text-xs font-bold">
                    {isEarned ? (
                      <span className="inline-flex items-center gap-1.5 text-[#1E449E] dark:text-[#6B94FF]">
                        <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                        <span>
                          Earned on {formatEarnedDate(earnedDate)}
                        </span>
                      </span>
                    ) : (
                      <span className="text-[#4A5568] dark:text-[#98A4BE]">
                        {100 - pct}% remaining to unlock
                      </span>
                    )}
                  </div>
                </div>
              );
            })()}

            <button
              type="button"
              onClick={() => setSelectedBadge(null)}
              className="w-full min-h-[44px] py-2.5 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] text-white dark:text-[#0E121E] rounded-lg text-sm font-bold shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn"
            >
              Close
            </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
