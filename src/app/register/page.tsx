"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { Lock, Mail, Eye, EyeOff, CheckCircle2, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";
import RitualisLogo from "@/components/RitualisLogo";

export default function RegisterPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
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
          router.replace("/dashboard");
        }
      })
      .catch((err) => {
        console.error("Redirect registration result error:", err);
      });
  }, [router]);

  const getPasswordStrength = () => {
    if (!password) return { text: "", color: "", width: "0%" };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (score <= 1) return { text: "Basic", color: "bg-[#71717A]", width: "20%" };
    if (score <= 2) return { text: "Fair", color: "bg-[#EA580C]", width: "40%" };
    if (score <= 3) return { text: "Good", color: "bg-[#F59E0B]", width: "60%" };
    if (score <= 4) return { text: "Strong", color: "bg-[#D99B26]", width: "80%" };
    return { text: "Great", color: "bg-[#E54837]", width: "100%" };
  };

  const handleRegister = async () => {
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
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(result.user);
      setSuccessAnimation(true);
    } catch (err: any) {
      setError(err.message || "Registration failed");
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
        setError("Browser blocked the pop-up window. Please click 'Sign up with Google' again or allow pop-ups in your browser's address bar.");
      } else {
        setError(err.message || "Google registration failed");
      }
      setLoading(false);
    }
  };

  const strength = getPasswordStrength();

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] flex overflow-x-hidden">
      {/* Left Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12 bg-[#ECEAE4]/70 dark:bg-[#111114] border-r border-[#E2DFD7] dark:border-[#24242A]">
        <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-[#E54837]/12 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-[#F59E0B]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-md text-center">
          <Link href="/" className="inline-block mb-6 hover:scale-[1.02] transition-transform">
            <RitualisLogo size="hero" animated={true} />
          </Link>
          <p className="text-[#52525B] dark:text-[#A1A1AA] text-sm leading-relaxed mb-8 font-medium">
            Create your calm space for daily habits, thoughtful reflections, and consistent growth. Free forever.
          </p>

          <div className="space-y-2.5 text-left">
            {[
              "Visual 7-day chains, heatmaps & streak shields",
              "Interactive daily journal with mood tracking",
              "75+ milestone badges as your streaks compound",
              "Private and synced across all your devices",
            ].map((f) => (
              <div
                key={f}
                className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-xs font-semibold text-[#141416] dark:text-[#FAFAFA] shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A] flex-shrink-0" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Register Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-10 relative">
        {successAnimation && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#111114] rounded-3xl p-8 border border-[#E2DFD7] dark:border-[#24242A] shadow-2xl text-center max-w-sm w-full">
              <div className="w-16 h-16 bg-[#E54837]/12 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/25 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black font-display mb-1 text-[#141416] dark:text-[#FAFAFA]">Account Created!</h3>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mb-5 leading-relaxed">
                A verification link has been sent to your email. Please verify your email, then sign in.
              </p>
              <Link
                href="/login"
                className="w-full py-2.5 px-4 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl font-bold text-xs inline-block transition-transform hover:scale-105 shadow-lg shadow-black/20"
              >
                Proceed to Sign In →
              </Link>
            </div>
          </div>
        )}

        <div className="w-full max-w-md">
          <Link href="/" className="lg:hidden flex items-center justify-center mb-8">
            <RitualisLogo size="sm" animated={true} />
          </Link>

          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-[#141416] dark:text-[#FAFAFA]">
              Create Account
            </h2>
            <p className="text-[#52525B] dark:text-[#A1A1AA] text-xs sm:text-sm mt-1 font-normal">
              Start your habit journey in less than 30 seconds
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

          <button
            onClick={handleGoogleSignUp}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#111114] hover:bg-[#ECEAE4]/60 dark:hover:bg-[#1A1A20] border border-[#E2DFD7] dark:border-[#24242A] text-[#141416] dark:text-[#FAFAFA] font-bold text-xs sm:text-sm transition-all active:scale-[0.99] disabled:opacity-50 mb-5 shadow-xs"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.56c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.11c-.22-.66-.35-1.36-.35-2.11s.13-1.45.35-2.11V7.05H2.18A10.97 10.97 0 001 12c0 1.78.43 3.46 1.18 4.95l3.66-2.84z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51z" />
            </svg>
            <span>Sign up with Google</span>
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-[#E2DFD7] dark:bg-[#24242A]" />
            <span className="text-[10px] uppercase tracking-wider text-[#71717A] font-bold">or email</span>
            <div className="flex-1 h-px bg-[#E2DFD7] dark:bg-[#24242A]" />
          </div>

          <div className="space-y-3.5 mb-5">
            <div>
              <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1.5 block">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] px-3.5 py-2.5 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] placeholder:text-[#71717A] outline-none focus:border-[#E54837] dark:focus:border-[#FF5C4A] focus:ring-2 focus:ring-[#E54837]/20 transition-all pl-9"
                />
                <Mail className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1.5 block">Create Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] px-3.5 py-2.5 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] placeholder:text-[#71717A] outline-none focus:border-[#E54837] dark:focus:border-[#FF5C4A] focus:ring-2 focus:ring-[#E54837]/20 transition-all pl-9 pr-10"
                />
                <Lock className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1 bg-[#E2DFD7] dark:bg-[#24242A] rounded-full overflow-hidden">
                    <div
                      className={`h-full ${strength.color} rounded-full transition-all duration-300`}
                      style={{ width: strength.width }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-[#52525B] dark:text-[#A1A1AA]">{strength.text}</span>
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] mb-1.5 block">Confirm Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] px-3.5 py-2.5 text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] placeholder:text-[#71717A] outline-none focus:border-[#E54837] dark:focus:border-[#FF5C4A] focus:ring-2 focus:ring-[#E54837]/20 transition-all pl-9"
                  onKeyDown={(e) => e.key === "Enter" && handleRegister()}
                />
                <Lock className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              {confirmPassword && password !== confirmPassword && (
                <p className="text-[10px] text-[#EA580C] mt-1 font-semibold">Passwords do not match</p>
              )}
            </div>
          </div>

          <button
            onClick={handleRegister}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E54837] to-[#D99B26] hover:brightness-105 text-white font-bold text-xs sm:text-sm shadow-lg shadow-black/20 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="text-center text-xs text-[#52525B] dark:text-[#A1A1AA] mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-[#E54837] dark:text-[#FF5C4A] hover:underline font-bold transition-colors">
              Sign in →
            </Link>
          </p>

          <p className="text-center mt-3">
            <Link href="/landing" className="text-[11px] text-[#71717A] hover:text-[#141416] dark:hover:text-[#FAFAFA] transition-colors">
              ← Return to homepage
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
