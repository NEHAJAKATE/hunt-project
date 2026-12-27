"use client";

import React, { useState } from "react";
import { X, Sparkles, ChevronRight, CheckCircle2, Shield, Cpu, Bot } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function BrainHuntAiDrawer() {
  const { isAiDrawerOpen, setIsAiDrawerOpen, user, connectGeminiKey } = useApp();
  const [activeTab, setActiveTab] = useState<"Your AI" | "Via MCP">("Your AI");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");

  if (!isAiDrawerOpen) return null;

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKeyInput.trim()) {
      connectGeminiKey(apiKeyInput.trim());
      setShowKeyInput(false);
      setApiKeyInput("");
    }
  };

  return (
    <aside className="w-96 shrink-0 bg-[#0e0722] border-l border-purple-900/60 flex flex-col h-screen overflow-y-auto select-none text-purple-100/90 z-30 animate-in slide-in-from-right duration-200 shadow-[-10px_0_30px_rgba(0,0,0,0.5)]">
      {/* Header */}
      <div className="p-4 border-b border-purple-900/50 flex items-center justify-between bg-[#12092c]">
        <div className="flex items-center gap-2">
          <ChevronRight className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-bold tracking-wider text-white uppercase flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-300" />
            Brain Hunt AI
          </span>
        </div>
        <button
          onClick={() => setIsAiDrawerOpen(false)}
          className="p-1 rounded-md text-purple-300 hover:text-white hover:bg-purple-900/40 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Segmented Tabs: Your AI vs Via MCP */}
      <div className="p-4 pb-2">
        <div className="grid grid-cols-2 p-1 bg-[#160b36] border border-purple-800/60 rounded-xl text-xs font-medium">
          <button
            onClick={() => setActiveTab("Your AI")}
            className={`py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === "Your AI"
                ? "bg-gradient-to-r from-purple-700 to-indigo-700 text-white shadow-[0_0_12px_rgba(168,85,247,0.35)]"
                : "text-purple-300/70 hover:text-white"
            }`}
          >
            Your AI
          </button>
          <button
            onClick={() => setActiveTab("Via MCP")}
            className={`py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === "Via MCP"
                ? "bg-gradient-to-r from-purple-700 to-indigo-700 text-white shadow-[0_0_12px_rgba(168,85,247,0.35)]"
                : "text-purple-300/70 hover:text-white"
            }`}
          >
            Via MCP
          </button>
        </div>
      </div>

      {activeTab === "Your AI" ? (
        <div className="p-4 space-y-6">
          {/* Main Info */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-1">
              Connect your AI companion
            </h3>
            <p className="text-xs text-purple-200/70 leading-relaxed mb-3">
              AI provider execution is not enabled in this prototype. Adding a key only updates the local UI state; it does not call Gemini.
            </p>
            <p className="text-[11px] text-purple-300/80 leading-relaxed bg-[#170c3a]/80 border border-purple-700/40 p-3 rounded-xl">
              Provider discovery and CLI scanning are not implemented in this web app.
            </p>
          </div>

          {/* AI Providers Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300/60">
                Connected Providers
              </span>
              <span className="text-[11px] text-purple-300/60">Unavailable</span>
            </div>

            <div className="space-y-2">
              {/* Google Gemini Free Tier Card */}
              <div className="p-3.5 rounded-xl bg-[#170c3a] border border-purple-800/70 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span className="text-xs font-semibold text-white">Google Gemini</span>
                  </div>
                  {user.geminiConnected ? (
                    <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      Key entered
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium text-purple-300 bg-purple-900/50 border border-purple-700/50 px-2 py-0.5 rounded-full">
                      Free Tier
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-purple-200/70 leading-snug">
                  High-speed neural summaries powered by Gemini 2.5 Flash free tier.
                </p>

                {user.geminiConnected ? (
                  <div className="flex items-center justify-between pt-1 text-[11px] text-purple-300/80">
                    <span className="font-mono">Key: {user.geminiKeyMasked}</span>
                    <button
                      onClick={() => setShowKeyInput(true)}
                      className="text-purple-300 hover:text-white underline cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div className="pt-2 flex gap-2">
                    <button
                      onClick={() => setShowKeyInput(!showKeyInput)}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-[11px] font-semibold transition-all shadow-[0_0_12px_rgba(168,85,247,0.3)] cursor-pointer"
                    >
                      Add Gemini Key
                    </button>
                  </div>
                )}

                {showKeyInput && (
                  <form onSubmit={handleSaveKey} className="pt-2 space-y-2 animate-in fade-in">
                    <input
                      type="password"
                      placeholder="Paste AIzaSy... key"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      className="w-full bg-[#12072e] border border-purple-600 rounded-lg px-3 py-1.5 text-xs text-white placeholder-purple-400/40 focus:outline-hidden focus:border-purple-400"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowKeyInput(false)}
                        className="px-2.5 py-1 text-xs text-purple-300/70 hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-md shadow-sm cursor-pointer"
                      >
                        Save Key
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Claude Desktop Card */}
              <div className="p-3.5 rounded-xl bg-[#170c3a] border border-purple-800/70 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-purple-300" />
                    <span className="text-xs font-semibold text-white">Claude Desktop</span>
                  </div>
                  <span className="text-[10px] font-medium text-purple-300/60 bg-purple-950/60 border border-purple-800/40 px-2 py-0.5 rounded-full">
                    Not connected
                  </span>
                </div>
                <p className="text-[11px] text-purple-200/70">
                  MCP bridge is not running in this web app.
                </p>
              </div>

              {/* Cursor & Continue */}
              <div className="p-3.5 rounded-xl bg-[#170c3a] border border-purple-800/70 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-purple-300" />
                    <span className="text-xs font-semibold text-white">Cursor / Continue</span>
                  </div>
                  <span className="text-[10px] font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                    Not connected
                  </span>
                </div>
                <p className="text-[11px] text-purple-200/70">
                  Native code completion assisted by Brain Hunt memory graphs.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Via MCP Tab */
        <div className="p-4 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white mb-1">
              Model Context Protocol (MCP) Bridge
            </h3>
            <p className="text-xs text-purple-200/70 leading-relaxed mb-3">
              An MCP server is not included in this project yet. The example below is illustrative and will not connect to this app.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#170c3a] border border-purple-800/70 space-y-2 font-mono text-[11px]">
            <div className="text-purple-300 font-sans font-semibold text-xs">
              Cursor mcp.json snippet
            </div>
            <pre className="p-2.5 rounded-lg bg-[#110729] border border-purple-900/60 text-purple-200 overflow-x-auto text-[10px] leading-relaxed">
{`{
  "mcpServers": {
    "brainhunt": {
      "command": "npx",
      "args": ["-y", "brainhunt@latest", "mcp"]
    }
  }
}`}
            </pre>
          </div>

          <div className="p-3.5 rounded-xl bg-[#170c3a] border border-purple-800/70 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Example configuration only</span>
            </div>
            <p className="text-[11px] text-purple-200/70 leading-relaxed">
              This project does not currently implement a source-code indexing or MCP transport service.
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}

// Re-export alias
export const SpiderbrainAiDrawer = BrainHuntAiDrawer;
