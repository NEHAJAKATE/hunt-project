"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BrainHuntLogo } from "@/components/common/BrainHuntLogo";
import { useApp } from "@/context/AppContext";
import {
  Mail,
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  Edit3,
  User,
  RefreshCw
} from "lucide-react";

type AuthMode = "signin" | "signup";

function getInitialAuthError(): string {
  if (typeof window === "undefined") return "";
  const code = new URLSearchParams(window.location.search).get("error");
  if (!code) return "";
  const messages: Record<string, string> = {
    email_delivery_unconfigured: "Email sign-in needs setup. Add RESEND_API_KEY and EMAIL_FROM to the server environment (or .env.local for local development), then restart the server.",
    "Email delivery is not configured. Set RESEND_API_KEY and EMAIL_FROM in the server environment.": "Email sign-in is not configured. Add RESEND_API_KEY and EMAIL_FROM to .env.local, using a sender domain verified in Resend, then restart the dev server.",
    "Email sender is not configured. Set EMAIL_FROM to an address on a domain verified with Resend.": "Set EMAIL_FROM to an address on a domain verified in Resend, then restart the dev server.",
    github_oauth_unconfigured: "GitHub sign-in is not configured. Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to the server environment, then restart the server.",
    google_oauth_unconfigured: "Google sign-in is not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the server environment, then restart the server.",
    google_credentials_missing: "Google OAuth credentials are missing. Check your server environment configuration.",
    github_credentials_missing: "GitHub OAuth credentials are missing. Check your server environment configuration.",
    verified_email_required: "The provider did not return a verified email address. Verify an email with your provider and try again.",
    access_denied: "Sign-in was cancelled. Please try again.",
    oauth_failed: "Sign-in was cancelled or could not be completed. Please try again.",
    google_oauth_failed: "Google sign-in was cancelled or could not be completed. Please try again.",
    oauth_server_error: "GitHub sign-in could not be completed. Please try again.",
    google_oauth_error: "Google sign-in could not be completed. Please try again.",
  };
  return messages[code] ?? "Sign-in could not be completed. Please check your provider settings and try again.";
}

