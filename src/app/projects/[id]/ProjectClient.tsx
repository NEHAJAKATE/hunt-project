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

export function ProjectClient({ projectId }: { projectId: string }) {
  const { projects, theme } = useApp();
  const [activeTab, setActiveTab] = useState<"overview" | "blueprint" | "deepview">("overview");

  // Find project by id or fallback for compatibility
  const currentProject = projects.find(
    (p) => p.id === projectId || (projectId === "spiderbrain-core" && p.id === "brainhunt-core")
  ) || projects[0];

  return (
    <div
      className={`flex h-[calc(100dvh-4rem)] w-screen overflow-hidden transition-colors duration-200 ${
        theme === "light" ? "bg-[#faf8ff] text-purple-950" : "bg-[#090514] text-slate-100"
      }`}
    >
      <Sidebar />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopNav />

        <div className="flex-1 flex h-full overflow-hidden relative">
          <ProjectListColumn />

          <div
            className={`flex-1 flex flex-col h-full overflow-hidden transition-colors ${
              theme === "light" ? "bg-[#faf8ff]" : "bg-[#0c071d]"
            }`}
          >
            {currentProject ? (
              activeTab === "deepview" ? (
                <VisualizeCanvas key={currentProject.id} project={currentProject} onBack={() => setActiveTab("overview")} />
              ) : activeTab === "blueprint" ? (
                <BlueprintModulesView
                  key={currentProject.id}
                  project={currentProject}
                  onClose={() => setActiveTab("overview")}
                />
              ) : (
                <ProjectWorkbenchView
                  key={currentProject.id}
                  project={currentProject}
                  onOpenBlueprint={() => setActiveTab("blueprint")}
                  onOpenDeepView={() => setActiveTab("deepview")}
                />
              )
            ) : (
              <div
                className={`flex-1 flex items-center justify-center text-xs ${
                  theme === "light" ? "text-purple-600/70" : "text-purple-300/50"
                }`}
              >
                Project not found.
              </div>
            )}

            <div
              className={`h-7 shrink-0 px-4 flex items-center justify-between text-[11px] select-none border-t transition-colors ${
                theme === "light"
                  ? "bg-white border-purple-200 text-purple-700 font-medium"
                  : "bg-[#080414] border-purple-950 text-purple-300/70"
              }`}
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    alert(
                      "Brain Hunt Tip: Click on 'Open workbench' or 'Blueprint' to inspect individual module files."
                    )
                  }
                  className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer border ${
                    theme === "light"
                      ? "bg-purple-100/70 hover:bg-purple-200/80 border-purple-300 text-purple-900"
                      : "bg-[#160c38] hover:bg-[#231354] border-purple-800 text-purple-200"
                  }`}
                >
                  <Lightbulb className="w-3 h-3 text-amber-500" />
                  <span>Tips</span>
                </button>
                <span className="hidden sm:inline">
                  {currentProject?.name} · {currentProject?.hasLocalFolder ? "Local linked" : "Cloud brain"}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <span
                  className={`flex items-center gap-1 ${
                    theme === "light" ? "text-purple-700" : "text-purple-300/80"
                  }`}
                >
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  Local activity log
                </span>
                <span
                  className={`font-mono ${
                    theme === "light" ? "text-purple-800 font-semibold" : "text-purple-300/80"
                  }`}
                >
                  Sample data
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
