"use client";

import React from "react";
import Link from "next/link";
import { BrainHuntLogo } from "@/components/common/BrainHuntLogo";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { WelcomeModal } from "@/components/landing/WelcomeModal";
import { Sun, Moon } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function LoginPage() {
  const { theme, toggleTheme, isHydrated } = useApp();

  return (
    <div className="relative min-h-screen bg-[#090514] text-slate-100 flex flex-col justify-between overflow-hidden">
      <header className="relative z-30 h-14 px-6 flex items-center justify-between border-b border-purple-900/50 bg-[#0c071d]/80 backdrop-blur-md">
        <BrainHuntLogo showText={true} />
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            suppressHydrationWarning
            className="p-1.5 rounded-lg border border-purple-800/80 bg-[#190d38]/90 hover:bg-[#251352] text-purple-200 hover:text-white transition-all cursor-pointer shadow-xs flex items-center justify-center"
            title={isHydrated && theme === "dark" ? "Switch to Light Mode (Lavender)" : "Switch to Dark Mode"}
          >
            {isHydrated && theme === "dark" ? (
              <Sun className="w-3.5 h-3.5 text-amber-300" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-purple-600" />
            )}
          </button>
          <Link
            href="/signup"
            className="text-xs text-purple-300/80 hover:text-white transition-colors"
          >
            Don&apos;t have an account? <span className="text-purple-300 font-semibold underline underline-offset-2">Sign up</span>
          </Link>
        </div>
      </header>

      <main className="relative flex-1 flex items-center justify-center p-4">
        <div className="absolute inset-0 overflow-hidden flex items-center justify-center opacity-40 pointer-events-none">
          <FeatureGrid />
        </div>
        <div className="absolute w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute w-[350px] h-[350px] bg-violet-400/15 rounded-full blur-2xl pointer-events-none"></div>
        <WelcomeModal />
      </main>

      <footer className="relative z-30 h-10 px-6 border-t border-purple-950 bg-[#090514] text-[11px] text-purple-400/60 flex items-center justify-between">
        <span>Demo interface · sample repository data</span>
        <span className="font-mono text-purple-300/80">Email or OAuth sign-in</span>
      </footer>
    </div>
  );
}
