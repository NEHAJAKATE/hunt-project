"use client";

import React, { useState } from "react";
import { Download, Cloud, CheckCircle2, FolderOpen } from "lucide-react";
import { Project } from "@/types";
import { useApp } from "@/context/AppContext";

export function CloudDownloadBanner({ project }: { project: Project }) {
  const { downloadBrainToLocal, linkLocalFolder, theme } = useApp();
  const [downloading, setDownloading] = useState(false);
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [folderPath, setFolderPath] = useState("C:\\Users\\ASUS\\OneDrive\\Desktop\\BrainHunt");

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      downloadBrainToLocal(project.id);
      setDownloading(false);
    }, 1000);
  };

  const handleLinkFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (folderPath.trim()) {
      linkLocalFolder(project.id, folderPath.trim());
      setShowFolderInput(false);
    }
  };

  return (
    <div
      className={`flex-1 p-8 flex flex-col justify-start max-w-4xl animate-in fade-in duration-200 transition-colors ${
        theme === "light" ? "text-purple-950" : "text-purple-100"
      }`}
    >
      {/* Title & Metadata */}
      <div className="mb-6">
        <h1
          className={`text-xl font-bold mb-1 tracking-tight ${
            theme === "light" ? "text-purple-950 font-extrabold" : "text-white"
          }`}
        >
          {project.fullName || project.name}
        </h1>
        <div
          className={`text-xs ${
            theme === "light" ? "text-purple-700/80" : "text-purple-300/70"
          }`}
        >
          In your cloud · not on this device · updated {project.updatedDaysAgo}d ago
        </div>
      </div>

      {/* Cloud Brain Box */}
      <div
        className={`border rounded-2xl p-6 max-w-2xl space-y-4 shadow-xl transition-all ${
          theme === "light"
            ? "bg-white/95 border-purple-200/90 shadow-[0_10px_35px_-5px_rgba(147,51,234,0.08)]"
            : "bg-[#12082b] border-purple-800/60 shadow-xl"
        }`}
      >
        <div
          className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${
            theme === "light" ? "text-purple-700" : "text-purple-300"
          }`}
        >
          <Cloud className={`w-4 h-4 ${theme === "light" ? "text-purple-600" : "text-purple-400"}`} />
          <span>Cloud Hosted Brain</span>
        </div>

        <p
          className={`text-xs leading-relaxed ${
            theme === "light" ? "text-purple-800/85" : "text-purple-200/80"
          }`}
        >
          Download this brain to explore its graph and memory here, and to feed your AI. Link a local workspace folder afterwards to edit and rebuild in real-time.
        </p>

        {project.isCloudOnly ? (
          <div>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-semibold transition-all shadow-[0_4px_16px_rgba(147,51,234,0.3)] cursor-pointer"
            >
              <Download className={`w-4 h-4 ${downloading ? "animate-bounce" : ""}`} />
              <span>{downloading ? "Downloading brain..." : "Download to this machine"}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            <div
              className={`flex items-center gap-2 text-xs font-medium ${
                theme === "light" ? "text-emerald-700 font-semibold" : "text-emerald-400"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Brain successfully replicated to local device cache.</span>
            </div>

            {project.hasLocalFolder ? (
              <div
                className={`p-3.5 rounded-xl border text-xs ${
                  theme === "light"
                    ? "bg-purple-50 border-purple-200"
                    : "bg-[#1a0d3a] border-purple-700/60"
                }`}
              >
                <div
                  className={`text-[11px] mb-1 ${
                    theme === "light" ? "text-purple-700/80" : "text-purple-300/70"
                  }`}
                >
                  Linked local source folder:
                </div>
                <div
                  className={`font-mono font-semibold ${
                    theme === "light" ? "text-purple-950" : "text-purple-200"
                  }`}
                >
                  {project.localPath}
                </div>
              </div>
            ) : showFolderInput ? (
              <form onSubmit={handleLinkFolder} className="space-y-2">
                <label
                  className={`text-[11px] block ${
                    theme === "light" ? "text-purple-800" : "text-purple-300/80"
                  }`}
                >
                  Enter local source code directory:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={folderPath}
                    onChange={(e) => setFolderPath(e.target.value)}
                    className={`flex-1 rounded-xl px-3 py-1.5 text-xs font-mono border focus:outline-hidden ${
                      theme === "light"
                        ? "bg-purple-50/50 border-purple-300 text-purple-950 focus:border-purple-600 focus:bg-white"
                        : "bg-[#090514] border-purple-700 text-white"
                    }`}
                  />
                  <button
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-500 text-white text-xs px-4 py-1.5 rounded-xl font-semibold cursor-pointer shadow-md"
                  >
                    Link Folder
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => setShowFolderInput(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  theme === "light"
                    ? "bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-800"
                    : "bg-[#1c0f3d] hover:bg-[#281554] border-purple-700/60 text-purple-200"
                }`}
              >
                <FolderOpen
                  className={`w-4 h-4 ${theme === "light" ? "text-purple-600" : "text-purple-300"}`}
                />
                <span>Link local folder</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
