"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, FolderGit2, Eye, Settings, User, Sparkles, X, ArrowRight } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function CommandPalette() {
  const { isCommandPaletteOpen, setIsCommandPaletteOpen, projects, setActiveProject, setIsAiDrawerOpen } = useApp();
  const [query, setQuery] = useState("");
  const router = useRouter();

  const closePalette = () => {
    setQuery("");
    setIsCommandPaletteOpen(false);
  };

  if (!isCommandPaletteOpen) return null;

  const quickActions = [
    {
      id: "view-blueprint",
      title: "Open Blueprint View",
      subtitle: "Inspect modules, peak importance & file connections",
      icon: Eye,
      action: () => {
        router.push("/projects");
        closePalette();
      }
    },
    {
      id: "open-ai",
      title: "Configure Brain Hunt AI",
      subtitle: "Connect Gemini key or inspect MCP bridge",
      icon: Sparkles,
      action: () => {
        setIsAiDrawerOpen(true);
        closePalette();
      }
    },
    {
      id: "open-settings",
      title: "Settings & Developer Cockpit",
      subtitle: "Appearance, token configuration & sync parameters",
      icon: Settings,
      action: () => {
        router.push("/settings");
        closePalette();
      }
    },
    {
      id: "open-profile",
      title: "Pioneer Member Profile",
      subtitle: "Member #31 · Local plan details",
      icon: User,
      action: () => {
        router.push("/profile");
        closePalette();
      }
    }
  ];

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    (p.fullName && p.fullName.toLowerCase().includes(query.toLowerCase()))
  );

  const filteredActions = quickActions.filter((a) =>
    a.title.toLowerCase().includes(query.toLowerCase()) ||
    a.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-[#130a2c] border border-purple-700/80 rounded-2xl shadow-2xl overflow-hidden text-purple-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-purple-800/60 bg-[#180d38]">
          <Search className="w-5 h-5 text-purple-400 mr-3 shrink-0" />
          <input
            type="text"
            placeholder="Search or run a command in Brain Hunt..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent border-none text-white placeholder-purple-300/40 text-sm focus:outline-hidden"
          />
          <button
            onClick={closePalette}
            className="p-1 text-purple-300 hover:text-white rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-3">
          {/* Projects */}
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-purple-300/60 px-3 py-1">
              Projects
            </div>
            {filteredProjects.length === 0 ? (
              <div className="px-3 py-2 text-xs text-purple-300/40">No projects found</div>
            ) : (
              filteredProjects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setActiveProject(p);
                    router.push("/projects");
                    closePalette();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs hover:bg-[#201046] group transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <FolderGit2 className="w-4 h-4 text-purple-400" />
                    <div>
                      <div className="font-semibold text-white group-hover:text-purple-200">
                        {p.name}
                      </div>
                      <div className="text-[11px] text-purple-300/60">
                        {p.isCloudOnly ? "Cloud brain" : "Local brain"} · {p.stats.nodes} nodes
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))
            )}
          </div>

          {/* Quick Actions */}
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-purple-300/60 px-3 py-1">
              Navigation & Actions
            </div>
            {filteredActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  onClick={action.action}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs hover:bg-[#201046] group transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-purple-300" />
                    <div>
                      <div className="font-semibold text-white group-hover:text-purple-200">
                        {action.title}
                      </div>
                      <div className="text-[11px] text-purple-300/60">{action.subtitle}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 border-t border-purple-900/60 bg-[#100724] text-[11px] text-purple-300/60 flex justify-between items-center">
          <span>Navigate with mouse or keyboard</span>
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 bg-purple-950/80 rounded border border-purple-800 text-[10px] text-purple-300">esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  );
}
