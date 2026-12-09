"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  X,
  ArrowRight,
  ArrowLeft,
  Check,
  Zap,
  Target,
  TrendingUp,
  Wind,
  Award,
} from "lucide-react";
import { soundFX } from "@/lib/soundEffects";

interface BeginnerManifestWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (data: {
    affirmationText: string;
    category: "confidence" | "wealth" | "vitality" | "peace" | "mastery";
    visionTitle: string;
    visionDescription: string;
    visionImageUrl: string;
    visionHabit: string;
  }) => void;
}

type GoalPreset = {
  id: string;
  title: string;
  icon: typeof Zap;
  subtitle: string;
  category: "confidence" | "wealth" | "vitality" | "peace" | "mastery";
  affirmation: string;
  visionTitle: string;
  visionDesc: string;
  imageUrl: string;
  habit: string;
};

const PRESETS: GoalPreset[] = [
  {
    id: "vitality",
    title: "Wake Up Energized & Fit",
    icon: Zap,
    subtitle: "Vibrant health, natural vitality, and feeling strong in your body",
    category: "vitality",
    affirmation: "I am full of vibrant energy, healthy, and my body feels strong and alive every single day.",
    visionTitle: "Peak Physical Vitality",
    visionDesc: "Waking up refreshed, moving freely, and energized throughout the entire day.",
    imageUrl: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=800&q=80",
    habit: "Drink 1 tall glass of water and stretch for 2 minutes upon waking",
  },
  {
    id: "wealth",
    title: "Financial Freedom & Growth",
    icon: TrendingUp,
    subtitle: "New income opportunities, abundance, and stress-free finances",
    category: "wealth",
    affirmation: "Abundance and high-value opportunities flow naturally to me as I deliver excellence.",
    visionTitle: "Financial Sovereignty & Peace",
    visionDesc: "Total clarity, grounded abundance, and freedom to live on my own terms.",
    imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    habit: "Dedicate 15 minutes daily to building high-income skills or assets",
  },
  {
    id: "peace",
    title: "Peace of Mind & Calm",
    icon: Wind,
    subtitle: "No more overthinking, quiet confidence, and emotional balance",
    category: "peace",
    affirmation: "I am calm in the chaos, centered in my heart, and peaceful in my thoughts.",
    visionTitle: "Deep Inner Serenity",
    visionDesc: "Unshakeable poise, sound sleep, and letting go of all unnecessary worries.",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    habit: "Take 3 slow, deep belly breaths before responding or starting work",
  },
  {
    id: "mastery",
    title: "Laser Focus & Discipline",
    icon: Target,
    subtitle: "Crushing goals, stopping procrastination, and consistent progress",
    category: "mastery",
    affirmation: "I show up consistently; discipline is my superpower and compound growth is my reality.",
    visionTitle: "Unstoppable Daily Execution",
    visionDesc: "Deep flow state every day, making massive progress on what truly matters.",
    imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    habit: "Complete my top 1 priority task first thing in the morning",
  },
  {
    id: "confidence",
    title: "Unshakeable Self-Trust & Love",
    icon: Award,
    subtitle: "Radiant confidence, speaking your truth, and deep self-worth",
    category: "confidence",
    affirmation: "I trust myself deeply, speak my truth with poise, and attract mutual respect.",
    visionTitle: "Quiet Unshakeable Confidence",
    visionDesc: "Standing tall, radiating warmth, and knowing my inherent worth in every room.",
    imageUrl: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80",
    habit: "Look in the mirror every morning, smile, and say: 'I believe in you'",
  },
];

