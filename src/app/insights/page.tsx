"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { BrainHuntAiDrawer } from "@/components/ai/BrainHuntAiDrawer";
import { useApp } from "@/context/AppContext";
import { 
  Key, 
  Flame, 
  AlertTriangle, 
  Activity
} from "lucide-react";

export default function InsightsPage() {
  const { graphNodes, theme } = useApp();
  const [simulating, setSimulating] = useState(false);
  const [simResults, setSimResults] = useState<string | null>(null);

  const sortedByImportance = [...graphNodes].sort((a, b) => b.importance - a.importance);
  const keystoneFiles = sortedByImportance.slice(0, 5);
  const blindspots = graphNodes.filter((n) => n.blindspot);

  const runCascade = (nodeName: string) => {
    setSimulating(true);
    setSimResults(null);
    setTimeout(() => {
      setSimulating(false);
      setSimResults(
        `Cascade simulation for ${nodeName}: If an unhandled exception or breaking API change occurs, fault propagates through 8 downstream modules with an estimated blast volume of 6.8.`
      );
    }, 900);
  };

  return (
    <div
      className={`flex h-[calc(100dvh-4rem)] w-screen overflow-hidden transition-colors duration-300 ${
        theme === "light" ? "bg-[#faf8ff] text-purple-950" : "bg-[#090514] text-slate-100"
      }`}
    >
      <Sidebar />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopNav />

        <div className="flex-1 flex h-full overflow-hidden relative">
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-5xl">
            {/* Header */}
            <div>
              <h1
                className={`text-xl md:text-2xl font-bold tracking-tight mb-1 flex items-center gap-2.5 ${
                  theme === "light" ? "text-purple-950" : "text-white"
                }`}
              >
                <Flame className="w-6 h-6 text-purple-600" />
                Codebase Insights & Risk Profiling
              </h1>
              <p
                className={`text-xs ${
                  theme === "light" ? "text-purple-700/80" : "text-purple-200/70"
                }`}
              >
                Keystone files, blastVolume metrics, drift detection flags, and cascade fault simulations in Brain Hunt.
              </p>
            </div>

            {/* Cascade Simulation Result Card */}
            {simResults && (
              <div
                className={`p-4 rounded-2xl border text-xs flex items-start gap-3 shadow-lg animate-in fade-in ${
                  theme === "light"
                    ? "bg-purple-100/80 border-purple-300 text-purple-950"
                    : "bg-purple-950/80 border-purple-500/50 text-purple-100"
                }`}
              >
                <Activity
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    theme === "light" ? "text-purple-600" : "text-purple-300"
                  }`}
                />
                <div>
                  <div
                    className={`font-bold mb-0.5 ${
                      theme === "light" ? "text-purple-950" : "text-white"
                    }`}
                  >
                    Brain Hunt Cascade Simulation
                  </div>
                  <div
                    className={`leading-relaxed ${
                      theme === "light" ? "text-purple-800" : "text-purple-200/90"
                    }`}
                  >
                    {simResults}
                  </div>
                </div>
              </div>
            )}

            {/* Keystone Files Section */}
            <div
              className={`p-6 rounded-3xl border space-y-4 shadow-xl transition-all ${
                theme === "light"
                  ? "bg-white/95 border-purple-200/90 shadow-[0_10px_35px_-5px_rgba(147,51,234,0.08)]"
                  : "bg-[#12082b] border-purple-800/60 shadow-xl"
              }`}
            >
              <div
                className={`flex items-center justify-between border-b pb-3 ${
                  theme === "light" ? "border-purple-100" : "border-purple-900/40"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Key
                    className={`w-4 h-4 ${
                      theme === "light" ? "text-purple-600" : "text-purple-400"
                    }`}
                  />
                  <h3
                    className={`text-sm font-bold ${
                      theme === "light" ? "text-purple-950" : "text-white"
                    }`}
                  >
                    Keystone Files (High Leverage)
                  </h3>
                </div>
                <span
                  className={`text-xs ${
                    theme === "light" ? "text-purple-600/70" : "text-purple-300/60"
                  }`}
                >
                  Top 5 central files in the dependency graph
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {keystoneFiles.map((f) => (
                  <div
                    key={f.id}
                    className={`p-4 rounded-2xl border flex items-center justify-between transition-colors ${
                      theme === "light"
                        ? "bg-purple-50/40 hover:bg-purple-50/80 border-purple-200 text-purple-950"
                        : "bg-[#170c38] border-purple-800/60 hover:border-purple-600 text-white"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold font-mono flex items-center gap-2">
                        <span>{f.label}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                            theme === "light"
                              ? "bg-purple-100 text-purple-800 border-purple-200"
                              : "bg-purple-900/60 text-purple-200 border-purple-700/50"
                          }`}
                        >
                          {f.category}
                        </span>
                      </div>
                      <div
                        className={`text-[11px] mt-1 ${
                          theme === "light" ? "text-purple-700/80" : "text-purple-300/70"
                        }`}
                      >
                        blastVolume:{" "}
                        <span
                          className={`font-mono font-bold ${
                            theme === "light" ? "text-purple-900" : "text-purple-300"
                          }`}
                        >
                          {f.blastRisk}
                        </span>{" "}
                        · importance {f.importance}
                      </div>
                    </div>

                    <button
                      onClick={() => runCascade(f.label)}
                      disabled={simulating}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-xs cursor-pointer ${
                        theme === "light"
                          ? "bg-purple-100 hover:bg-purple-600 text-purple-800 hover:text-white"
                          : "bg-purple-900/60 hover:bg-purple-600 text-purple-200 hover:text-white"
                      }`}
                    >
                      {simulating ? "Simulating..." : "Cascade"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Blind-Spot Finder */}
            <div
              className={`p-6 rounded-3xl border space-y-3 shadow-xl transition-all ${
                theme === "light"
                  ? "bg-white/95 border-purple-200/90 shadow-[0_10px_35px_-5px_rgba(147,51,234,0.08)]"
                  : "bg-[#12082b] border-purple-800/60 shadow-xl"
              }`}
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3
                  className={`text-sm font-bold ${
                    theme === "light" ? "text-purple-950" : "text-white"
                  }`}
                >
                  Blind-Spot Finder (Unreviewed High-Leverage Files)
                </h3>
              </div>

              <p
                className={`text-xs ${
                  theme === "light" ? "text-purple-700/80" : "text-purple-200/70"
                }`}
              >
                These files have high connection density in the AST graph but low recent git commit reviews:
              </p>

              <div className="space-y-2">
                {blindspots.map((b) => (
                  <div
                    key={b.id}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs font-mono ${
                      theme === "light"
                        ? "bg-amber-50/50 border-amber-200/80 text-purple-950"
                        : "bg-[#170c38] border-amber-500/20 text-purple-100"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      <span>
                        {b.folder}/{b.label}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                        theme === "light"
                          ? "bg-amber-100 text-amber-900 border-amber-300"
                          : "bg-amber-950/60 text-amber-300 border-amber-800/50"
                      }`}
                    >
                      Review recommended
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
