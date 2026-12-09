"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  X,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Compass,
  Zap,
  Share2,
  Lightbulb,
} from "lucide-react";
import { soundFX } from "@/lib/soundEffects";
import { useToast } from "@/components/Toast";

interface ManifestationGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenWizard: () => void;
}

export default function ManifestationGuideModal({
  isOpen,
  onClose,
  onOpenWizard,
}: ManifestationGuideModalProps) {
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"basics" | "myths" | "share">("basics");

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const friendMessage = `Hey! Here is how manifestation works in 3 practical steps:

1. Clear Target: Pick ONE thing you want clearly (e.g., waking up fit & energized, landing a better role, or preparing well for exams).
2. Brief Daily Pause: Take a quiet daily moment to notice how relieved, steady, and prepared you'll feel once it is achieved.
3. The Action Bridge: Do 1 tiny daily habit that moves you closer (drink a tall glass of water, write 1 line, or finish 1 set).

You DO NOT need to force constant positivity all day long, and you don't need complicated rituals. If you can picture the outcome and take 1 small step, you can practice it.`;

  const copyForFriend = () => {
    navigator.clipboard.writeText(friendMessage);
    setCopied(true);
    soundFX.playClick();
    addToast("success", "Copied to clipboard! Send this to your friend.");
    setTimeout(() => setCopied(false), 3000);
  };

  const tabs: { key: "basics" | "myths" | "share"; label: string; icon: typeof Compass }[] = [
    { key: "basics", label: "The 3-Step Formula", icon: Compass },
    { key: "myths", label: "3 Common Myths", icon: AlertCircle },
    { key: "share", label: "Text Your Friend", icon: Share2 },
  ];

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
          aria-label="Manifestation Guide"
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#111524]/65 dark:bg-[#06080F]/80 flex items-center justify-center p-3.5 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/18 rounded-xl max-w-2xl w-full shadow-xl overflow-hidden my-auto"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 bg-[#F7FAFD] dark:bg-[#121726] border-b border-[#111524]/14 dark:border-[#F3F6FA]/14 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#C53024] dark:bg-[#F26457] text-white dark:text-[#0E121E] border border-[#111524]/25 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-extrabold font-display text-[#111524] dark:text-[#F3F6FA]">
                      Manifestation Explained Simply
                    </h2>
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 text-[#1E449E] dark:text-[#6B94FF]">
                    Beginner Friendly
                  </span>
                </div>
                <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] mt-1">
                  Zero jargon. Why it is not hard, how it actually works, and how anyone can do it.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close guide modal"
              className="min-w-[44px] min-h-[44px] rounded-lg text-[#4A5568] hover:text-[#111524] dark:text-[#98A4BE] dark:hover:text-[#F3F6FA] hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sub Navigation */}
          <div className="px-5 sm:px-6 pt-4">
            <div className="flex flex-wrap sm:flex-nowrap gap-1.5 p-1 rounded-xl bg-[#EEF3F8] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14">
              {tabs.map((tab) => {
                const active = activeTab === tab.key;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.key);
                      soundFX.playClick();
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-bold min-h-[44px] transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? "bg-[#1E449E] text-white dark:bg-[#6B94FF] dark:text-[#0E121E] shadow-[2px_2px_0px_#111524]"
                        : "text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content Area */}
          <div className="p-5 sm:p-6 max-h-[62vh] overflow-y-auto space-y-4 custom-scrollbar">
            {/* TAB 1: THE BASICS */}
            {activeTab === "basics" && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#FEF3C7] dark:bg-[#F5B942]/12 border border-[#B45309]/30 dark:border-[#F5B942]/35 text-[#111524] dark:text-[#F3F6FA] text-xs sm:text-sm leading-relaxed">
                  <div className="flex items-center gap-2 font-bold text-[#B45309] dark:text-[#F5B942]">
                    <Lightbulb className="w-4 h-4 flex-shrink-0" />
                    <span>What is it really?</span>
                  </div>
                  <p className="mt-1.5">
                    Manifestation is simply <strong>turning a thought into reality</strong>. You already do it daily: when you think &ldquo;I want coffee&rdquo;, you stand up, brew it, and drink it. For bigger goals (fitness, money, confidence), you follow the exact same 3 steps:
                  </p>
                </div>

                <div className="grid gap-3">
                  <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/15 border border-[#C53024]/30 text-[#C53024] dark:text-[#F26457] flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                      1
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-[#111524] dark:text-[#F3F6FA]">
                        Clear Target (Tell Your Brain What You Want)
                      </h4>
                      <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] mt-1 leading-relaxed">
                        Your brain is like Google Maps: if you type &ldquo;somewhere nice&rdquo;, it gets confused. But if you type &ldquo;wake up full of energy at 7am&rdquo;, it has a clear destination to work towards.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] dark:bg-[#F5B942]/15 border border-[#B45309]/30 text-[#B45309] dark:text-[#F5B942] flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                      2
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-[#111524] dark:text-[#F3F6FA]">
                        Brief Daily Immersion (Expectation &amp; Belief)
                      </h4>
                      <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] mt-1 leading-relaxed">
                        Once a day, pause for a quiet half-minute. Imagine how relieved and proud you will feel when your goal is reached. This steadies your attention and builds practical self-trust.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/15 dark:border-[#F3F6FA]/14 flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 text-[#1E449E] dark:text-[#6B94FF] flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                      3
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-[#111524] dark:text-[#F3F6FA]">
                        The Action Bridge (1 Micro-Habit Daily)
                      </h4>
                      <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] mt-1 leading-relaxed">
                        Wishing without action is just daydreaming. You do <strong>1 tiny step</strong> every day (drink 1 glass of water, read 2 pages, or send 1 message). The action builds confidence and turns your dream into physical reality.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenWizard();
                    }}
                    className="w-full py-3 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] text-xs sm:text-sm font-bold shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Open Guided Quickstart Wizard</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: MYTHS */}
            {activeTab === "myths" && (
              <div className="space-y-3.5">
                <div className="p-4 rounded-xl border border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] space-y-2">
                  <div className="flex items-start gap-2 text-[#C53024] dark:text-[#F26457] font-bold text-xs">
                    <X className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>Myth 1: &ldquo;I have to force constant positivity all day or it fails.&rdquo;</span>
                  </div>
                  <div className="flex items-start gap-2 text-[#111524] dark:text-[#F3F6FA] text-xs pl-6">
                    <CheckCircle2 className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Truth:</strong> Nobody stays upbeat every waking hour. Doubts, fatigue, and low moods are completely normal. Spending just a <strong>quiet daily moment</strong> refocusing on your direction is enough to keep moving forward.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] space-y-2">
                  <div className="flex items-start gap-2 text-[#C53024] dark:text-[#F26457] font-bold text-xs">
                    <X className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>Myth 2: &ldquo;It&apos;s magic. A bag of money will fall through my roof.&rdquo;</span>
                  </div>
                  <div className="flex items-start gap-2 text-[#111524] dark:text-[#F3F6FA] text-xs pl-6">
                    <CheckCircle2 className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Truth:</strong> Manifestation doesn&apos;t magically drop things on your couch. It tunes your brain&apos;s natural filter so you suddenly spot great opportunities, helpful people, and creative ideas that you were ignoring before.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] space-y-2">
                  <div className="flex items-start gap-2 text-[#C53024] dark:text-[#F26457] font-bold text-xs">
                    <X className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>Myth 3: &ldquo;It requires weird frequencies and complicated rituals.&rdquo;</span>
                  </div>
                  <div className="flex items-start gap-2 text-[#111524] dark:text-[#F3F6FA] text-xs pl-6">
                    <CheckCircle2 className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Truth:</strong> Techniques like writing things down (3-6-9) or making vision boards are simply fun games to keep your goal in mind. If you can daydream and write 1 line, you can do it!
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: SHARE WITH A FRIEND */}
            {activeTab === "share" && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#E9EFFC] dark:bg-[#6B94FF]/15 border border-[#1E449E]/30 dark:border-[#6B94FF]/35 text-xs text-[#111524] dark:text-[#F3F6FA]">
                  <span className="font-bold text-[#1E449E] dark:text-[#6B94FF]">
                    Share this with your friend right now:
                  </span>{" "}
                  It explains everything in plain English with zero confusion.
                </div>

                <div className="p-4 rounded-xl bg-[#0E121E] text-[#F3F6FA] font-sans text-xs leading-relaxed border border-[#111524] dark:border-[#F3F6FA]/20 whitespace-pre-line">
                  {friendMessage}
                </div>

                <button
                  type="button"
                  onClick={copyForFriend}
                  className={`w-full py-3 rounded-lg text-xs sm:text-sm font-bold transition-colors shadow-[2px_2px_0px_#111524] riso-stamp-btn min-h-[44px] flex items-center justify-center gap-2 cursor-pointer ${
                    copied
                      ? "bg-[#1E449E] dark:bg-[#6B94FF] text-white dark:text-[#0E121E]"
                      : "bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E]"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Text Message for My Friend</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 sm:p-5 bg-[#F7FAFD] dark:bg-[#121726] border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex items-center justify-between text-xs text-[#4A5568] dark:text-[#98A4BE]">
            <span>Keep it simple. Trust yourself.</span>
            <button
              type="button"
              onClick={onClose}
              className="font-bold text-[#111524] dark:text-[#F3F6FA] hover:underline px-3 min-h-[44px] inline-flex items-center cursor-pointer"
            >
              Close
            </button>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
