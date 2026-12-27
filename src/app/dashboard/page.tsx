"use client";

import React from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { BrainHuntAiDrawer } from "@/components/ai/BrainHuntAiDrawer";
import { useApp } from "@/context/AppContext";
import { 
  FolderGit2, 
  Cpu, 
  ShieldCheck, 
  Flame, 
  ArrowRight, 
  CheckCircle2
} from "lucide-react";

export default function DashboardPage() {
  const { projects, activities, setActiveProject } = useApp();

  const localCount = projects.filter((p) => !p.isCloudOnly).length;
  const totalNodes = projects.reduce((acc, p) => acc + p.stats.nodes, 0);

  return (
    <div className="flex h-[calc(100dvh-4rem)] w-screen overflow-hidden bg-[#090514] text-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopNav />

        <div className="flex-1 flex h-full overflow-hidden relative">
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-6xl">
            {/* Header */}
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white mb-1">
                Developer Cockpit
              </h1>
              <p className="text-xs text-purple-200/70">
                Dashboard values are sample data. Repository indexing, live monitoring, and AI pipelines are not implemented.
              </p>
            </div>

            {/* Metrics Row in Purple & Lavender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-[#12082b] border border-purple-800/60 space-y-1 shadow-lg">
                <div className="flex items-center justify-between text-purple-300/70">
                  <span className="text-xs">Sample Projects</span>
                  <FolderGit2 className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-2xl font-bold text-white font-mono">
                  {projects.length}
                </div>
                <div className="text-[11px] text-emerald-400">
                  {localCount} local · {projects.length - localCount} cloud hosted
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#12082b] border border-purple-800/60 space-y-1 shadow-lg">
                <div className="flex items-center justify-between text-purple-300/70">
                  <span className="text-xs">AST Graph Nodes</span>
                  <Cpu className="w-4 h-4 text-purple-300" />
                </div>
                <div className="text-2xl font-bold text-white font-mono">
                  {totalNodes}
                </div>
                <div className="text-[11px] text-purple-300/60">
                  Parsed across all modules
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#12082b] border border-purple-800/60 space-y-1 shadow-lg">
                <div className="flex items-center justify-between text-purple-300/70">
                  <span className="text-xs">DCT Reproducibility</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-emerald-400 font-mono">
                  1.00
                </div>
                <div className="text-[11px] text-emerald-400/80">
                  Deterministic across rebuilds
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#12082b] border border-purple-800/60 space-y-1 shadow-lg">
                <div className="flex items-center justify-between text-purple-300/70">
                  <span className="text-xs">Blast Risk Index</span>
                  <Flame className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-2xl font-bold text-white font-mono">
                  Low (0.18)
                </div>
                <div className="text-[11px] text-purple-300/60">
                  No cross-boundary leaks
                </div>
              </div>
            </div>

            {/* Active Projects Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-purple-300">
                  Active Codebase Brains
                </h2>
                <Link
                  href="/projects"
                  className="text-xs text-purple-300 hover:text-white font-semibold flex items-center gap-1 transition-colors"
                >
                  <span>Open workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-5 rounded-3xl bg-[#12082b] border border-purple-800/60 hover:border-purple-600 transition-all space-y-4 shadow-xl"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm font-bold text-white">{proj.name}</div>
                        <div className="text-xs text-purple-300/70 mt-0.5">
                          {proj.isCloudOnly ? "Cloud hosted" : "Local folder linked"} · edited {proj.updatedDaysAgo}d ago
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        proj.isCloudOnly
                          ? "bg-purple-950/80 text-purple-200 border border-purple-700/60"
                          : "bg-emerald-950/80 text-emerald-300 border border-emerald-800/80"
                      }`}>
                        {proj.isCloudOnly ? "Cloud" : "Local"}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2.5 rounded-xl bg-[#180e38] border border-purple-800/60">
                        <div className="text-purple-300/70 text-[10px]">Nodes</div>
                        <div className="font-bold text-white mt-0.5">{proj.stats.nodes}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#180e38] border border-purple-800/60">
                        <div className="text-purple-300/70 text-[10px]">Clusters</div>
                        <div className="font-bold text-white mt-0.5">{proj.stats.clusters}</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#180e38] border border-purple-800/60">
                        <div className="text-purple-300/70 text-[10px]">Coverage</div>
                        <div className="font-bold text-emerald-400 mt-0.5">{proj.stats.coveragePercent}%</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href="/projects"
                        onClick={() => setActiveProject(proj)}
                        className="w-full py-2 px-3 rounded-xl bg-[#1c0f3f] hover:bg-[#281559] border border-purple-700/60 text-xs font-semibold text-center text-purple-200 hover:text-white transition-colors"
                      >
                        Open project workbench
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit Trail & Decision Log */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-purple-300">
                  Tamper-Evident Decision Trail
                </h2>
                <Link
                  href="/activity"
                  className="text-xs text-purple-300 hover:text-white font-semibold transition-colors"
                >
                  View full audit log
                </Link>
              </div>

              <div className="bg-[#12082b] border border-purple-800/60 rounded-3xl p-5 space-y-3 shadow-xl">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start justify-between p-3.5 rounded-2xl bg-[#180e38] border border-purple-800/60 text-xs"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-white">{act.title}</div>
                        <div className="text-purple-300/70 text-[11px] mt-0.5">{act.description}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-4">
                      <div className="text-purple-300/60 text-[11px]">{act.timestamp}</div>
                      <div className="font-mono text-[10px] text-purple-400/50 mt-0.5">Local demo activity</div>
                    </div>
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
