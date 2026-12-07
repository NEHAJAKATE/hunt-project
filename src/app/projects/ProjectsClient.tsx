"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { ProjectListColumn } from "@/components/projects/ProjectListColumn";
import { ProjectWorkbenchView } from "@/components/projects/ProjectWorkbenchView";
import { BlueprintModulesView } from "@/components/projects/BlueprintModulesView";
import { BrainHuntAiDrawer } from "@/components/ai/BrainHuntAiDrawer";
import { VisualizeCanvas } from "@/components/visualize/VisualizeCanvas";
import { useApp } from "@/context/AppContext";
import { Lightbulb, ShieldCheck } from "lucide-react";

export function ProjectsClient() {
  const { activeProject } = useApp();
  const [activeTab, setActiveTab] = useState<"overview" | "blueprint" | "deepview">("overview");

  return (
    <div className="flex h-[calc(100dvh-4rem)] w-screen overflow-hidden bg-[#090514] text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopNav />
        <div className="flex-1 flex h-full overflow-hidden relative">
          <ProjectListColumn />
          <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#0c071d]">
            {activeProject ? (
              activeTab === "deepview" ? (
                <VisualizeCanvas key={activeProject.id} project={activeProject} onBack={() => setActiveTab("overview")} />
              ) : activeTab === "blueprint" ? (
                <BlueprintModulesView key={activeProject.id} project={activeProject} onClose={() => setActiveTab("overview")} />
              ) : (
                <ProjectWorkbenchView
                  key={activeProject.id}
                  project={activeProject}
                  onOpenBlueprint={() => setActiveTab("blueprint")}
                  onOpenDeepView={() => setActiveTab("deepview")}
                />
              )
            ) : (
              <div className="flex-1 flex items-center justify-center text-purple-300/50 text-xs">
                Select a project from the left panel to begin.
              </div>
            )}
            <div className="h-7 shrink-0 bg-[#080414] border-t border-purple-950 px-4 flex items-center justify-between text-[11px] text-purple-300/70 select-none">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => alert("Brain Hunt Tip: Press Ctrl+K to jump between projects or open Deep View.")}
                  className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#160c38] hover:bg-[#231354] border border-purple-800 text-purple-200 transition-colors cursor-pointer"
                >
                  <Lightbulb className="w-3 h-3 text-amber-300" />
                  <span>Tips</span>
                </button>
                <span className="hidden sm:inline">
                  {activeProject?.name} · {activeProject?.hasLocalFolder ? "Local linked" : "Cloud brain"}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1 text-purple-300/80">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  Local activity log
                </span>
                <span className="font-mono text-purple-300/80">
                  {activeProject?.modules.length ? "Project index" : "No files indexed"}
                </span>
              </div>
            </div>
          </div>
          <BrainHuntAiDrawer />
        </div>
      </div>
    </div>
  );
}
