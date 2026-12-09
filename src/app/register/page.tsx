"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Shield,
  BookOpen,
  Award,
  ClipboardCheck,
  Sun,
  Moon,
} from "lucide-react";
import RitualisLogo from "@/components/RitualisLogo";

const DEMO_STORAGE_KEY = "ritualis_demo_v1";

function mapRegisterError(err: unknown, fallback: string): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";
  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/popup-closed-by-user":
      return "Google sign-up window was closed before completing.";
    case "auth/popup-blocked":
      return "Browser blocked the pop-up window. Please click 'Sign up with Google' again or allow pop-ups in your browser's address bar.";
    case "auth/network-request-failed":
      return "Network error. Please check your connection and try again.";
    default:
      return err instanceof Error && err.message ? err.message : fallback;
  }
}

export default function RegisterPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [successAnimation, setSuccessAnimation] = useState(false);
  const [demoNotice, setDemoNotice] = useState<{ active: boolean; count: number }>({
    active: false,
    count: 0,
  });

  useEffect(() => {
    if (user) {
      router.replace("/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          router.replace("/dashboard");
        }
      })
      .catch((err) => {
        console.error("Redirect registration result error:", err);
      });
  }, [router]);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromDemoParam = params.get("from") === "demo";
      const raw = localStorage.getItem(DEMO_STORAGE_KEY);
      let count = 0;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          count = parsed.length;
        }
      }
      if (fromDemoParam || count > 0) {
        setDemoNotice({ active: true, count });
      }
    } catch {
      // Ignore storage parsing or access issues
    }
  }, []);

  const getPasswordStrength = () => {
    if (!password) {
      return { text: "", color: "bg-[#4A5568]", ratio: 0 };
    }
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (score <= 1) {
      return { text: "Basic", color: "bg-[#4A5568] dark:bg-[#98A4BE]", ratio: 0.2 };
    }
    if (score <= 2) {
      return { text: "Fair", color: "bg-[#B45309] dark:bg-[#F5B942]", ratio: 0.4 };
    }
    if (score <= 3) {
      return { text: "Good", color: "bg-[#1E449E] dark:bg-[#6B94FF]", ratio: 0.6 };
    }
    if (score <= 4) {
      return { text: "Strong", color: "bg-[#1E449E] dark:bg-[#6B94FF]", ratio: 0.8 };
    }
    return { text: "Great", color: "bg-[#C53024] dark:bg-[#F26457]", ratio: 1 };
  };

  const handleRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email || !password || !confirmPassword) {
      setError("All fields are required");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setInfo("");
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(result.user);
      setSuccessAnimation(true);
    } catch (err: unknown) {
      setError(mapRegisterError(err, "Registration failed"));
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      setLoading(true);
      setError("");
      setInfo("");
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      try {
        await signInWithPopup(auth, provider);
        router.push("/dashboard");
      } catch (popupErr: unknown) {
        const code =
          typeof popupErr === "object" && popupErr !== null && "code" in popupErr
            ? String((popupErr as { code?: unknown }).code)
            : "";
        if (code === "auth/popup-blocked" || code === "auth/cancelled-popup-request") {
          setInfo("Pop-up was blocked by browser. Redirecting you to Google sign-in...");
          await signInWithRedirect(auth, provider);
          return;
        }
        throw popupErr;
      }
    } catch (err: unknown) {
      setError(mapRegisterError(err, "Google registration failed"));
      setLoading(false);
    }
  };

  const toggleTheme = () => {
    const currentlyDark =
      resolvedTheme === "dark" ||
      (typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark"));
    setTheme(currentlyDark ? "light" : "dark");
  };

  const strength = getPasswordStrength();

  const studioHighlights = [
    {
      icon: CheckCircle2,
      tone: "text-[#C53024] dark:text-[#F26457]",
      title: "Three Habit Engines",
      detail: "Boolean stamps, numeric counters, and abstinence day logs",
    },
    {
      icon: Shield,
      tone: "text-[#B45309] dark:text-[#F5B942]",
      title: "Two Weekly Streak Shields",
      detail: "Protect active streaks during travel or intentional rest days",
    },
    {
      icon: BookOpen,
      tone: "text-[#1E449E] dark:text-[#6B94FF]",
      title: "Codex Ruled Journal",
      detail: "Ruled, dot-grid, square-grid, and blank spreads with mood logs",
    },
    {
      icon: Award,
      tone: "text-[#C53024] dark:text-[#F26457]",
      title: "75 Progression Badges & Telemetry",
      detail: "13 charts, Pomodoro focus timer, CSV and PDF report export",
    },
  ];

  return (
    <div className="min-h-screen bg-[#EEF3F8] dark:bg-[#0E121E] text-[#111524] dark:text-[#F3F6FA] flex flex-col lg:flex-row overflow-x-hidden">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#EEF3F8]/95 dark:bg-[#0E121E]/95 border-b border-[#111524]/14 dark:border-[#F3F6FA]/14 px-4 h-16 flex items-center justify-between gap-2">
        <Link href="/" className="inline-flex items-center min-h-[44px]">
          <RitualisLogo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-[#111524]/18 dark:border-[#F3F6FA]/25 bg-white dark:bg-[#161B2A] flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors"
          >
            <Sun className="w-4 h-4 text-[#F5B942] hidden dark:block" />
            <Moon className="w-4 h-4 text-[#1E449E] dark:hidden" />
          </button>
          <Link
            href="/login"
            className="inline-flex items-center px-3 py-2 rounded-lg border border-[#111524]/18 dark:border-[#F3F6FA]/25 bg-white dark:bg-[#161B2A] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors min-h-[44px]"
          >
            Sign in
          </Link>
        </div>
      </header>

      {/* Left Studio Overview Column (Desktop) */}
      <aside className="hidden lg:flex lg:w-1/2 flex-col justify-between p-6 xl:p-10 bg-[#E3EAF2]/65 dark:bg-[#121726] border-r border-[#111524]/15 dark:border-[#F3F6FA]/14">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center min-h-[44px]">
            <RitualisLogo size="hero" subtitle="Daily Habit Studio" />
          </Link>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded border border-[#1E449E]/35 bg-white dark:bg-[#161B2A] text-[#1E449E] dark:text-[#6B94FF]">
            Free Workspace
          </span>
        </div>

        <div className="max-w-lg mx-auto w-full space-y-5 my-4">
          <div className="space-y-2">
            <h2 className="display-section text-[#111524] dark:text-[#F3F6FA]">
              A quieter, steadier ledger for daily habits.
            </h2>
            <p className="text-sm text-[#4A5568] dark:text-[#98A4BE] leading-relaxed">
              Create your personal studio workspace synced across desktop and mobile PWA. Start from scratch, pick from 20 templates, or import your live demo habits.
            </p>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#1E449E]/40 dark:border-[#6B94FF]/38 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] p-4 space-y-2.5">
            {studioHighlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 p-2.5 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] border border-[#111524]/12 dark:border-[#F3F6FA]/12"
                >
                  <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${item.tone}`} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold font-display text-[#111524] dark:text-[#F3F6FA]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#4A5568] dark:text-[#98A4BE] mt-0.5 leading-snug">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
          <span>20 curated templates included</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-bold text-[#1E449E] dark:text-[#6B94FF] hover:text-[#C53024] dark:hover:text-[#F26457] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to homepage</span>
          </Link>
        </div>
      </aside>

      {/* Right Registration Form Column */}
      <main className="flex-1 flex flex-col justify-between p-4 sm:p-6 lg:p-6 relative">
        {/* Desktop Top Utility Row (aside already provides Back to homepage) */}
        <div className="hidden lg:flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-[#111524]/18 dark:border-[#F3F6FA]/25 bg-white dark:bg-[#161B2A] flex items-center justify-center text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors"
          >
            <Sun className="w-4 h-4 text-[#F5B942] hidden dark:block" />
            <Moon className="w-4 h-4 text-[#1E449E] dark:hidden" />
          </button>
        </div>

        {/* Registration Paper Card */}
        <div className="w-full max-w-md mx-auto my-auto py-1">
          <div className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/20 p-4 sm:p-5">
            <div className="mb-3">
              <h1 className="text-2xl font-extrabold tracking-tight font-display text-[#111524] dark:text-[#F3F6FA]">
                Create Account
              </h1>
              <p className="text-[#4A5568] dark:text-[#98A4BE] text-xs sm:text-sm mt-0.5">
                Sync habits, Streak Shields, and daily reflections in one account.
              </p>
            </div>

            {/* Cobalt Demo Carryover Notice */}
            {demoNotice.active && (
              <div className="mb-3 p-2.5 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/14 border border-[#1E449E]/40 dark:border-[#6B94FF]/40 flex items-start gap-2.5">
                <ClipboardCheck className="w-4 h-4 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-display font-bold text-[#1E449E] dark:text-[#6B94FF] leading-tight">
                    Interactive demo habits ready to import
                  </p>
                  <p className="text-[11px] text-[#111524]/85 dark:text-[#F3F6FA]/85 mt-0.5 leading-snug">
                    {demoNotice.count > 0
                      ? `${demoNotice.count} saved demo ${demoNotice.count === 1 ? "habit" : "habits"} will load on /dashboard after signup.`
                      : "Your live demo habits will be ready on /dashboard after signup."}
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-3 p-2.5 rounded-lg bg-[#FDECEB] dark:bg-[#F26457]/14 border border-[#C53024]/45 dark:border-[#F26457]/45 text-[#C53024] dark:text-[#F26457] text-xs font-semibold flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div
                role="status"
                className="mb-3 p-2.5 rounded-lg bg-[#E9EFFC] dark:bg-[#6B94FF]/14 border border-[#1E449E]/40 dark:border-[#6B94FF]/40 text-[#1E449E] dark:text-[#6B94FF] text-xs font-semibold flex items-center gap-2"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#1E449E] dark:bg-[#6B94FF] flex-shrink-0" />
                <span>{info}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={loading}
              className="w-full min-h-[44px] flex items-center justify-center gap-3 px-4 py-2 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437] border border-[#111524]/25 dark:border-[#F3F6FA]/25 text-[#111524] dark:text-[#F3F6FA] font-bold text-sm riso-stamp-btn disabled:opacity-50 mb-3"
            >
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.56c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.11c-.22-.66-.35-1.36-.35-2.11s.13-1.45.35-2.11V7.05H2.18A10.97 10.97 0 001 12c0 1.78.43 3.46 1.18 4.95l3.66-2.84z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51z" />
              </svg>
              <span>Sign up with Google</span>
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="flex-1 h-px bg-[#111524]/14 dark:bg-[#F3F6FA]/14" />
              <span className="text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
                or with email
              </span>
              <div className="flex-1 h-px bg-[#111524]/14 dark:bg-[#F3F6FA]/14" />
            </div>

            <form onSubmit={handleRegister} className="space-y-2.5">
              <div>
                <label
                  htmlFor="register-email"
                  className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1 block"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#4A5568] dark:text-[#98A4BE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@studio.app"
                    required
                    className="w-full min-h-[44px] rounded-lg border border-[#111524]/22 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] pl-10 pr-4 py-2 text-base sm:text-sm text-[#111524] dark:text-[#F3F6FA] placeholder:text-[#4A5568]/65 dark:placeholder:text-[#98A4BE]/60 outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] focus:bg-white dark:focus:bg-[#121726] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="register-password"
                  className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1 block"
                >
                  Create Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#4A5568] dark:text-[#98A4BE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    required
                    className="w-full min-h-[44px] rounded-lg border border-[#111524]/22 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] pl-10 pr-12 py-2 text-base sm:text-sm text-[#111524] dark:text-[#F3F6FA] placeholder:text-[#4A5568]/65 dark:placeholder:text-[#98A4BE]/60 outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] focus:bg-white dark:focus:bg-[#121726] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {password && (
                  <div className="mt-1.5 flex items-center gap-2.5">
                    <div className="flex-1 h-1.5 bg-[#111524]/10 dark:bg-[#F3F6FA]/12 rounded-full overflow-hidden">
                      <div
                        className={`w-full h-full ${strength.color} rounded-full origin-left transition-transform duration-200 ease-out`}
                        style={{ transform: `scaleX(${strength.ratio})` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#4A5568] dark:text-[#98A4BE]">
                      {strength.text}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] mb-1 block"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#4A5568] dark:text-[#98A4BE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    required
                    className="w-full min-h-[44px] rounded-lg border border-[#111524]/22 dark:border-[#F3F6FA]/20 bg-[#F7FAFD] dark:bg-[#0E121E] pl-10 pr-12 py-2 text-base sm:text-sm text-[#111524] dark:text-[#F3F6FA] placeholder:text-[#4A5568]/65 dark:placeholder:text-[#98A4BE]/60 outline-none focus:border-[#1E449E] dark:focus:border-[#6B94FF] focus:bg-white dark:focus:bg-[#121726] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                    }
                    className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-[#C53024] dark:text-[#F26457] mt-1 font-semibold">
                    Passwords do not match
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-5 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] font-bold text-sm shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn min-h-[44px] disabled:opacity-50 flex items-center justify-center gap-2 mt-1"
              >
                {loading ? (
                  <span>Creating account...</span>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-3 pt-2.5 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-xs text-[#4A5568] dark:text-[#98A4BE]">
              <span>Already have an account?</span>
              <Link
                href="/login"
                className="inline-flex items-center gap-1 min-h-[44px] px-1.5 font-bold text-[#1E449E] dark:text-[#6B94FF] hover:text-[#C53024] dark:hover:text-[#F26457]"
              >
                <span>Sign in</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:hidden mt-3 flex justify-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-mono font-bold text-[#4A5568] dark:text-[#98A4BE] hover:text-[#111524] dark:hover:text-[#F3F6FA] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to homepage</span>
            </Link>
          </div>
        </div>

        <div className="hidden lg:block text-center text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
          Ritualis · Daylight Paper &amp; Inkwell Workspace
        </div>
      </main>

      {/* Account Created Stamp Modal */}
      <AnimatePresence>
        {successAnimation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label="Account Created"
            className="fixed inset-0 bg-[#111524]/70 dark:bg-[#06080F]/80 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="bg-white dark:bg-[#161B2A] rounded-xl p-7 sm:p-8 border border-[#111524]/25 dark:border-[#F3F6FA]/25 shadow-xl text-center max-w-sm w-full"
            >
              <div className="w-14 h-14 bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border border-[#1E449E]/35 dark:border-[#6B94FF]/35 rounded-xl flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-extrabold font-display mb-1.5 text-[#111524] dark:text-[#F3F6FA]">
                Account Created
              </h3>
              <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#98A4BE] mb-5 leading-relaxed">
                A verification link has been sent to <span className="font-mono font-semibold text-[#111524] dark:text-[#F3F6FA]">{email}</span>. Verify your inbox, then sign in to open your Today board.
              </p>
              <Link
                href="/login"
                className="w-full min-h-[46px] py-3 px-4 bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] rounded-lg font-bold text-sm shadow-[2px_2px_0px_#111524] riso-stamp-btn inline-flex items-center justify-center gap-2"
              >
                <span>Proceed to Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
