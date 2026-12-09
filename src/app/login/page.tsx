"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Check,
  Shield,
  Sun,
  Moon,
} from "lucide-react";
import RitualisLogo from "@/components/RitualisLogo";

function mapLoginError(err: unknown, fallback: string): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please check your credentials and try again.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many sign-in attempts. Please wait a moment and try again.";
    case "auth/popup-closed-by-user":
      return "Google sign-in window was closed before completing.";
    case "auth/popup-blocked":
      return "Browser blocked the pop-up window. Please click 'Continue with Google' again or allow pop-ups in your browser's address bar.";
    case "auth/network-request-failed":
      return "Network error. Please check your connection and try again.";
    default:
      return err instanceof Error && err.message ? err.message : fallback;
  }
}

const STUDIO_PREVIEW_ROWS = [
  {
    name: "Morning Sunlight & Mobility",
    meta: "Morning · 14d streak",
    state: "done" as const,
  },
  {
    name: "Drink 8 glasses mineral water",
    meta: "Anytime · 6/8 glasses",
    state: "progress" as const,
  },
  {
    name: "Read 20 pages non-fiction",
    meta: "Evening · Streak Shield",
    state: "shield" as const,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [successAnimation, setSuccessAnimation] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace("/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          setSuccessAnimation(true);
          setTimeout(() => router.replace("/dashboard"), 900);
        }
      })
      .catch((err) => {
        console.error("Redirect login result error:", err);
      });
  }, [router]);

  const handleEmailLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }
    try {
      setLoading(true);
      setError("");
      setInfo("");
      setResetSent(false);
      const result = await signInWithEmailAndPassword(auth, email, password);
      await result.user.reload();
      if (!auth.currentUser?.emailVerified) {
        setError("Please verify your email before logging in. Check your inbox.");
        setLoading(false);
        return;
      }
      setSuccessAnimation(true);
      setTimeout(() => router.replace("/dashboard"), 900);
    } catch (err: unknown) {
      setError(mapLoginError(err, "Login failed. Please verify credentials."));
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError("");
      setInfo("");
      setResetSent(false);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      try {
        const result = await signInWithPopup(auth, provider);
        if (!result.user.emailVerified) {
          setError("Google account email is not verified");
          setLoading(false);
          return;
        }
        setSuccessAnimation(true);
        setTimeout(() => router.push("/dashboard"), 900);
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
      setError(mapLoginError(err, "Google sign-in failed"));
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError("Enter your email address to receive password reset instructions");
      return;
    }
    try {
      setError("");
      setInfo("");
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
    } catch (err: unknown) {
      setError(mapLoginError(err, "Failed to send password reset email"));
    }
  };

  const toggleTheme = () => {
    const currentlyDark =
      resolvedTheme === "dark" ||
      (typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark"));
    setTheme(currentlyDark ? "light" : "dark");
  };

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
            href="/register"
            className="inline-flex items-center px-3 py-2 rounded-lg border border-[#111524]/18 dark:border-[#F3F6FA]/25 bg-white dark:bg-[#161B2A] text-xs font-bold text-[#111524] dark:text-[#F3F6FA] hover:border-[#1E449E] transition-colors min-h-[44px]"
          >
            Create account
          </Link>
        </div>
      </header>

      {/* Left Studio Print Column (Desktop) */}
      <aside className="hidden lg:flex lg:w-1/2 flex-col justify-between p-6 xl:p-10 bg-[#E3EAF2]/65 dark:bg-[#121726] border-r border-[#111524]/15 dark:border-[#F3F6FA]/14">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center min-h-[44px]">
            <RitualisLogo size="hero" subtitle="Daily Habit Studio" />
          </Link>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded border border-[#1E449E]/35 bg-white dark:bg-[#161B2A] text-[#1E449E] dark:text-[#6B94FF]">
            Studio Edition
          </span>
        </div>

        <div className="max-w-lg mx-auto w-full space-y-5 my-4">
          <div className="space-y-2">
            <h2 className="display-section text-[#111524] dark:text-[#F3F6FA]">
              Pick up today&apos;s ledger where you left off.
            </h2>
            <p className="text-sm text-[#4A5568] dark:text-[#98A4BE] leading-relaxed">
              Check off daily routines in one tap, step numeric targets, guard busy days with weekly Streak Shields, and reflect in Codex.
            </p>
          </div>

          {/* Focal Specimen Print Plate */}
          <div className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#1E449E]/40 dark:border-[#6B94FF]/38 shadow-[2px_2px_0px_#1E449E] dark:shadow-[2px_2px_0px_#06080F] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#111524]/15 dark:border-[#F3F6FA]/14 bg-[#F7FAFD] dark:bg-[#0E121E] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C53024] dark:bg-[#F26457]" />
                <span className="font-mono text-xs font-bold text-[#111524] dark:text-[#F3F6FA]">
                  STUDIO LOG · SAMPLE SHEET
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] font-numeric">
                3 engines
              </span>
            </div>

            <div className="p-3.5 space-y-2">
              {STUDIO_PREVIEW_ROWS.map((row) => (
                <div
                  key={row.name}
                  className={`rounded-lg border px-3.5 py-2 flex items-center justify-between gap-3 ${
                    row.state === "done"
                      ? "bg-[#FDECEB]/65 dark:bg-[#F26457]/12 border-[#C53024]/40 dark:border-[#F26457]/40"
                      : row.state === "shield"
                      ? "bg-[#FEF3C7]/70 dark:bg-[#F5B942]/12 border-[#B45309]/40 dark:border-[#F5B942]/40"
                      : "bg-[#F7FAFD] dark:bg-[#0E121E] border-[#111524]/15 dark:border-[#F3F6FA]/14"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] truncate">
                      {row.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#4A5568] dark:text-[#98A4BE] mt-0.5">
                      {row.meta}
                    </p>
                  </div>
                  <span
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 font-mono text-xs font-bold ${
                      row.state === "done"
                        ? "bg-[#C53024] border-[#C53024] text-white dark:bg-[#F26457] dark:border-[#F26457] dark:text-[#0E121E]"
                        : row.state === "shield"
                        ? "bg-[#B45309] border-[#B45309] text-white dark:bg-[#F5B942] dark:border-[#F5B942] dark:text-[#0E121E]"
                        : "bg-[#E9EFFC] border-[#1E449E]/35 text-[#1E449E] dark:bg-[#6B94FF]/15 dark:border-[#6B94FF]/40 dark:text-[#6B94FF]"
                    }`}
                  >
                    {row.state === "done" ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : row.state === "shield" ? (
                      <Shield className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      "6/8"
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#111524]/15 dark:border-[#F3F6FA]/14 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-xs font-mono text-[#111524] dark:text-[#F3F6FA]">
            <div className="inline-flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[#C53024] dark:text-[#F26457] flex-shrink-0" />
              <span>Today, week &amp; month views</span>
            </div>
            <div className="inline-flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F5B942] flex-shrink-0" />
              <span>2 weekly Streak Shields</span>
            </div>
            <div className="inline-flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[#1E449E] dark:text-[#6B94FF] flex-shrink-0" />
              <span>13 charts &amp; PDF export</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
          <span>Firebase synced workspace</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-bold text-[#1E449E] dark:text-[#6B94FF] hover:text-[#C53024] dark:hover:text-[#F26457] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to homepage</span>
          </Link>
        </div>
      </aside>

      {/* Right Authentication Form Column */}
      <main className="flex-1 flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative">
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

        {/* Sign-in Paper Card */}
        <div className="w-full max-w-md mx-auto my-auto py-2">
          <div className="rounded-xl bg-white dark:bg-[#161B2A] border border-[#111524]/20 dark:border-[#F3F6FA]/20 p-5 sm:p-6">
            <div className="mb-4">
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-[#111524] dark:text-[#F3F6FA]">
                Sign in to Ritualis
              </h1>
              <p className="text-[#4A5568] dark:text-[#98A4BE] text-sm mt-1">
                Open today&apos;s habit ledger and keep your weekly rhythm on track.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-3.5 p-3 rounded-xl bg-[#FDECEB] dark:bg-[#F26457]/14 border border-[#C53024]/45 dark:border-[#F26457]/45 text-[#C53024] dark:text-[#F26457] text-xs font-semibold flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div
                role="status"
                className="mb-3.5 p-3 rounded-xl bg-[#E9EFFC] dark:bg-[#6B94FF]/14 border border-[#1E449E]/40 dark:border-[#6B94FF]/40 text-[#1E449E] dark:text-[#6B94FF] text-xs font-semibold flex items-center gap-2.5"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#1E449E] dark:bg-[#6B94FF] flex-shrink-0" />
                <span>{info}</span>
              </div>
            )}

            {resetSent && (
              <div
                role="status"
                className="mb-3.5 p-3 rounded-xl bg-[#FEF3C7] dark:bg-[#F5B942]/14 border border-[#B45309]/40 dark:border-[#F5B942]/40 text-[#B45309] dark:text-[#F5B942] text-xs font-semibold flex items-start gap-2.5"
              >
                <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>Password reset link sent to your email address. Check your inbox.</span>
              </div>
            )}

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full min-h-[44px] flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg bg-[#F7FAFD] dark:bg-[#0E121E] hover:bg-[#EEF3F8] dark:hover:bg-[#1D2437] border border-[#111524]/25 dark:border-[#F3F6FA]/25 text-[#111524] dark:text-[#F3F6FA] font-bold text-sm riso-stamp-btn disabled:opacity-50 mb-4"
            >
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[#111524]/14 dark:bg-[#F3F6FA]/14" />
              <span className="text-xs font-mono text-[#4A5568] dark:text-[#98A4BE]">
                or with email
              </span>
              <div className="flex-1 h-px bg-[#111524]/14 dark:bg-[#F3F6FA]/14" />
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-3">
              <div>
                <label
                  htmlFor="login-email"
                  className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA] block mb-1"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#4A5568] dark:text-[#98A4BE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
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
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="text-xs font-bold text-[#111524] dark:text-[#F3F6FA]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="min-h-[44px] px-2 -mr-2 inline-flex items-center text-xs font-bold text-[#1E449E] dark:text-[#6B94FF] hover:text-[#C53024] dark:hover:text-[#F26457] transition-colors whitespace-nowrap"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#4A5568] dark:text-[#98A4BE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-5 rounded-lg bg-[#C53024] hover:bg-[#A9271C] dark:bg-[#F26457] dark:hover:bg-[#FF786B] text-white dark:text-[#0E121E] font-bold text-sm shadow-[2px_2px_0px_#111524] dark:shadow-[2px_2px_0px_#06080F] riso-stamp-btn min-h-[46px] disabled:opacity-50 flex items-center justify-center gap-2 mt-1"
              >
                {loading ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 pt-3 border-t border-[#111524]/12 dark:border-[#F3F6FA]/12 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-xs text-[#4A5568] dark:text-[#98A4BE]">
              <span>New to Ritualis?</span>
              <Link
                href="/register"
                className="inline-flex items-center gap-1 min-h-[44px] px-1.5 font-bold text-[#C53024] dark:text-[#F26457] hover:underline"
              >
                <span>Create account</span>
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

      {/* Sign-in Success Stamp Modal */}
      <AnimatePresence>
        {successAnimation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label="Ledger Unlocked"
            className="fixed inset-0 bg-[#111524]/70 dark:bg-[#06080F]/80 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="bg-white dark:bg-[#161B2A] rounded-xl p-7 sm:p-8 border border-[#111524]/25 dark:border-[#F3F6FA]/25 shadow-xl text-center max-w-xs w-full"
            >
              <div className="w-14 h-14 bg-[#E9EFFC] dark:bg-[#6B94FF]/15 text-[#1E449E] dark:text-[#6B94FF] border border-[#1E449E]/35 dark:border-[#6B94FF]/35 rounded-xl flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-extrabold font-display text-[#111524] dark:text-[#F3F6FA] mb-1">
                Ledger Unlocked
              </h3>
              <p className="text-xs text-[#4A5568] dark:text-[#98A4BE]">
                Opening today&apos;s habits...
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
