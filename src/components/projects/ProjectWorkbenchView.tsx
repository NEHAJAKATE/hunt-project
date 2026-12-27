"use client";

import React, { useState } from "react";
import { 
  Folder, 
  Share2, 
  GitBranch, 
  MoreHorizontal, 
  Code, 
  ChevronRight, 
  FolderOpen,
  Layers,
  Sparkles,
  FileCode,
  Copy,
  Check,
  X,
  Download,
  RefreshCw
} from "lucide-react";
import { Project } from "@/types";
import { useApp } from "@/context/AppContext";

export function ProjectWorkbenchView({ 
  project, 
  onOpenBlueprint, 
  onOpenDeepView
}: { 
  project: Project; 
  onOpenBlueprint: () => void; 
  onOpenDeepView: () => void;
}) {
  const { linkLocalFolder, setIsAiDrawerOpen } = useApp();
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [folderInput, setFolderInput] = useState("");
  const [openAccordion, setOpenAccordion] = useState<string | null>("Determinism");
  
  // Interactive Modals & Menus
  const [showMemoryTree, setShowMemoryTree] = useState(false);
  const [showApiModal, setShowApiModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [copiedApi, setCopiedApi] = useState(false);
  const projectFiles = project.modules.flatMap((module) => module.files);
  const projectLinks = projectFiles.reduce((total, file) => total + file.connections.length, 0);

  const handleLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (folderInput.trim()) {
      linkLocalFolder(project.id, folderInput.trim());
      setShowFolderModal(false);
    }
  };

  const toggleAccordion = (name: string) => {
    setOpenAccordion(openAccordion === name ? null : name);
  };

  const handleReindex = () => {
    setShowMoreMenu(false);
    alert("Re-indexing is not available yet. Upload the project again to refresh its file index.");
  };

  const handleExportJson = () => {
    setShowMoreMenu(false);
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${project.id}-brain.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const copyCurl = () => {
    navigator.clipboard.writeText(`curl -X POST http://localhost:8421/graphql \\
  -H "Content-Type: application/json" \\
  -d '{"query": "{ project(id: \\"${project.id}\\") { name stats { nodes determinismDct } } }"}'`);
    setCopiedApi(true);
    setTimeout(() => setCopiedApi(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 text-purple-200 select-none">
      {/* Header section */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            {project.name}
          </h1>
          <div className="text-xs text-purple-300/70 mt-0.5">
            Project type: {project.type === "cloud" ? "Cloud" : "Local"} · edited {project.updatedDaysAgo}d ago ·{" "}
            <span className="text-purple-400 font-medium">
              {project.syncStatus.gitHubBrain.repoUrl ? "GitHub repository" : project.isHosted ? "Cloud-hosted" : "Local workspace"}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 relative">
          <button
            onClick={onOpenBlueprint}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-semibold transition-all shadow-[0_0_15px_rgba(168,85,247,0.35)] cursor-pointer"
          >
            Open workbench
          </button>
          <button
            onClick={() => setIsAiDrawerOpen(true)}
            className="p-1.5 rounded-xl bg-[#170c38] hover:bg-[#251352] border border-purple-800/60 text-purple-300 hover:text-white transition-colors cursor-pointer"
            title="Brain Hunt AI context"
          >
            <Sparkles className="w-4 h-4 text-purple-300" />
          </button>
          <button
            onClick={() => setShowApiModal(true)}
            className="p-1.5 rounded-xl bg-[#170c38] hover:bg-[#251352] border border-purple-800/60 text-purple-300 hover:text-white transition-colors cursor-pointer"
            title="API endpoints"
          >
            <Code className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowMoreMenu(!showMoreMenu)}
            className="p-1.5 rounded-xl bg-[#170c38] hover:bg-[#251352] border border-purple-800/60 text-purple-300 hover:text-white transition-colors cursor-pointer"
            title="More actions"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {/* More actions dropdown */}
          {showMoreMenu && (
            <div className="absolute top-10 right-0 w-52 bg-[#140b2e] border border-purple-700/80 rounded-2xl shadow-2xl py-1.5 z-40 text-xs">
              <button
                onClick={handleReindex}
                className="w-full text-left px-3 py-2 text-purple-200 hover:bg-[#1f0f47] hover:text-white flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-purple-400" />
                <span>Re-index AST</span>
              </button>
              <button
                onClick={handleExportJson}
                className="w-full text-left px-3 py-2 text-purple-200 hover:bg-[#1f0f47] hover:text-white flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export Brain (JSON)</span>
              </button>
              <button
                onClick={() => {
                  setShowMoreMenu(false);
                  setShowFolderModal(true);
                }}
                className="w-full text-left px-3 py-2 text-purple-200 hover:bg-[#1f0f47] hover:text-white flex items-center gap-2 cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>Configure Source Folder</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Alert banner if no local folder linked */}
      {!project.hasLocalFolder && (
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#140a2c] border border-purple-800/60 text-xs text-purple-200 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="text-purple-300/80">
              This brain has no local source folder, so file open, editing and rebuild are off.
            </span>
          </div>
          <button
            onClick={() => setShowFolderModal(true)}
            className="text-purple-400 hover:text-purple-300 font-semibold hover:underline text-xs cursor-pointer"
          >
            Link source folder
          </button>
        </div>
      )}

      {/* 3 Big Action Cards: Blueprint, Deepview, Memory tree */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Blueprint */}
        <button
          onClick={onOpenBlueprint}
          className="group p-5 rounded-2xl bg-[#12082b] hover:bg-[#180d38] border border-purple-800/60 hover:border-purple-500/80 text-center transition-all flex flex-col items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <Layers className="w-6 h-6 text-purple-400 group-hover:scale-110 transition-transform" />
          <div className="text-xs font-semibold text-white group-hover:text-purple-300">
            Blueprint
          </div>
          <div className="text-[11px] text-purple-300/70">
            {project.modules.length} modules · {projectFiles.length} files
          </div>
        </button>

        {/* Card 2: Deepview */}
        <button
          onClick={onOpenDeepView}
          className="group p-5 rounded-2xl bg-[#12082b] hover:bg-[#180d38] border border-purple-800/60 hover:border-purple-500/80 text-center transition-all flex flex-col items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <Share2 className="w-6 h-6 text-violet-400 group-hover:scale-110 transition-transform" />
          <div className="text-xs font-semibold text-white group-hover:text-violet-300">
            Deepview
          </div>
          <div className="text-[11px] text-purple-300/70">
            {projectLinks} detected file links
          </div>
        </button>

        {/* Card 3: Memory tree */}
        <button
          onClick={() => setShowMemoryTree(true)}
          className="group p-5 rounded-2xl bg-[#12082b] hover:bg-[#180d38] border border-purple-800/60 hover:border-purple-500/80 text-center transition-all flex flex-col items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <GitBranch className="w-6 h-6 text-fuchsia-400 group-hover:scale-110 transition-transform" />
          <div className="text-xs font-semibold text-white group-hover:text-fuchsia-300">
            Memory tree
          </div>
          <div className="text-[11px] text-purple-300/70">
            {project.modules.length} folders · {projectFiles.length} files
          </div>
        </button>
      </div>

      {/* Sync Status Pipeline Section */}
      <div className="p-5 rounded-2xl bg-[#12082b] border border-purple-800/60 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">
            Sync status
          </h2>
          <div className="flex items-center gap-2 text-[11px] text-purple-300/70">
            <span>source, brain, cloud, GitHub</span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-900/60 text-purple-200 border border-purple-600/50">
              Auto-sync PRO
            </span>
          </div>
        </div>

        <p className="text-[11px] text-purple-300/70">
          Each stage shows its own action when it falls behind.
        </p>

        {/* Pipeline 4 Stages */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Stage 1: Project Source */}
          <div className="p-3.5 rounded-2xl bg-[#170c38] border border-purple-800/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-white">1 Project Source</span>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                project.syncStatus.projectSource.status === "LINKED"
                  ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800/80"
                  : "bg-purple-950/80 text-purple-300 border border-purple-700/60"
              }`}>
                {project.syncStatus.projectSource.label}
              </span>
            </div>
            <div className="text-[11px] text-purple-300/70 leading-snug">
              {project.syncStatus.projectSource.details}
            </div>
          </div>

          {/* Stage 2: Local Brain */}
          <div className="p-3.5 rounded-2xl bg-[#170c38] border border-purple-800/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-white">2 Local Brain</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800/80">
                {project.syncStatus.localBrain.label}
              </span>
            </div>
            <div className="text-[11px] text-purple-300/70 leading-snug">
              Built {project.syncStatus.localBrain.builtDaysAgo}d ago<br />
              {project.syncStatus.localBrain.commitRecorded ? "commit recorded" : "commit not recorded"}<br />
              <span className="text-emerald-400 flex items-center gap-1 mt-0.5">
                ✓ Matches the source
              </span>
            </div>
          </div>

          {/* Stage 3: Cloud Brain */}
          <div className="p-3.5 rounded-2xl bg-[#170c38] border border-purple-800/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-white">3 Cloud Brain</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800/80">
                {project.syncStatus.cloudBrain.label}
              </span>
            </div>
            <div className="text-[11px] text-purple-300/70 leading-snug">
              {project.syncStatus.cloudBrain.status === "IN SYNC" ? (
                <>
                  Hosted on Brain Hunt Cloud<br />
                  <span className="text-emerald-400 flex items-center gap-1 mt-0.5">✓ Synced</span>
                </>
              ) : (
                "A cloud index has not been connected for this project."
              )}
            </div>
          </div>

          {/* Stage 4: GitHub Brain */}
          <div className="p-3.5 rounded-2xl bg-[#170c38] border border-purple-800/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-white">4 GitHub Brain</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-950/80 text-purple-300 border border-purple-700/60">
                {project.syncStatus.gitHubBrain.label}
              </span>
            </div>
            <div className="text-[11px] text-purple-300/70 leading-snug break-words">
              {project.syncStatus.gitHubBrain.repoUrl ?? "This project has no GitHub origin"}
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Accordions */}
      <div className="space-y-2.5">
        {/* Accordion: Connections */}
        <div className="rounded-2xl bg-[#12082b] border border-purple-800/60 overflow-hidden shadow-xs">
          <button
            onClick={() => toggleAccordion("Connections")}
            className="w-full flex items-center justify-between p-4 text-xs text-left hover:bg-[#180d38] transition-colors cursor-pointer"
          >
            <span className="font-semibold text-white">Connections</span>
            <div className="flex items-center gap-2 text-purple-300/70">
              <span className="text-[11px]">Not configured</span>
              <ChevronRight className={`w-3.5 h-3.5 text-purple-400 transition-transform ${openAccordion === "Connections" ? "rotate-90" : ""}`} />
            </div>
          </button>
          {openAccordion === "Connections" && (
            <div className="p-4 border-t border-purple-800/60 text-xs text-purple-200 space-y-2 bg-[#170c38]/60">
              <div className="flex items-center justify-between">
                <span>Model Context Protocol (stdio):</span>
                <span className="text-purple-300 font-mono">Not running</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Direct GraphQL & REST API:</span>
                <span className="text-purple-300 font-mono">Not available</span>
              </div>
            </div>
          )}
        </div>

        {/* Accordion: Determinism */}
        <div className="rounded-2xl bg-[#12082b] border border-purple-800/60 overflow-hidden shadow-xs">
          <button
            onClick={() => toggleAccordion("Determinism")}
            className="w-full flex items-center justify-between p-4 text-xs text-left hover:bg-[#180d38] transition-colors cursor-pointer"
          >
            <span className="font-semibold text-white">Determinism</span>
            <div className="flex items-center gap-2 text-purple-300/70">
              <span className="text-[11px]">dct {project.stats.determinismDct.toFixed(2)} · coverage {project.stats.coveragePercent}%</span>
              <ChevronRight className={`w-3.5 h-3.5 text-purple-400 transition-transform ${openAccordion === "Determinism" ? "rotate-90" : ""}`} />
            </div>
          </button>
          {openAccordion === "Determinism" && (
            <div className="p-4 border-t border-purple-800/60 text-xs text-purple-200 space-y-2 bg-[#170c38]/60">
              <p className="text-purple-300/80">
                Deterministic Code Tree (DCT) measures reproducibility of AST graph extractions across build environments.
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div className="p-3 bg-[#170c38] rounded-xl border border-purple-800/60">
                  <div className="text-purple-300/70">DCT Index Score:</div>
                  <div className="font-bold text-purple-400 text-sm">{project.stats.determinismDct.toFixed(2)}</div>
                </div>
                <div className="p-3 bg-[#170c38] rounded-xl border border-purple-800/60">
                  <div className="text-purple-300/70">AST Coverage:</div>
                  <div className="font-bold text-emerald-400 text-sm">{project.stats.coveragePercent}%</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Accordion: Analytics */}
        <div className="rounded-2xl bg-[#12082b] border border-purple-800/60 overflow-hidden shadow-xs">
          <button
            onClick={() => toggleAccordion("Analytics")}
            className="w-full flex items-center justify-between p-4 text-xs text-left hover:bg-[#180d38] transition-colors cursor-pointer"
          >
            <span className="font-semibold text-white">Analytics</span>
            <div className="flex items-center gap-2 text-purple-300/70">
              <span className="text-[11px]">{project.stats.clusters} clusters · {project.stats.nodes} nodes</span>
              <ChevronRight className={`w-3.5 h-3.5 text-purple-400 transition-transform ${openAccordion === "Analytics" ? "rotate-90" : ""}`} />
            </div>
          </button>
          {openAccordion === "Analytics" && (
            <div className="p-4 border-t border-purple-800/60 text-xs text-purple-200 space-y-2 bg-[#170c38]/60">
              <p className="text-purple-300/80">
                {project.modules.length
                  ? `Indexed ${projectFiles.length} project files in ${project.modules.length} modules with ${projectLinks} internal imports.`
                  : "No files have been indexed for this project yet."}
              </p>
              <div className="flex flex-wrap gap-2">
                {project.modules.map((module) => (
                  <span key={module.id} className="rounded-lg border border-purple-700/50 bg-purple-950/40 px-2 py-1 text-[10px] text-purple-200">
                    {module.name} · {module.files.length} files
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Accordion: GitHub publish */}
        <div className="rounded-2xl bg-[#12082b] border border-purple-800/60 overflow-hidden shadow-xs">
          <button
            onClick={() => toggleAccordion("GitHub publish")}
            className="w-full flex items-center justify-between p-4 text-xs text-left hover:bg-[#180d38] transition-colors cursor-pointer"
          >
            <span className="font-semibold text-white">GitHub publish</span>
            <div className="flex items-center gap-2 text-purple-300/70">
              <span className="text-[11px]">{project.syncStatus.gitHubBrain.repoUrl ? "repository connected" : "not yet published"}</span>
              <ChevronRight className={`w-3.5 h-3.5 text-purple-400 transition-transform ${openAccordion === "GitHub publish" ? "rotate-90" : ""}`} />
            </div>
          </button>
          {openAccordion === "GitHub publish" && (
            <div className="p-4 border-t border-purple-800/60 text-xs text-purple-200 space-y-2 bg-[#170c38]/60">
              <p className="text-purple-300/80">
                {project.syncStatus.gitHubBrain.repoUrl
                  ? `Imported from ${project.syncStatus.gitHubBrain.repoUrl}.`
                  : "Push this project brain index to a GitHub repository to share team memory."}
              </p>
              <button className="px-3 py-1.5 rounded-xl bg-purple-900/80 hover:bg-purple-800 text-purple-100 text-xs font-medium border border-purple-600/50 cursor-pointer">
                Connect GitHub Repository
              </button>
            </div>
          )}
        </div>

        {/* Accordion: Instances */}
        <div className="rounded-2xl bg-[#12082b] border border-purple-800/60 overflow-hidden shadow-xs">
          <button
            onClick={() => toggleAccordion("Instances")}
            className="w-full flex items-center justify-between p-4 text-xs text-left hover:bg-[#180d38] transition-colors cursor-pointer"
          >
            <span className="font-semibold text-white">Instances</span>
            <div className="flex items-center gap-2 text-purple-300/70">
              <span className="text-[11px]">no instances yet</span>
              <ChevronRight className={`w-3.5 h-3.5 text-purple-400 transition-transform ${openAccordion === "Instances" ? "rotate-90" : ""}`} />
            </div>
          </button>
          {openAccordion === "Instances" && (
            <div className="p-4 border-t border-purple-800/60 text-xs text-purple-200 space-y-2 bg-[#170c38]/60">
              <p className="text-purple-300/80">Remote build runners or worker nodes attached to this brain.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Memory Tree Explorer */}
      {showMemoryTree && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-2xl bg-[#12082b] border border-purple-700/80 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-purple-800/60 pb-3">
              <div className="flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-bold text-white">
                  {project.name} — Project File Tree
                </h3>
              </div>
              <button
                onClick={() => setShowMemoryTree(false)}
                className="text-purple-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-3 font-mono text-xs">
              {!project.modules.length && (
                <p className="rounded-xl border border-purple-800/60 bg-[#170c38] p-4 text-purple-300/70">
                  No project files have been indexed yet.
                </p>
              )}
              {project.modules.map((mod) => (
                <div key={mod.id} className="p-3.5 rounded-2xl bg-[#170c38] border border-purple-800/60">
                  <div className="font-bold text-purple-300 flex items-center justify-between mb-2">
                    <span className="flex items-center gap-1.5">
                      <Folder className="w-4 h-4 text-purple-400" />
                      /{mod.name}
                    </span>
                    <span className="text-[10px] text-purple-400/70">{mod.filesCount} files</span>
                  </div>

                  <div className="pl-4 space-y-1.5 border-l border-purple-800/60">
                    {mod.files.map((f) => (
                      <div key={f.path} className="flex items-center justify-between text-purple-200 hover:text-white py-0.5">
                        <span className="flex items-center gap-1.5 truncate">
                          <FileCode className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                          {f.name}
                        </span>
                        <span className="text-[10px] text-emerald-400">imp {f.importance}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowMemoryTree(false)}
                className="px-4 py-2 bg-[#201046] hover:bg-[#2c1969] text-purple-200 border border-purple-600/50 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Close Tree
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: API Schema */}
      {showApiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-xl bg-[#12082b] border border-purple-700/80 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-purple-800/60 pb-3">
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-bold text-white">
                  Brain Hunt Live GraphQL & REST API
                </h3>
              </div>
              <button
                onClick={() => setShowApiModal(false)}
                className="text-purple-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-purple-200/70">
              Query this project&apos;s AST graph, calculate blast radius, or inject external annotations over HTTP.
            </p>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-purple-200">
                <span>cURL Example:</span>
                <button
                  onClick={copyCurl}
                  className="flex items-center gap-1 text-purple-300 hover:text-white cursor-pointer"
                >
                  {copiedApi ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedApi ? "Copied!" : "Copy command"}</span>
                </button>
              </div>

              <pre className="p-3.5 bg-[#0d0620] border border-purple-900/60 rounded-2xl text-[11px] font-mono text-purple-200 overflow-x-auto">
{`curl -X POST http://localhost:8421/graphql \\
  -H "Content-Type: application/json" \\
  -d '{"query": "{ project(id: \\"${project.id}\\") { name stats { nodes determinismDct } } }"}'`}
              </pre>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowApiModal(false)}
                className="px-5 py-2 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-semibold rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.35)] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Link Folder */}
      {showFolderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#12082b] border border-purple-700/80 rounded-3xl p-6 shadow-2xl text-purple-200 space-y-4">
            <h3 className="text-sm font-semibold text-white">Link Local Source Code Folder</h3>
            <p className="text-xs text-purple-300/70">
              Enter the local directory where the repository code resides on your computer.
            </p>
            <form onSubmit={handleLink} className="space-y-4">
              <input
                type="text"
                required
                placeholder="C:\path\to\your\project"
                value={folderInput}
                onChange={(e) => setFolderInput(e.target.value)}
                className="w-full bg-[#180e38] border border-purple-700/60 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono"
              />
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowFolderModal(false)}
                  className="bg-[#1a0f35] hover:bg-[#25154d] text-purple-200 text-xs py-2 px-3.5 rounded-xl border border-purple-800/60 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-semibold py-2 px-4 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.35)] cursor-pointer"
                >
                  Link Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
