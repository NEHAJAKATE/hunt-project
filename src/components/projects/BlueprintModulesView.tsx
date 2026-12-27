"use client";

import React, { useState } from "react";
import { X, Layers, FileCode, ArrowRight, Sparkles } from "lucide-react";
import { Project, BlueprintModule, BlueprintFile } from "@/types";
import { useApp } from "@/context/AppContext";

export function BlueprintModulesView({ 
  project, 
  onClose 
}: { 
  project: Project; 
  onClose: () => void; 
}) {
  const { setIsAiDrawerOpen } = useApp();
  const [selectedModule, setSelectedModule] = useState<BlueprintModule | null>(project.modules[0] || null);
  const [selectedFile, setSelectedFile] = useState<BlueprintFile | null>(
    project.modules[0]?.files[0] || null
  );
  const [explainPrompt, setExplainPrompt] = useState<string | null>(null);

  const handleExplain = (file: BlueprintFile) => {
    setSelectedFile(file);
    setExplainPrompt(`${file.path} has ${file.connections.length} detected outgoing file dependencies in this imported project.`);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0a0518] select-none text-purple-100 overflow-hidden">
      {/* Tab bar */}
      <div className="h-10 shrink-0 bg-[#0c071d] border-b border-purple-900/50 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1 rounded-t-xl bg-[#140b2e] border-t border-x border-purple-700/60 text-xs font-semibold text-white">
            <span className="w-2 h-2 rounded-full bg-purple-400"></span>
            <span>Blueprint</span>
            <button
              onClick={onClose}
              className="ml-2 text-purple-300 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <button
          onClick={() => setIsAiDrawerOpen(true)}
          className="flex items-center gap-1.5 text-xs text-purple-300 hover:text-white font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>Ask Brain Hunt AI</span>
        </button>
      </div>

      {/* Main body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Blueprint
          </h1>
          <p className="text-xs text-purple-300/70 mt-1">
            Click a module to browse its imported files and detected dependencies. Click &quot;explain&quot; for neural AI insights.
          </p>
        </div>

        {/* Modules Section */}
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300/60 mb-3">
            Modules
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {project.modules.map((mod) => {
              const isSelected = selectedModule?.id === mod.id;
              return (
                <button
                  key={mod.id}
                  onClick={() => {
                    setSelectedModule(mod);
                    setSelectedFile(mod.files[0] || null);
                    setExplainPrompt(null);
                  }}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#180c38] border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                      : "bg-[#12082b] border-purple-900/50 hover:border-purple-700 hover:bg-[#160b35]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-white">{mod.name}</span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-purple-950/80 text-purple-200 border border-purple-700/60">
                      Module
                    </span>
                  </div>

                  <p className="text-xs text-purple-200/70 mb-3 leading-snug">
                    {mod.filesCount} files in this module.
                  </p>

                  <div className="text-[11px] text-purple-300/60 font-mono flex items-center justify-between">
                    <span>peak imp {mod.peakImportance.toFixed(1)}</span>
                    <span>{mod.filesCount} files</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Module Files Drill-Down View */}
        {selectedModule && (
          <div className="bg-[#12082b] border border-purple-900/60 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-purple-900/50 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-400" />
                  Files in {selectedModule.name}
                </h3>
                <p className="text-[11px] text-purple-300/70 mt-0.5">                {selectedModule.summary}</p>
              </div>
              <span className="text-xs font-mono text-purple-300/60">
                {selectedModule.files.length} indexed files
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Files list */}
              <div className="space-y-2">
                {selectedModule.files.map((file) => {
                  const isFileSelected = selectedFile?.path === file.path;
                  return (
                    <div
                      key={file.path}
                      onClick={() => {
                        setSelectedFile(file);
                        setExplainPrompt(null);
                      }}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        isFileSelected
                          ? "bg-[#1f0f47] border-purple-500 text-white shadow-[0_0_12px_rgba(168,85,247,0.25)]"
                          : "bg-[#150a32] border-purple-900/40 hover:bg-[#1a0c3f] text-purple-200"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <FileCode className="w-4 h-4 text-purple-400 shrink-0" />
                        <div>
                          <div className="text-xs font-semibold">{file.name}</div>
                          <div className="text-[11px] text-purple-300/60 font-mono">{file.path}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-mono text-purple-300 font-semibold">
                          imp {file.importance.toFixed(1)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExplain(file);
                          }}
                          className="px-2.5 py-1 text-[10px] font-semibold rounded-lg bg-purple-900/60 hover:bg-purple-600 text-purple-200 hover:text-white transition-colors cursor-pointer"
                        >
                          explain
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selected File Details & Connections */}
              {selectedFile && (
                <div className="bg-[#150a32] border border-purple-800/60 rounded-2xl p-4 space-y-4">
                  <div className="flex items-center justify-between border-b border-purple-800/50 pb-2">
                    <span className="text-xs font-bold text-white">
                      File Connections: {selectedFile.name}
                    </span>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-purple-900/60 text-purple-200 border border-purple-700/50">
                      {selectedFile.type}
                    </span>
                  </div>

                  <div>
                    <div className="text-[11px] text-purple-300/70 mb-2">Detected file dependencies:</div>
                    {selectedFile.connections.length === 0 ? (
                      <div className="text-xs text-purple-400/50">Standalone leaf file (no outgoing imports).</div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {selectedFile.connections.map((conn) => (
                          <span
                            key={conn}
                            className="px-2.5 py-1 rounded-xl bg-[#1e0f45] border border-purple-700/60 text-xs text-purple-200 font-mono flex items-center gap-1.5"
                          >
                            <ArrowRight className="w-3 h-3 text-purple-400" />
                            {conn}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {explainPrompt && (
                    <div className="p-3.5 bg-[#1f1049] border border-purple-500/40 rounded-xl text-xs space-y-1.5 animate-in fade-in shadow-[0_0_15px_rgba(168,85,247,0.25)]">
                      <div className="flex items-center gap-1.5 text-purple-200 font-bold text-[11px]">
                        <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                        <span>Brain Hunt AI Explanation</span>
                      </div>
                      <p className="text-purple-100 text-[11px] leading-relaxed">
                        {explainPrompt}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
