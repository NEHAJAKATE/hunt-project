"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { BrainHuntAiDrawer } from "@/components/ai/BrainHuntAiDrawer";
import { 
  GitBranch, 
  GitMerge, 
  History, 
  CheckCircle2, 
  RefreshCw
} from "lucide-react";

export default function SourceControlPage() {
  const [merging, setMerging] = useState(false);
  const [mergeStatus, setMergeStatus] = useState<string | null>(null);

  const handleSimulateMerge = () => {
    setMerging(true);
    setMergeStatus(null);
    setTimeout(() => {
      setMerging(false);
      setMergeStatus(
        "Deterministic 3-Way Merge Succeeded: Merged remote branch 'origin/main' with local AST. No semantic conflicts identified."
      );
    }, 1000);
  };

  return (
    <div className="flex h-[calc(100dvh-4rem)] w-screen overflow-hidden bg-[#090514] text-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopNav />

        <div className="flex-1 flex h-full overflow-hidden relative">
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-5xl">
            {/* Header */}
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white mb-1 flex items-center gap-2.5">
                <GitBranch className="w-6 h-6 text-purple-400" />
                Source Control & Semantic Merges
              </h1>
              <p className="text-xs text-purple-200/70">
                Mines git commit history, tracks divergent brain state, and performs AST-aware 3-way merges in Brain Hunt.
              </p>
            </div>

            {/* Merge Action Card */}
            <div className="p-6 rounded-3xl bg-[#12082b] border border-purple-800/60 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <GitMerge className="w-4 h-4 text-emerald-400" />
                    Deterministic 3-Way Merge
                  </h2>
                  <p className="text-xs text-purple-200/70 mt-0.5">
                    Clean AST synchronization when local code and cloud memory diverge.
                  </p>
                </div>

                <button
                  onClick={handleSimulateMerge}
                  disabled={merging}
                  className="flex items-center gap-2 py-2 px-4 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${merging ? "animate-spin" : ""}`} />
                  <span>{merging ? "Merging branches..." : "Run Clean 3-Way Merge"}</span>
                </button>
              </div>

              {mergeStatus && (
                <div className="p-4 rounded-2xl bg-purple-950/80 border border-emerald-500/50 text-xs text-emerald-300 flex items-center gap-2.5 animate-in fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>{mergeStatus}</span>
                </div>
              )}
            </div>

            {/* Git History Commit Mining */}
            <div className="p-6 rounded-3xl bg-[#12082b] border border-purple-800/60 space-y-4 shadow-xl">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-bold text-white">
                  Mined Co-Change Patterns (Files That Break Together)
                </h3>
              </div>

              <div className="space-y-2.5 text-xs font-mono">
                {[
                  { pair: "src/server.ts ⇄ src/api/router.ts", freq: "92% co-changed across 44 commits", risk: "High Coupling" },
                  { pair: "src/db/connection.ts ⇄ prisma/schema.prisma", freq: "88% co-changed across 28 commits", risk: "Direct Schema Tie" },
                  { pair: "src/auth/jwt.ts ⇄ src/lib/crypto.ts", freq: "74% co-changed across 18 commits", risk: "Security Boundary" }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-[#180e38] border border-purple-900/60 flex items-center justify-between text-purple-100"
                  >
                    <div>
                      <div className="font-semibold text-purple-200">{item.pair}</div>
                      <div className="text-[11px] text-purple-300/60 mt-0.5">{item.freq}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold bg-purple-950/80 text-amber-300 border border-purple-800">
                      {item.risk}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <BrainHuntAiDrawer />
        </div>
      </div>
    </div>
  );
}
