"use client";

import React, { useEffect, useRef, useState } from "react";
import { Plus, Info, HardDrive, X, UploadCloud, GitBranch, LoaderCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { isProjectFilePath } from "@/lib/projectAnalyzer";
import { fetchPublicGitHubProject } from "@/lib/githubImport";

export function ProjectListColumn() {
  const { projects, activeProject, setActiveProject, addProjectFromFiles } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [source, setSource] = useState<"local" | "github">("local");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [githubUrl, setGithubUrl] = useState("");
  const [importError, setImportError] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const folderInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showModal && source === "local") {
      folderInputRef.current?.setAttribute("webkitdirectory", "");
      folderInputRef.current?.setAttribute("directory", "");
    }
  }, [showModal, source]);

  const localCount = projects.filter((p) => !p.isCloudOnly).length;
  const cloudCount = projects.filter((p) => p.isCloudOnly).length;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isImporting) return;
    setImportError("");
    setIsImporting(true);
    try {
      let projectName = newProjectName.trim();
      let files: Array<{ path: string; content: string }>;
      let repoUrl: string | undefined;
      let fullName: string | undefined;

      if (source === "local") {
        const supportedFiles = selectedFiles.filter((file) =>
          isProjectFilePath(file.webkitRelativePath || file.name)
        );
        if (!supportedFiles.length) throw new Error("Choose a project folder containing source or text files.");
        if (supportedFiles.length > 1000) throw new Error("Local imports are limited to 1,000 supported files.");
        if (supportedFiles.some((file) => file.size > 1024 * 1024)) {
          throw new Error("A selected project file is larger than 1 MB. Remove large generated files and try again.");
        }
        if (supportedFiles.reduce((total, file) => total + file.size, 0) > 50 * 1024 * 1024) {
          throw new Error("Local uploads are limited to 50 MB of supported project files.");
        }
        files = await Promise.all(supportedFiles.map(async (file) => ({
          path: file.webkitRelativePath || file.name,
          content: await file.text(),
        })));
        let folderName = "";
        const firstParts = files.map(({ path }) => path.split("/")[0]);
        if (firstParts.length && firstParts.every((part) => part === firstParts[0]) &&
          files.every(({ path }) => path.includes("/"))) {
          folderName = firstParts[0];
          files = files.map(({ path, content }) => ({ path: path.slice(firstParts[0].length + 1), content }));
        }
        projectName ||= folderName || "Local project";
      } else {
        const imported = await fetchPublicGitHubProject(githubUrl);
        files = imported.files;
        repoUrl = imported.repoUrl;
        fullName = imported.fullName;
        projectName ||= imported.name;
      }

      addProjectFromFiles(projectName, files, source, repoUrl, fullName);
      setNewProjectName("");
      setSelectedFiles([]);
      setGithubUrl("");
      if (folderInputRef.current) folderInputRef.current.value = "";
      setShowModal(false);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Could not import the project.");
    } finally {
      setIsImporting(false);
    }
  };

  const closeModal = () => {
    if (isImporting) return;
    setShowModal(false);
    setImportError("");
    setNewProjectName("");
    setSelectedFiles([]);
    setGithubUrl("");
    if (folderInputRef.current) folderInputRef.current.value = "";
  };

  return (
    <div className="w-72 shrink-0 bg-[#0c071e] border-r border-purple-900/50 flex flex-col h-full select-none">
      {/* Header */}
      <div className="p-4 border-b border-purple-900/40 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
          <span>Projects</span>
          <button title="Brain Hunt registered projects" className="hover:text-white cursor-pointer">
            <Info className="w-3.5 h-3.5 text-purple-400" />
          </button>
        </div>
        <span className="text-[11px] text-purple-300/70 font-medium">
          {localCount} local · {cloudCount} cloud
        </span>
      </div>

      {/* New Project CTA Button in Purple & Lavender */}
      <div className="p-3">
        <button
          onClick={() => {
            setShowModal(true);
            setImportError("");
          }}
          className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-semibold transition-all shadow-[0_0_15px_rgba(168,85,247,0.35)] hover:shadow-[0_0_20px_rgba(192,132,252,0.45)] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-purple-200" />
          <span>New project</span>
        </button>
      </div>

      {/* Projects List */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1.5">
        {projects.map((project) => {
          const isActive = activeProject?.id === project.id;
          return (
            <button
              key={project.id}
              onClick={() => setActiveProject(project)}
              className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                isActive
                  ? "bg-[#1b0d3d] border-purple-500/60 shadow-[0_0_15px_rgba(168,85,247,0.25)]"
                  : "bg-[#12082b] border-purple-900/40 hover:bg-[#180b38] hover:border-purple-700/60"
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="text-xs font-bold text-white truncate">
                  {project.name}
                </span>
                {project.isCloudOnly ? (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase bg-purple-950/80 text-purple-200 border border-purple-600/50 shrink-0">
                    Cloud Only
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 shrink-0">
                    Local
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-purple-300/70">
                <span className="truncate">
                  {project.syncStatus.gitHubBrain.repoUrl
                    ? "Imported from GitHub"
                    : project.isCloudOnly ? "In your cloud brain" : "Linked on this machine"}
                </span>
                <span className="shrink-0">{project.updatedDaysAgo}d ago</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Modal: New Project */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-[#140b2e] border border-purple-700/80 rounded-2xl p-5 shadow-2xl text-purple-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white">Create New Project</h3>
              <button
                onClick={closeModal}
                className="text-purple-300 hover:text-white cursor-pointer"
                disabled={isImporting}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0e0722] p-1 border border-purple-800/60">
                <button
                  type="button"
                  onClick={() => {
                    setSource("local");
                    setImportError("");
                  }}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium ${source === "local" ? "bg-purple-700 text-white" : "text-purple-300 hover:bg-purple-900/40"}`}
                >
                  <UploadCloud className="h-4 w-4" /> Upload local files
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSource("github");
                    setImportError("");
                  }}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium ${source === "github" ? "bg-purple-700 text-white" : "text-purple-300 hover:bg-purple-900/40"}`}
                >
                  <GitBranch className="h-4 w-4" /> Import from GitHub
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-300 uppercase tracking-wider mb-1">
                  Project Name <span className="normal-case tracking-normal text-purple-400/70">(optional, inferred if blank)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Acme Intelligence"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full bg-[#0e0722] border border-purple-700/60 rounded-xl px-3 py-2 text-xs text-white placeholder-purple-400/40 focus:outline-hidden focus:border-purple-400"
                  autoFocus
                />
              </div>

              {source === "local" ? (
                <div className="space-y-2">
                  <input
                    ref={folderInputRef}
                    id="local-project-folder"
                    type="file"
                    multiple
                    className="sr-only"
                    disabled={isImporting}
                    onChange={(event) => {
                      const files = Array.from(event.target.files ?? []);
                      setSelectedFiles(files);
                      setImportError("");
                      if (!newProjectName.trim() && files[0]?.webkitRelativePath) {
                        setNewProjectName(files[0].webkitRelativePath.split("/")[0]);
                      }
                    }}
                  />
                  <label
                    htmlFor="local-project-folder"
                    className="w-full flex items-center gap-3 p-4 bg-[#0e0722] rounded-xl border border-dashed border-purple-700/70 text-left hover:border-purple-400 transition-colors cursor-pointer"
                  >
                    <HardDrive className="w-5 h-5 text-purple-400 shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-xs text-purple-100 font-medium">Choose a local project folder</span>
                      <span className="block text-[11px] text-purple-300/60 mt-1">
                        {selectedFiles.length ? `${selectedFiles.length} files selected` : "Select a folder to upload and index its files"}
                      </span>
                    </span>
                  </label>
                  <p className="text-[10px] text-purple-300/60">
                    Files are read in this browser to build the project tree and dependency links. No folder watcher is created.
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] font-semibold text-purple-300 uppercase tracking-wider mb-1">
                    Public GitHub repository URL
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://github.com/owner/repository"
                    value={githubUrl}
                    onChange={(event) => setGithubUrl(event.target.value)}
                    className="w-full bg-[#0e0722] border border-purple-700/60 rounded-xl px-3 py-2 text-xs text-white placeholder-purple-400/40 focus:outline-hidden focus:border-purple-400"
                  />
                  <p className="text-[10px] text-purple-300/60 mt-2">Public repositories only; private repository authentication is not configured.</p>
                </div>
              )}

              {importError && (
                <p role="alert" className="rounded-lg border border-red-500/40 bg-red-950/30 px-3 py-2 text-xs text-red-200">
                  {importError}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isImporting}
                  className="flex-1 bg-[#1c0f3d] hover:bg-[#281554] text-purple-200 text-xs py-2 rounded-xl font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isImporting || (source === "local" ? selectedFiles.length === 0 : !githubUrl.trim())}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold py-2 rounded-xl transition-all shadow-md cursor-pointer"
                >
                  {isImporting && <LoaderCircle className="h-3.5 w-3.5 animate-spin" />}
                  {isImporting ? "Importing..." : "Create project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