export default function BeginnerManifestWizard({
  isOpen,
  onClose,
  onComplete,
}: BeginnerManifestWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("vitality");
  const [isCustom, setIsCustom] = useState(false);
  const [customWish, setCustomWish] = useState("");

  // Step 2 Form state
  const [affirmationText, setAffirmationText] = useState(PRESETS[0].affirmation);
  const [visionTitle, setVisionTitle] = useState(PRESETS[0].visionTitle);
  const [visionDesc, setVisionDesc] = useState(PRESETS[0].visionDesc);
  const [visionImage, setVisionImage] = useState(PRESETS[0].imageUrl);
  const [visionHabit, setVisionHabit] = useState(PRESETS[0].habit);
  const [category, setCategory] = useState<GoalPreset["category"]>(PRESETS[0].category);

  // Step 3: Timer & Visualization
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [timerActive, setTimerActive] = useState(false);

  const applyPreset = (preset: GoalPreset) => {
    setSelectedPresetId(preset.id);
    setIsCustom(false);
    setAffirmationText(preset.affirmation);
    setVisionTitle(preset.visionTitle);
    setVisionDesc(preset.visionDesc);
    setVisionImage(preset.imageUrl);
    setVisionHabit(preset.habit);
    setCategory(preset.category);
    soundFX.playClick();
  };

  const applyCustom = () => {
    setIsCustom(true);
    const wish = customWish.trim() || "My Dream Life";
    setAffirmationText(`I am deeply grateful now that ${wish.toLowerCase()} is unfolding in my life.`);
    setVisionTitle(wish);
    setVisionDesc(`Experiencing the joy, relief, and gratitude of living: ${wish}`);
    setVisionImage("https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80");
    setVisionHabit("Spend 5 minutes every day taking 1 concrete action towards this goal");
    setCategory("confidence");
    soundFX.playClick();
  };

  useEffect(() => {
    if (step !== 3 || !timerActive) return;
    const timer = setTimeout(() => {
      if (secondsLeft <= 1) {
        soundFX.playStepChime(5);
        setSecondsLeft(0);
        setTimerActive(false);
        setStep(4);
      } else {
        setSecondsLeft((prev) => prev - 1);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [step, timerActive, secondsLeft]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const handleStartStep3 = () => {
    setSecondsLeft(30);
    setTimerActive(true);
    setStep(3);
    soundFX.playStepChime(2);
  };

  const handleCompleteStep3 = () => {
    setTimerActive(false);
    soundFX.playStepChime(4);
    setStep(4);
  };

  const handleFinalSave = () => {
    soundFX.playHyperspaceWarp();
    onComplete({
      affirmationText,
      category,
      visionTitle,
      visionDescription: visionDesc,
      visionImageUrl: visionImage,
      visionHabit,
    });
    onClose();
  };

  const getStep3Prompt = () => {
    if (secondsLeft > 24) return "Take a slow, deep breath in... and let your shoulders drop.";
    if (secondsLeft > 18) return "Imagine your wish has ALREADY come true today. How does that feel?";
    if (secondsLeft > 12) return "Notice the warm relief and gentle smile on your face.";
    if (secondsLeft > 6) return "Feel genuine gratitude in your chest: 'It is done. Thank you.'";
    return "Softly open your eyes. You have anchored this reality in your mind.";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label="Manifest Quickstart Wizard"
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#111524]/65 dark:bg-[#06080F]/80 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 rounded-xl max-w-2xl w-full shadow-xl overflow-hidden my-auto"
          >
          {/* Top Progress Bar (transform scaleX only) */}
          <div className="bg-[#EEF3F8] dark:bg-[#0E121E] h-1.5 w-full overflow-hidden">
            <div
              className="bg-[#C53024] dark:bg-[#F26457] h-full w-full origin-left transition-transform duration-200"
              style={{ transform: `scaleX(${step / 4})` }}
            />
          </div>

          {/* Modal Header */}
          <div className="p-4 sm:p-5 border-b border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between gap-2 bg-[#F7FAFD] dark:bg-[#121726]">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#C53024] dark:bg-[#F26457] text-white dark:text-[#0E121E] font-mono font-bold text-xs flex items-center justify-center">
                {step}
              </span>
              <span className="font-mono text-xs font-bold text-[#4A5568] dark:text-[#98A4BE]">
                Step {step} of 4:{" "}
                {step === 1 && "Choose Your Desire"}
                {step === 2 && "Review Your Blueprint"}
                {step === 3 && "30-Second Feeling Exercise"}
                {step === 4 && "Anchor & Lock It In"}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close wizard"
              className="min-w-[44px] min-h-[44px] rounded-lg text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 sm:p-7 max-h-[72vh] overflow-y-auto space-y-5 custom-scrollbar">
            {/* Step 1: Pick a Desire */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                    What would you love to attract?
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] mt-1">
                    Pick whatever feels most exciting or important right now. There are no wrong answers.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PRESETS.map((p) => {
                    const isSelected = !isCustom && selectedPresetId === p.id;
                    const Icon = p.icon;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => applyPreset(p)}
                        className={`p-4 rounded-xl text-left border transition-colors flex items-start gap-3 relative min-h-[44px] cursor-pointer ${
                          isSelected
                            ? "border-[#C53024] dark:border-[#F26457] bg-[#FDECEB]/70 dark:bg-[#F26457]/12 shadow-[2px_2px_0px_#C53024]"
                            : "border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] hover:border-[#1E449E] dark:hover:border-[#6B94FF]"
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${
                            isSelected
                              ? "bg-[#C53024] dark:bg-[#F26457] border-[#C53024] dark:border-[#F26457] text-white dark:text-[#0E121E]"
                              : "bg-white dark:bg-[#161B2A] border-[#111524]/15 dark:border-[#F3F6FA]/14 text-[#1E449E] dark:text-[#6B94FF]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="space-y-1 pr-5">
                          <h4 className="text-sm font-bold text-[#111524] dark:text-[#F3F6FA]">
                            {p.title}
                          </h4>
                          <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] leading-snug">
                            {p.subtitle}
                          </p>
                        </div>
                        {isSelected && (
                          <div className="absolute top-3 right-3 w-5 h-5 rounded-md bg-[#C53024] dark:bg-[#F26457] text-white dark:text-[#0E121E] flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Custom input toggle */}
                <div
                  className={`p-4 rounded-xl border transition-colors space-y-2.5 ${
                    isCustom
                      ? "border-[#C53024] dark:border-[#F26457] bg-[#FDECEB]/60 dark:bg-[#F26457]/12 shadow-[2px_2px_0px_#C53024]"
                      : "border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => applyCustom()}
                    className="flex items-center gap-2 cursor-pointer min-h-[44px] w-full text-left"
                  >
                    <Sparkles className="w-4 h-4 text-[#C53024] dark:text-[#F26457] flex-shrink-0" />
                    <span className="text-sm font-bold text-[#111524] dark:text-[#F3F6FA]">
                      Or type your own custom goal
                    </span>
                  </button>
                  <input
                    value={customWish}
                    onFocus={() => applyCustom()}
                    onChange={(e) => {
                      setCustomWish(e.target.value);
                      setIsCustom(true);
                      const wish = e.target.value.trim() || "My Dream Life";
                      setAffirmationText(
                        `I am deeply grateful now that ${wish.toLowerCase()} is unfolding in my life.`
                      );
                      setVisionTitle(wish);
                      setVisionDesc(`Living and enjoying: ${wish}`);
                    }}
                    placeholder="e.g., Passing my driving test with ease, landing a dream client, or buying my first car"
                    className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-white dark:bg-[#161B2A] px-3.5 py-2.5 min-h-[44px] text-xs sm:text-sm outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] text-[#111524] dark:text-[#F3F6FA]"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playStepChime(1);
                      setStep(2);
                    }}
                    className="w-full py-3 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Next: View Your Manifestation Blueprint</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Review Blueprint */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                    Here is your 3-Part Blueprint
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] mt-1">
                    We automatically created your affirmation, vision picture, and daily micro-habit. You can edit any of them.
                  </p>
                </div>

                {/* 1. Affirmation */}
                <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#C53024] dark:text-[#F26457]">
                      1. Your Daily Affirmation
                    </span>
                    <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                      (Say this once a day)
                    </span>
                  </div>
                  <textarea
                    value={affirmationText}
                    onChange={(e) => setAffirmationText(e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-white dark:bg-[#161B2A] p-3 text-xs sm:text-sm font-serif font-medium outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] text-[#111524] dark:text-[#F3F6FA] resize-none"
                  />
                </div>

                {/* 2. Vision Picture */}
                <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 space-y-2">
                  <span className="font-mono text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] block">
                    2. Your Visual Anchor
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-20 h-14 rounded-lg overflow-hidden bg-[#121726] border border-[#111524]/15 dark:border-[#F3F6FA]/15 flex-shrink-0">
                      <div
                        role="img"
                        aria-label={visionTitle}
                        className="w-full h-full bg-cover bg-center"
                        style={{ backgroundImage: `url(${visionImage})` }}
                      />
                    </div>
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <input
                        value={visionTitle}
                        onChange={(e) => setVisionTitle(e.target.value)}
                        placeholder="Vision Title"
                        className="w-full text-xs sm:text-sm font-bold bg-transparent outline-none border-b border-[#111524]/15 dark:border-[#F3F6FA]/15 pb-1 text-[#111524] dark:text-[#F3F6FA] min-h-[44px]"
                      />
                      <input
                        value={visionDesc}
                        onChange={(e) => setVisionDesc(e.target.value)}
                        placeholder="Short description"
                        className="w-full text-xs text-[#4A5568] dark:text-[#98A4BE] bg-transparent outline-none min-h-[44px]"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Daily Action Bridge */}
                <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#B45309] dark:text-[#F5B942]">
                      3. The Action Bridge (1 Micro-Habit)
                    </span>
                    <span className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE]">
                      (Daily physical anchor)
                    </span>
                  </div>
                  <input
                    value={visionHabit}
                    onChange={(e) => setVisionHabit(e.target.value)}
                    placeholder="e.g., 2 minute morning stretch"
                    className="w-full rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/18 bg-white dark:bg-[#161B2A] px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-medium outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] text-[#111524] dark:text-[#F3F6FA]"
                  />
                  <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                    This tiny physical action convinces your brain that you are serious and actively moving towards your goal.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] rounded-lg text-xs font-bold hover:border-[#1E449E] min-h-[44px] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStartStep3}
                    className="flex-1 py-2.5 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Next: 30-Second Feeling Exercise</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: 30-Second Guided Immersion */}
            {step === 3 && (
              <div className="text-center space-y-6 py-2">
                <div className="space-y-1.5">
                  <h3 className="text-xl sm:text-2xl font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                    Feel It For 30 Seconds
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-sm mx-auto">
                    Manifestation works through emotion. When you feel the relief of having it, your brain starts treating it as real.
                  </p>
                </div>

                {/* Risograph Registration Dial */}
                <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#1E449E]/45 dark:border-[#6B94FF]/45" />
                  <div className="absolute inset-2.5 rounded-full border border-[#B45309]/45 dark:border-[#F5B942]/45" />

                  <div className="w-32 h-32 rounded-full bg-[#C53024] dark:bg-[#F26457] border border-[#111524]/25 dark:border-[#F3F6FA]/30 shadow-[2px_2px_0px_#1E449E] flex flex-col items-center justify-center text-white dark:text-[#0E121E] relative z-10">
                    <span className="text-4xl font-extrabold font-display font-numeric">
                      {secondsLeft}
                    </span>
                    <span className="font-mono text-[11px] font-bold opacity-90">seconds</span>
                  </div>
                </div>

                {/* Guided Prompts */}
                <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 max-w-md mx-auto">
                  <p className="text-xs sm:text-sm font-serif italic font-medium text-[#111524] dark:text-[#F3F6FA] leading-relaxed">
                    &ldquo;{getStep3Prompt()}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={handleCompleteStep3}
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg border border-[#111524]/20 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] min-h-[44px] cursor-pointer"
                  >
                    <span>I Feel It (Skip Timer)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Celebration & 1-Click Save */}
            {step === 4 && (
              <div className="text-center space-y-6 py-2">
                <div className="w-16 h-16 rounded-xl bg-[#1E449E] dark:bg-[#6B94FF] text-white dark:text-[#0E121E] border-2 border-[#111524] dark:border-[#F3F6FA]/30 shadow-[3px_3px_0px_#C53024] flex items-center justify-center mx-auto">
                  <Check className="w-8 h-8 stroke-[2.5]" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                    You Just Did It!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] max-w-md mx-auto leading-relaxed">
                    See? Manifestation is not hard at all. You just gave your brain a crystal-clear target, generated positive feeling, and linked a tiny daily action.
                  </p>
                </div>

                {/* Summary Card */}
                <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 text-left max-w-md mx-auto space-y-2.5">
                  <span className="font-mono text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] block">
                    What We Are Saving For You:
                  </span>
                  <div className="space-y-2 text-xs text-[#111524] dark:text-[#F3F6FA] font-medium">
                    <div className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#C53024] dark:text-[#F26457] flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Daily Affirmation:</strong> &ldquo;{affirmationText.slice(0, 48)}
                        {affirmationText.length > 48 ? "..." : ""}&rdquo;
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#C53024] dark:text-[#F26457] flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Vision Board Card:</strong> {visionTitle}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#C53024] dark:text-[#F26457] flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Micro-Habit:</strong> {visionHabit}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleFinalSave}
                  className="w-full py-3 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Lock It In &amp; Open My Sanctuary</span>
                </button>
              </div>
            )}
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
