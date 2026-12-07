"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { BrainHuntAiDrawer } from "@/components/ai/BrainHuntAiDrawer";
import { useApp } from "@/context/AppContext";
import { 
  FileCode, 
  Search, 
  ArrowRight, 
  Sparkles
} from "lucide-react";

export default function ExplorerPage() {
  const { activeProject, setIsAiDrawerOpen } = useApp();
  const [search, setSearch] = useState("");
  const [selectedFile, setSelectedFile] = useState(
    activeProject?.modules[0]?.files[0] || null
  );

  const allFiles = activeProject?.modules.flatMap((m) => m.files) || [];
  const filteredFiles = allFiles.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.path.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100dvh-4rem)] w-screen overflow-hidden bg-[#090514] text-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopNav />

        <div className="flex-1 flex h-full overflow-hidden relative">
          {/* File Tree Left Pane in Purple */}
          <div className="w-80 shrink-0 bg-[#0c061d] border-r border-purple-900/50 flex flex-col h-full select-none">
            <div className="p-3 border-b border-purple-900/40">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#140a2c] border border-purple-800/60 rounded-xl text-xs text-purple-200">
                <Search className="w-3.5 h-3.5 text-purple-400" />
                <input
                  type="text"
                  placeholder="Filter repository files..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-transparent border-none text-xs text-white placeholder-purple-400/40 focus:outline-hidden w-full"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300/60 px-3 py-1">
                {activeProject?.name} Indexed Files
              </div>
              {filteredFiles.map((f) => {
                const isSelected = selectedFile?.path === f.path;
                return (
                  <button
                    key={f.path}
                    onClick={() => setSelectedFile(f)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#1f0f47] text-white font-semibold border border-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.25)]"
                        : "text-purple-200 hover:bg-[#140a2c] hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileCode className="w-4 h-4 text-purple-400 shrink-0" />
                      <span className="truncate">{f.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-purple-300/60 shrink-0 ml-2">
                      imp {f.importance}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Inspection Area */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-[#090514]">
            {selectedFile ? (
              <div className="space-y-6 max-w-4xl">
                <div className="flex items-start justify-between border-b border-purple-900/50 pb-4">
                  <div>
                    <h1 className="text-xl font-bold font-mono text-white flex items-center gap-2">
                      <FileCode className="w-5 h-5 text-purple-400" />
                      {selectedFile.name}
                    </h1>
                    <div className="text-xs text-purple-300/70 font-mono mt-1">
                      {selectedFile.path}
                    </div>
                  </div>

                  <button
                    onClick={() => setIsAiDrawerOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#180e38] hover:bg-[#251454] border border-purple-700/60 rounded-xl text-xs text-purple-200 hover:text-white font-semibold transition-all shadow-sm cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                    <span>Explain AST</span>
                  </button>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 bg-[#12082b] border border-purple-800/60 rounded-2xl shadow-lg">
                    <div className="text-[10px] uppercase font-bold text-purple-300/60">Importance</div>
                    <div className="text-xl font-bold text-purple-300 mt-1 font-mono">
                      {selectedFile.importance} / 10
                    </div>
                  </div>
                  <div className="p-3.5 bg-[#12082b] border border-purple-800/60 rounded-2xl shadow-lg">
                    <div className="text-[10px] uppercase font-bold text-purple-300/60">File Type</div>
                    <div className="text-xl font-bold text-purple-200 mt-1 font-mono">
                      {selectedFile.type}
                    </div>
                  </div>
                  <div className="p-3.5 bg-[#12082b] border border-purple-800/60 rounded-2xl shadow-lg">
                    <div className="text-[10px] uppercase font-bold text-purple-300/60">Dependencies</div>
                    <div className="text-xl font-bold text-emerald-400 mt-1 font-mono">
                      {selectedFile.connections.length}
                    </div>
                  </div>
                </div>

                {/* Downstream Call Graph */}
                <div className="bg-[#12082b] border border-purple-800/60 rounded-3xl p-6 space-y-3 shadow-xl">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-purple-200">
                    Direct & 2-Hop Downstream Imports
                  </h3>
                  {selectedFile.connections.length === 0 ? (
                    <div className="text-xs text-purple-400/50">No outgoing dependencies.</div>
                  ) : (
                    <div className="space-y-2">
                      {selectedFile.connections.map((c) => (
                        <div
                          key={c}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#170c38] border border-purple-900/60 text-xs font-mono text-purple-100"
                        >
                          <span className="flex items-center gap-2">
                            <ArrowRight className="w-3.5 h-3.5 text-purple-400" />
                            {c}
                          </span>
                          <span className="text-[10px] text-emerald-400 font-semibold">Import Verified</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-xs text-purple-400/50">Select a file from the explorer pane.</div>
            )}
          </div>

          <BrainHuntAiDrawer />
        </div>
      </div>
    </div>
  );
}
