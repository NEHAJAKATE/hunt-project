"use client";

import React from "react";
import Link from "next/link";
import { BrainHuntLogo } from "@/components/common/BrainHuntLogo";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { WelcomeModal } from "@/components/landing/WelcomeModal";
import { Minus, Square, X, ArrowRight, Sun, Moon } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function HomePage() {
  const { theme, toggleTheme, isHydrated } = useApp();

  return (
    <div
      className={`relative w-screen h-screen flex items-center justify-center overflow-hidden transition-colors duration-500 ${
        theme === "light"
          ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white via-[#faf7fd] to-[#f3e8ff] text-purple-950"
          : "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#13072b] via-[#090514] to-[#05020d] text-slate-100"
      }`}
    >
      {/* Delicate neural grid overlay */}
      <div
        className={`absolute inset-0 neural-grid pointer-events-none transition-opacity duration-300 ${
          theme === "light" ? "opacity-35" : "opacity-25"
        }`}
      />

      {/* Top Left Logo */}
      <div className="absolute top-3.5 left-4 z-30 flex items-center gap-2">
        <BrainHuntLogo size={22} showText={true} />
      </div>

      {/* Top Right Controls & Quick Bypass */}
      <div className="absolute top-3.5 right-4 z-30 flex items-center gap-2.5">
        <button
          onClick={toggleTheme}
          suppressHydrationWarning
          className={`p-2 rounded-xl border transition-all cursor-pointer shadow-xs flex items-center justify-center ${
            isHydrated && theme === "light"
              ? "bg-white hover:bg-purple-50 border-purple-200 text-purple-700 hover:border-purple-300 hover:shadow-[0_2px_12px_rgba(147,51,234,0.12)]"
              : "bg-[#190d38]/90 hover:bg-[#251352] border-purple-800/80 text-purple-200 hover:text-white"
          }`}
          title={isHydrated && theme === "dark" ? "Switch to Light Mode (Lavender)" : "Switch to Dark Mode"}
        >
          {isHydrated && theme === "dark" ? (
            <Sun className="w-3.5 h-3.5 text-amber-300" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-purple-600" />
          )}
        </button>

        <Link
          href="/projects"
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer ${
            theme === "light"
              ? "bg-white hover:bg-purple-50 border-purple-200 text-purple-900 shadow-xs hover:border-purple-300 hover:shadow-[0_2px_12px_rgba(147,51,234,0.12)]"
              : "bg-[#190d38]/90 hover:bg-[#251352] border-purple-800/80 text-purple-200 hover:text-white shadow-[0_0_12px_rgba(168,85,247,0.2)]"
          }`}
        >
          <span>Workspace</span>
          <ArrowRight className="w-3 h-3 text-purple-500" />
        </Link>
        <div
          className={`hidden sm:flex items-center gap-3 text-xs pl-2 border-l ${
            theme === "light" ? "border-purple-200 text-purple-400" : "border-purple-900/60 text-purple-400/60"
          }`}
        >
          <Minus className="w-3.5 h-3.5 hover:text-purple-600 cursor-pointer" />
          <Square className="w-3 h-3 hover:text-purple-600 cursor-pointer" />
          <X className="w-3.5 h-3.5 hover:text-purple-600 cursor-pointer" />
        </div>
      </div>

      {/* Floating Dynamic Feature Stream with smooth radial center mask */}
      <div
        className={`absolute inset-0 z-10 overflow-hidden pointer-events-none transition-opacity duration-500 ${
          theme === "light"
            ? "opacity-60 feature-stream-mask-light"
            : "opacity-45 feature-stream-mask"
        }`}
      >
        <FeatureGrid />
      </div>

      {/* Ambient Lavender & Purple Glow Orbs */}
      <div
        className={`absolute w-[750px] h-[750px] rounded-full pointer-events-none z-10 transition-all duration-700 ${
          theme === "light"
            ? "bg-gradient-to-br from-purple-200/50 via-violet-200/40 to-fuchsia-100/30 blur-[160px] animate-pulse-glow"
            : "bg-gradient-to-br from-purple-600/20 via-violet-700/15 to-indigo-900/20 blur-[150px] animate-pulse-glow"
        }`}
      />
      <div
        className={`absolute top-0 right-0 w-[450px] h-[450px] rounded-full pointer-events-none z-10 ${
          theme === "light" ? "bg-purple-200/40 blur-[140px]" : "bg-purple-900/25 blur-[120px]"
        }`}
      />
      <div
        className={`absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full pointer-events-none z-10 ${
          theme === "light" ? "bg-violet-200/35 blur-[140px]" : "bg-violet-950/30 blur-[130px]"
        }`}
      />

      {/* Centered Crisp Welcome Modal */}
      <div className="relative z-20 px-4">
        <WelcomeModal />
      </div>
    </div>
  );
}
