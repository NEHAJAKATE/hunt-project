"use client";

import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { BrainHuntAiDrawer } from "@/components/ai/BrainHuntAiDrawer";
import { useApp } from "@/context/AppContext";
import { Activity, Play } from "lucide-react";

export default function ActivityPage() {
  const { activities, addActivity } = useApp();

  const handleRunAudit = () => {
    addActivity({
      title: "Local audit note created",
      description: "This demo interface does not execute an AST or determinism audit.",
      type: "audit"
    });
  };

  return (
    <div className="flex h-[calc(100dvh-4rem)] w-screen overflow-hidden bg-[#090514] text-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopNav />

        <div className="flex-1 flex h-full overflow-hidden relative">
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-5xl">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white mb-1 flex items-center gap-2.5">
                  <Activity className="w-6 h-6 text-purple-400" />
                  Local Activity Log
                </h1>
                <p className="text-xs text-purple-200/70">
                  Local UI events are listed here. They are not cryptographically signed or tamper-evident.
                </p>
              </div>

              <button
                onClick={handleRunAudit}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Add audit note</span>
              </button>
            </div>

            {/* List of activity entries in Purple & Lavender */}
            <div className="space-y-3">
              {activities.map((act) => (
                <div
                  key={act.id}
                  className="p-4 rounded-2xl bg-[#12082b] border border-purple-800/60 flex items-start justify-between text-xs shadow-md"
                >
                  <div className="flex items-start gap-3.5">
                    <Activity className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-semibold text-white text-sm">{act.title}</div>
                      <p className="text-purple-200/70 text-xs leading-relaxed">{act.description}</p>
                      <div className="flex items-center gap-2 text-[10px] text-purple-300/60 pt-1">
                        <span className="font-mono">Local entry · not verified cryptographically</span>
                      </div>
                    </div>
                  </div>

                  <span className="text-purple-300/60 text-[11px] shrink-0 font-mono ml-4">
                    {act.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <BrainHuntAiDrawer />
        </div>
      </div>
    </div>
  );
}
