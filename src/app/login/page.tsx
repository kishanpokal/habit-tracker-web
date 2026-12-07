"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { Lock, Mail, Eye, EyeOff, ArrowRight, ShieldCheck, AlertCircle, Check, Flame, Award, Sparkles } from "lucide-react";
import RitualisLogo from "@/components/RitualisLogo";

export default function LoginPage() {
  const router = useRouter();
  const { user } = useAuth();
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
      const result = await signInWithEmailAndPassword(auth, email, password);
      await result.user.reload();
      if (!auth.currentUser?.emailVerified) {
        setError("Please verify your email before logging in. Check your inbox.");
        setLoading(false);
        return;
      }
      setSuccessAnimation(true);
      setTimeout(() => router.replace("/dashboard"), 900);
    } catch (err: any) {
      setError(err.message || "Login failed. Please verify credentials.");
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError("");
      setInfo("");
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
      } catch (popupErr: any) {
        if (popupErr.code === "auth/popup-blocked" || popupErr.code === "auth/cancelled-popup-request") {
          setInfo("Pop-up was blocked by browser. Redirecting you to Google sign-in...");
          await signInWithRedirect(auth, provider);
          return;
        }
        throw popupErr;
      }
    } catch (err: any) {
      if (err.code === "auth/popup-blocked") {
        setError("Browser blocked the pop-up window. Please click 'Continue with Google' again or allow pop-ups in your browser's address bar.");
      } else {
        setError(err.message || "Google sign-in failed");
      }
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
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
      setInfo("Password reset link has been dispatched to your email address ✓");
    } catch (err: any) {
      setError(err.message || "Failed to transmit password reset email");
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] flex overflow-x-hidden">
      {/* Left Branding Hero */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12 bg-[#ECEAE4]/70 dark:bg-[#111114] border-r border-[#E2DFD7] dark:border-[#24242A]">
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#E54837]/12 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#F59E0B]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-md text-center">
          <Link href="/" className="inline-block mb-6 hover:scale-[1.02] transition-transform">
            <RitualisLogo size="hero" animated={true} />
          </Link>
          <p className="text-[#52525B] dark:text-[#A1A1AA] text-sm leading-relaxed mb-8 font-normal">
            Welcome back to your calm daily habit sanctuary. Check off today&apos;s wins and keep your momentum alive.
          </p>

          <div className="grid grid-cols-3 gap-3 text-left">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] shadow-xs">
              <Flame className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C]" />
              <h4 className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA] mt-2 font-display">Streaks</h4>
              <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">Daily chains</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] shadow-xs">
              <Award className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24]" />
              <h4 className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA] mt-2 font-display">75+ Badges</h4>
              <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">Gentle rewards</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] shadow-xs">
              <Sparkles className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A]" />
              <h4 className="text-xs font-bold text-[#141416] dark:text-[#FAFAFA] mt-2 font-display">Insights</h4>
              <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">Weekly rhythm</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Area */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
        {successAnimation && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#111114] rounded-3xl p-8 border border-[#E2DFD7] dark:border-[#24242A] shadow-2xl text-center max-w-xs w-full">
              <div className="w-16 h-16 bg-[#E54837]/12 dark:bg-[#FF5C4A]/15 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/25 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold font-display text-[#141416] dark:text-[#FAFAFA] mb-1">Welcome Back</h3>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">Opening today&apos;s habits...</p>
            </div>
          </div>
        )}

        <div className="w-full max-w-sm">
          <Link href="/" className="inline-block mb-8 lg:hidden">
            <RitualisLogo size="sm" animated={true} />
          </Link>

          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-[#141416] dark:text-[#FAFAFA]">
              Welcome Back
            </h1>
            <p className="text-[#52525B] dark:text-[#A1A1AA] text-xs sm:text-sm mt-1 font-normal">
              Sign in to check off today&apos;s habits and protect your streaks
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="mb-4 p-3 rounded-xl bg-[#E54837]/10 border border-[#E54837]/25 text-[#E54837] dark:text-[#FF5C4A] text-xs font-semibold flex items-center gap-2">
              <div className="w-3.5 h-3.5 border-2 border-[#E54837] dark:border-[#FF5C4A] border-t-transparent rounded-full animate-spin flex-shrink-0" />
              <span>{info}</span>
            </div>
          )}

          {resetSent && (
            <div className="mb-4 p-3 rounded-xl bg-[#D97706]/10 border border-[#D97706]/25 text-[#D97706] dark:text-[#FBBF24] text-xs font-semibold flex items-center gap-2">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>Password reset link sent to your email.</span>
            </div>
          )}

          {/* Google One-Tap */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#111114] hover:bg-[#ECEAE4]/60 dark:hover:bg-[#1A1A20] border border-[#E2DFD7] dark:border-[#24242A] text-[#141416] dark:text-[#FAFAFA] font-bold text-xs sm:text-sm transition-all active:scale-[0.99] disabled:opacity-50 mb-5 shadow-xs"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-[#E2DFD7] dark:bg-[#24242A]" />
            <span className="text-[11px] font-bold text-[#71717A] uppercase tracking-wider">or with email</span>
            <div className="flex-1 h-px bg-[#E2DFD7] dark:bg-[#24242A]" />
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="text-[11px] font-bold text-[#52525B] dark:text-[#A1A1AA] uppercase tracking-wider block mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  required
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] px-3.5 py-2.5 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] placeholder:text-[#71717A] outline-none focus:border-[#E54837] dark:focus:border-[#FF5C4A] focus:ring-2 focus:ring-[#E54837]/20 transition-all pl-9"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold text-[#52525B] dark:text-[#A1A1AA] uppercase tracking-wider block">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[11px] text-[#E54837] dark:text-[#FF5C4A] hover:underline font-semibold transition-colors"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] px-3.5 py-2.5 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] placeholder:text-[#71717A] outline-none focus:border-[#E54837] dark:focus:border-[#FF5C4A] focus:ring-2 focus:ring-[#E54837]/20 transition-all pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E54837] to-[#D99B26] hover:brightness-105 text-white font-bold text-xs sm:text-sm shadow-lg shadow-black/20 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-5"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-[#52525B] dark:text-[#A1A1AA] mt-6">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-[#E54837] dark:text-[#FF5C4A] hover:underline font-bold transition-colors">
              Create one now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
