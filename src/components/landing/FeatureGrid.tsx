"use client";

import React from "react";
import { 
  Database, ShieldCheck, GitBranch, Share2, Award, AlertTriangle, 
  Clock, Zap, Bot, Activity, History, Flame, VolumeX, Eye, 
  RotateCw, HardDrive, Search, CornerDownRight, Network, FileText, 
  Lock, Tag, RefreshCw, Key, GitMerge
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export interface FeatureItem {
  title: string;
  description: string;
  icon: React.ElementType;
}

export const BRAINHUNT_FEATURES: FeatureItem[] = [
  { title: "Persistent memory", description: "Your AI remembers the entire repository between sessions.", icon: Database },
  { title: "Auditable decisions", description: "Every decision is signed and chained for a clean audit trail.", icon: ShieldCheck },
  { title: "Cross-module spread", description: "See when a fault or breaking change escapes to other modules.", icon: GitBranch },
  { title: "Real dependency graph", description: "Synthesized from AST parser imports, not guesswork.", icon: Share2 },
  { title: "Severity scoring", description: "Webscore ranks which files actually carry maximum leverage.", icon: Award },
  { title: "Drift detection", description: "Flags files whose indexing no longer matches current syntax.", icon: AlertTriangle },
  { title: "Project timeline", description: "See where code velocity moves and what changed recently.", icon: Clock },
  { title: "blastVolume", description: "One deterministic score for a file's total project risk.", icon: Zap },
  { title: "Works with your AI", description: "Connects to Claude, Cursor, Continue and more over MCP protocol.", icon: Bot },
  { title: "Cascade simulation", description: "Trace a fault throughout the codebase, end to end.", icon: Activity },
  { title: "Learns from history", description: "Mines git commit history for files that mutate together.", icon: History },
  { title: "Blast radius", description: "Know what a refactor breaks before shipping to production.", icon: Flame },
  { title: "Less noise", description: "One ranked AST answer instead of a thousand fuzzy grep hits.", icon: VolumeX },
  { title: "3D project view", description: "Explore your whole repository as an interactive living brain.", icon: Eye },
  { title: "Incremental builds", description: "Only changed files get re-parsed, so indexing stays fast.", icon: RotateCw },
  { title: "Local mode", description: "Demo interface; repository scanning is not implemented.", icon: HardDrive },
  { title: "Blind-spot finder", description: "Surfaces high-importance modules lacking recent review.", icon: Search },
  { title: "2-hop impact", description: "Exposes indirect downstream side-effects, not just direct imports.", icon: CornerDownRight },
  { title: "Structural reasoning", description: "Understands topological code graphs, not flat text tokens.", icon: Network },
  { title: "Reads it all", description: "TypeScript, Python, Go, Rust, Prisma schemas, and configs.", icon: FileText },
  { title: "Activity log", description: "Local UI events; no cryptographic audit verification.", icon: Lock },
  { title: "Sample graph", description: "Example visualization; no compiler facts are collected.", icon: Tag },
  { title: "Sample data", description: "No repository watcher or automatic map refresh is running.", icon: RefreshCw },
  { title: "Keystone files", description: "Pinpoints high-leverage files worth understanding first.", icon: Key },
  { title: "Deterministic merge", description: "Clean semantic AST three-way merges when branches diverge.", icon: GitMerge }
];

export const SPIDERBRAIN_FEATURES = BRAINHUNT_FEATURES;

function FeatureCard({ feat, theme }: { feat: FeatureItem; theme: "light" | "dark" }) {
  const Icon = feat.icon;
  return (
    <div
      className={`w-64 sm:w-72 p-3 rounded-2xl border flex items-center gap-3 shrink-0 transition-all duration-200 select-none ${
        theme === "light"
          ? "bg-white/85 hover:bg-white border-purple-200/80 hover:border-purple-400 text-purple-950 shadow-[0_4px_16px_rgba(147,51,234,0.06)] hover:shadow-[0_8px_24px_rgba(147,51,234,0.14)]"
          : "bg-[#12092a]/85 hover:bg-[#1a0c3b] border-purple-800/40 hover:border-purple-400/60 text-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
      }`}
    >
      <div
        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
          theme === "light"
            ? "bg-gradient-to-br from-purple-100 to-purple-50 border-purple-200 text-purple-700 shadow-xs"
            : "bg-[#1f0e42] border-purple-700/60 text-purple-300"
        }`}
      >
        <Icon className={`w-4 h-4 ${theme === "light" ? "text-purple-600" : "text-purple-300"}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-xs font-semibold truncate ${theme === "light" ? "text-purple-950 font-bold" : "text-white"}`}>
          {feat.title}
        </div>
        <p className={`text-[10.5px] leading-tight truncate mt-0.5 ${theme === "light" ? "text-purple-800/75" : "text-purple-200/60"}`}>
          {feat.description}
        </p>
      </div>
    </div>
  );
}

export function FeatureGrid() {
  const { theme } = useApp();

  const row1 = BRAINHUNT_FEATURES.slice(0, 8);
  const row2 = BRAINHUNT_FEATURES.slice(8, 16);
  const row3 = BRAINHUNT_FEATURES.slice(16, 24);
  const row4 = [...BRAINHUNT_FEATURES.slice(4, 12)].reverse();

  return (
    <div className="w-full h-full flex flex-col justify-around py-6 overflow-hidden pointer-events-auto select-none gap-4">
      {/* Row 1 - Marquee Left */}
      <div className="overflow-hidden w-full flex">
        <div className="animate-marquee-left flex gap-3.5">
          {[...row1, ...row1, ...row1, ...row1].map((feat, i) => (
            <FeatureCard key={`r1-${i}`} feat={feat} theme={theme} />
          ))}
        </div>
      </div>

      {/* Row 2 - Marquee Right */}
      <div className="overflow-hidden w-full flex">
        <div className="animate-marquee-right flex gap-3.5">
          {[...row2, ...row2, ...row2, ...row2].map((feat, i) => (
            <FeatureCard key={`r2-${i}`} feat={feat} theme={theme} />
          ))}
        </div>
      </div>

      {/* Row 3 - Marquee Left Slow */}
      <div className="overflow-hidden w-full flex">
        <div className="animate-marquee-left-slow flex gap-3.5">
          {[...row3, ...row3, ...row3, ...row3].map((feat, i) => (
            <FeatureCard key={`r3-${i}`} feat={feat} theme={theme} />
          ))}
        </div>
      </div>

      {/* Row 4 - Marquee Right (Extra depth on larger screens) */}
      <div className="hidden lg:flex overflow-hidden w-full">
        <div className="animate-marquee-right flex gap-3.5">
          {[...row4, ...row4, ...row4, ...row4].map((feat, i) => (
            <FeatureCard key={`r4-${i}`} feat={feat} theme={theme} />
          ))}
        </div>
      </div>
    </div>
  );
}