export function WelcomeModal() {
  const pathname = usePathname();
  const [mode, setMode] = useState<AuthMode>(pathname === "/signup" ? "signup" : "signin");
  const [step, setStep] = useState<"credentials" | "verify">("credentials");

  // User-provided identity fields; verification codes are delivered only by the server email provider.
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  // 6-digit individual box inputs
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // States & feedback
  const [errorMessage, setErrorMessage] = useState("");
  const [resendCountdown, setResendCountdown] = useState(45);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"GitHub" | "Google" | null>(null);

  const { login } = useApp();
  const router = useRouter();
  const dynamicEmoji = step === "verify" ? "📬" : mode === "signup" ? "🚀" : "👋";

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const message = getInitialAuthError();
      if (message) {
        setErrorMessage(message);
        window.history.replaceState({}, "", window.location.pathname);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Resend countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === "verify" && resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [step, resendCountdown]);

  // Focus first digit box when entering verification step
  useEffect(() => {
    if (step === "verify") {
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 50);
    }
  }, [step]);

  // Social authentication uses the server OAuth routes; no client-side identity is trusted.
  const handleSocialAuth = (provider: "GitHub" | "Google") => {
    setErrorMessage("");
    setOauthLoading(provider);
    // Full-page navigation is required so the browser follows the provider's OAuth redirect.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/api/auth/oauth/${provider.toLowerCase()}`);
  };

  const handleLocalDemo = async () => {
    setErrorMessage("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/local-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          displayName: mode === "signup" ? fullName.trim() : "Local Demo",
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Could not start the local demo.");
      login(data.user.email, data.user.displayName);
      router.push("/projects");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not start the local demo.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendCode = async (e?: React.MouseEvent | React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || (mode === "signup" && !fullName.trim())) {
      setErrorMessage("Enter a valid email address" + (mode === "signup" ? " and your name." : "."));
      return;
    }
    setEmail(cleanEmail);
    setErrorMessage("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, intent: mode }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Could not send the verification code.");
      setOtpDigits(["", "", "", "", "", ""]);
      setStep("verify");
      setResendCountdown(45);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not send the verification code.");
    } finally {
      setLoading(false);
    }
  };

  // OTP 6-Digit box navigation
  const handleOtpDigitChange = (index: number, val: string) => {
    const enteredDigits = val.replace(/[^0-9]/g, "").slice(0, 6 - index);
    const newDigits = [...otpDigits];
    if (!enteredDigits) newDigits[index] = "";
    enteredDigits.split("").forEach((digit, offset) => {
      newDigits[index + offset] = digit;
    });
    setOtpDigits(newDigits);
    setErrorMessage("");

    if (enteredDigits && index + enteredDigits.length < 6) {
      otpInputRefs.current[index + enteredDigits.length]?.focus();
    }

  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
    if (!pastedData) return;

    const newDigits = [...otpDigits];
    for (let i = 0; i < pastedData.length; i++) {
      newDigits[i] = pastedData[i];
    }
    setOtpDigits(newDigits);

    otpInputRefs.current[Math.min(pastedData.length, 5)]?.focus();
  };

  const handleVerifyCode = async () => {
    const code = otpDigits.join("");
    if (!/^\d{6}$/.test(code)) {
      setErrorMessage("Please enter all 6 digits.");
      return;
    }
    setLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "The verification code is invalid.");
      login(email, mode === "signup" ? fullName.trim() : undefined);
      router.push("/projects");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendCountdown > 0) return;
    await handleSendCode();
  };

  return (
    <div
      className="bh-login-card relative z-30 w-full max-w-[500px] mx-auto rounded-3xl p-7 sm:p-9 text-center shadow-[0_25px_80px_rgba(5,2,15,0.95),0_0_50px_rgba(168,85,247,0.3)] border border-purple-500/40 select-auto transition-all"
      style={{
        backgroundColor: "#0d0722",
        color: "#f1f5f9",
        backdropFilter: "blur(24px)",
      }}
    >
      {/* Dynamic Fun Status Pill with Emoji */}
      <div className="flex justify-center mb-4">
        <div
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border shadow-sm text-xs font-semibold"
          style={{
            backgroundColor: "#1c0d45",
            borderColor: "rgba(168, 85, 247, 0.45)",
            color: "#e9d5ff",
          }}
        >
          <span className="text-base select-none transition-transform hover:scale-125 duration-200">
            {dynamicEmoji}
          </span>
          <span>
            {step === "verify" ? "6-Digit Email Verification" : mode === "signin" ? "Welcome Back" : "Verify Your Email"}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
        </div>
      </div>

      {/* PROMINENT CENTERED BRAIN HUNT BRANDING */}
      <div className="flex flex-col items-center justify-center text-center mb-6">
        <div
          className="relative mb-3.5 p-3.5 rounded-2xl border flex items-center justify-center transition-transform hover:scale-105 duration-300"
          style={{
            background: "linear-gradient(135deg, rgba(147, 51, 234, 0.5) 0%, rgba(26, 11, 64, 0.9) 100%)",
            borderColor: "rgba(192, 132, 252, 0.5)",
            boxShadow: "0 0 35px rgba(168, 85, 247, 0.4)",
          }}
        >
          <BrainHuntLogo size={48} showText={false} />
        </div>
        
        <div className="flex items-center justify-center gap-2">
          <h1
            className="text-3xl font-extrabold tracking-tight"
            style={{ color: "#ffffff", textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}
          >
            Brain Hunt
          </h1>
          <span
            className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full border shadow-xs"
            style={{
              backgroundColor: "#2e126a",
              borderColor: "rgba(192, 132, 252, 0.5)",
              color: "#f3e8ff",
            }}
          >
            AI
          </span>
        </div>

        <p
          className="text-xs mt-2 max-w-xs mx-auto leading-relaxed font-medium"
          style={{ color: "#c4b5fd" }}
        >
          {step === "verify"
            ? `Enter the code sent to ${email}`
            : mode === "signup"
              ? "Email verification starts a demo session. Permanent user accounts are not stored yet."
              : "Codebase intelligence for development teams."}
        </p>
      </div>

      {/* MAIN CREDENTIALS (SIGN IN / SIGN UP) */}
      {step === "credentials" && (
        <div>
          {/* Mode Switcher Tabs */}
          <div
            className="grid grid-cols-2 p-1 mb-5 rounded-xl border"
            style={{
              backgroundColor: "#140b2f",
              borderColor: "rgba(147, 51, 234, 0.35)",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setErrorMessage("");
              }}
              className="py-2 text-xs font-bold rounded-lg transition-all cursor-pointer"
              style={{
                background: mode === "signin" ? "linear-gradient(90deg, #9333ea, #6366f1)" : "transparent",
                color: mode === "signin" ? "#ffffff" : "#c4b5fd",
                boxShadow: mode === "signin" ? "0 2px 12px rgba(147, 51, 234, 0.45)" : "none",
              }}
            >
              👋 Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMessage("");
              }}
              className="py-2 text-xs font-bold rounded-lg transition-all cursor-pointer"
              style={{
                background: mode === "signup" ? "linear-gradient(90deg, #9333ea, #6366f1)" : "transparent",
                color: mode === "signup" ? "#ffffff" : "#c4b5fd",
                boxShadow: mode === "signup" ? "0 2px 12px rgba(147, 51, 234, 0.45)" : "none",
              }}
            >
              🚀 Verify Email
            </button>
          </div>

          {/* Social OAuth Buttons */}
          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <button
              type="button"
              onClick={() => handleSocialAuth("GitHub")}
              disabled={oauthLoading !== null || loading}
              className="bh-social-btn flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer shadow-xs active:scale-[0.98]"
              style={{
                backgroundColor: "#180e38",
                borderColor: "rgba(147, 51, 234, 0.5)",
                color: "#ffffff",
              }}
            >
              <svg className="w-4 h-4 fill-current text-white" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              <span>{oauthLoading === "GitHub" ? "Connecting…" : "GitHub"}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSocialAuth("Google")}
              disabled={oauthLoading !== null || loading}
              className="bh-social-btn flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer shadow-xs active:scale-[0.98]"
              style={{
                backgroundColor: "#180e38",
                borderColor: "rgba(147, 51, 234, 0.5)",
                color: "#ffffff",
              }}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{oauthLoading === "Google" ? "Connecting…" : "Google"}</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative my-4 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" style={{ borderColor: "rgba(147, 51, 234, 0.3)" }} />
            </div>
            <span
              className="relative px-3 text-[10px] uppercase tracking-widest font-mono rounded-full font-semibold"
              style={{
                backgroundColor: "#0d0722",
                color: "#d8b4fe",
              }}
            >
              or continue with email
            </span>
          </div>

          {process.env.NODE_ENV !== "production" && (
            <div className="mb-4 rounded-xl border border-emerald-700/50 bg-emerald-950/30 p-3 text-left">
              <div className="text-[11px] font-bold text-emerald-200">Free local demo — no email/domain setup</div>
              <p className="mt-1 text-[10px] leading-relaxed text-purple-200/70">
                Starts a demo session on this development server. It does not verify an email or create a permanent account.
              </p>
              <button
                type="button"
                onClick={handleLocalDemo}
                disabled={loading || oauthLoading !== null}
                className="mt-2 w-full rounded-lg border border-emerald-600/60 bg-emerald-900/40 px-3 py-2 text-xs font-bold text-emerald-100 transition-colors hover:bg-emerald-900/70 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Starting local demo…" : "Continue with local demo"}
              </button>
            </div>
          )}

          <div className="mb-4 text-[11px] font-bold text-purple-200">⚡ Email one-time code</div>

          {/* Input Fields */}
          <div className="space-y-3.5 text-left">
            {mode === "signup" && (
              <div>
                <label className="block text-[11px] font-bold mb-1" style={{ color: "#e9d5ff" }}>
                  Full Name / Developer Handle
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-3 pointer-events-none" style={{ color: "#c084fc" }} />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl pl-10 pr-4 py-2.5 text-xs transition-all outline-none"
                    style={{
                      backgroundColor: "#170d38",
                      borderColor: "rgba(168, 85, 247, 0.45)",
                      color: "#ffffff",
                    }}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold mb-1" style={{ color: "#e9d5ff" }}>
                Work Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3 pointer-events-none" style={{ color: "#c084fc" }} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendCode();
                  }}
                  className="w-full rounded-xl pl-10 pr-4 py-2.5 text-xs transition-all outline-none font-medium"
                  style={{
                    backgroundColor: "#170d38",
                    borderColor: "rgba(168, 85, 247, 0.45)",
                    color: "#ffffff",
                  }}
                />
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs flex items-center gap-2">
                <span aria-hidden="true">⚠️</span>
                <span>
                  {errorMessage}
                  {(errorMessage.includes("RESEND_API_KEY") || errorMessage.includes("EMAIL_FROM") || errorMessage.includes("Email delivery failed")) && (
                    <> <a className="underline font-semibold" href="https://resend.com/docs/dashboard/domains/introduction" target="_blank" rel="noreferrer">Resend sender setup</a></>
                  )}
                </span>
              </div>
            )}

            {/* Main Action Button */}
            <button
              type="button"
              onClick={() => handleSendCode()}
              disabled={loading || oauthLoading !== null}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white text-xs font-bold tracking-wide shadow-lg transition-all cursor-pointer active:scale-[0.98] mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: "linear-gradient(90deg, #9333ea 0%, #7c3aed 50%, #4f46e5 100%)",
                boxShadow: "0 4px 20px rgba(147, 51, 234, 0.4)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-200" />
              <span>{loading ? "Sending code..." : "Send verification code"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* VIEW C: 6-DIGIT EMAIL VERIFICATION STEP */}
      {step === "verify" && (
        <div className="space-y-4 text-left">
          {/* Target Email Banner */}
          <div
            className="flex items-center justify-between p-3 rounded-xl border text-xs"
            style={{
              backgroundColor: "#170d38",
              borderColor: "rgba(168, 85, 247, 0.4)",
            }}
          >
            <div className="flex items-center gap-2 truncate">
              <Mail className="w-4 h-4 shrink-0" style={{ color: "#c084fc" }} />
              <span className="truncate font-mono font-bold" style={{ color: "#ffffff" }}>
                {email}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStep("credentials")}
              className="flex items-center gap-1 text-[11px] font-semibold ml-2 shrink-0 cursor-pointer hover:underline"
              style={{ color: "#c084fc" }}
            >
              <Edit3 className="w-3 h-3" />
              <span>Change</span>
            </button>
          </div>

          {/* 6 Digit Input Boxes */}
          <div>
            <label
              className="block text-[11px] font-bold mb-2 text-center"
              style={{ color: "#e9d5ff" }}
            >
              Enter the 6-digit code below
            </label>
            <div className="flex justify-between gap-2 sm:gap-2.5" onPaste={handleOtpPaste}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpInputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={idx === 0 ? "one-time-code" : "off"}
                  aria-label={`Verification code digit ${idx + 1}`}
                  maxLength={idx === 0 ? 6 : 1}
                  value={digit}
                  onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className="w-12 h-14 sm:w-13 sm:h-14 text-center font-mono text-2xl font-black rounded-xl border outline-none transition-all"
                  style={{
                    backgroundColor: "#170d38",
                    borderColor: digit ? "#c084fc" : "rgba(168, 85, 247, 0.45)",
                    color: "#ffffff",
                    boxShadow: digit ? "0 0 12px rgba(168, 85, 247, 0.4)" : "none",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs flex items-start gap-2 text-left">
              <span aria-hidden="true">⚠️</span>
              <div>
                <span>{errorMessage}</span>
                {(errorMessage.includes("RESEND_API_KEY") || errorMessage.includes("EMAIL_FROM") || errorMessage.includes("Email delivery failed")) && (
                  <p className="mt-1.5"><a className="underline font-semibold" href="https://resend.com/docs/dashboard/domains/introduction" target="_blank" rel="noreferrer">Set up your Resend sender domain</a> · add the server variables in README.md and restart.</p>
                )}
            </div>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={handleVerifyCode}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white text-xs font-bold shadow-lg transition-all cursor-pointer"
              style={{
                background: "linear-gradient(90deg, #9333ea 0%, #6366f1 100%)",
                boxShadow: "0 4px 20px rgba(147, 51, 234, 0.4)",
              }}
            >
              <span>{loading ? "Verifying..." : "Verify code"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Resend and Navigation */}
            <div className="flex items-center justify-between text-[11px] pt-1" style={{ color: "#c4b5fd" }}>
              <button
                type="button"
                onClick={handleResendCode}
                disabled={resendCountdown > 0}
                className="hover:underline disabled:opacity-40 transition-colors flex items-center gap-1.5 cursor-pointer font-bold"
                style={{ color: "#d8b4fe" }}
              >
                <RefreshCw className="w-3 h-3" />
                <span>
                  {resendCountdown > 0 ? `Resend code in ${resendCountdown}s` : "Resend code now"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStep("credentials")}
                className="hover:underline transition-colors cursor-pointer font-medium"
                style={{ color: "#c4b5fd" }}
              >
                &larr; Back to {mode === "signin" ? "Sign In" : "Sign Up"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Session security note */}
      <div
        className="mt-6 pt-4 border-t flex items-center justify-center gap-2 text-[10.5px] font-mono"
        style={{
          borderColor: "rgba(147, 51, 234, 0.3)",
          color: "#a78bfa",
        }}
      >
        <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />
        <span>Server-verified email codes • HTTP-only signed sessions</span>
      </div>
    </div>
  );
}
