"use client";

import Link from "next/link";
import { BrainHuntLogo } from "@/components/common/BrainHuntLogo";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { ArrowLeft, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <div className="relative min-h-screen bg-[#090514] text-slate-100 flex flex-col justify-between overflow-hidden">
      <header className="relative z-30 h-14 px-6 flex items-center justify-between border-b border-purple-900/50 bg-[#0c071d]/80 backdrop-blur-md">
        <BrainHuntLogo showText={true} />
        <Link
          href="/login"
          className="text-xs text-purple-300 hover:text-white transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to sign in</span>
        </Link>
      </header>

      <main className="relative flex-1 flex items-center justify-center p-4">
        <div className="absolute inset-0 overflow-hidden flex items-center justify-center opacity-40">
          <FeatureGrid />
        </div>

        <div className="relative z-20 w-full max-w-[480px] bg-[#0d0722]/95 border border-purple-500/30 rounded-3xl p-8 sm:p-9 shadow-[0_25px_80px_rgba(5,2,15,0.85),0_0_50px_rgba(168,85,247,0.22)] backdrop-blur-2xl text-center">
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/70 border border-purple-500/30 text-xs text-purple-200">
              <span className="text-base">🔐</span>
              <span className="font-semibold">Email-code sign in</span>
            </div>
          </div>

          <h1 className="text-2xl font-extrabold text-white tracking-tight mb-2">
            Password sign-in is unavailable
          </h1>
          <p className="text-xs text-purple-200/70 mb-6 leading-relaxed max-w-sm mx-auto">
            Brain Hunt currently supports email verification-code and OAuth sign-in. No password is stored, so there is no password-reset flow.
          </p>
          <Link href="/login" className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all">
            <Mail className="w-3.5 h-3.5" />
            <span>Continue to email-code sign in</span>
          </Link>
        </div>
      </main>

      <footer className="relative z-30 h-10 px-6 border-t border-purple-950 bg-[#090514] text-[11px] text-purple-400/60 flex items-center justify-between">
        <span>Brain Hunt authentication</span>
        <span className="font-mono text-purple-300/80">Email code</span>
      </footer>
    </div>
  );
}
