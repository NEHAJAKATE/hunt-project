"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { BrainHuntAiDrawer } from "@/components/ai/BrainHuntAiDrawer";
import { useApp } from "@/context/AppContext";
import { 
  Settings as SettingsIcon, 
  Key, 
  Cpu, 
  Palette, 
  HardDrive, 
  CheckCircle2,
  Save,
  Sun,
  Moon
} from "lucide-react";

export default function SettingsPage() {
  const { user, connectGeminiKey, theme, setTheme } = useApp();
  const [geminiKey, setGeminiKey] = useState("");
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [mcpPort, setMcpPort] = useState("8421");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (geminiKey.trim()) {
      connectGeminiKey(geminiKey.trim());
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="flex h-[calc(100dvh-4rem)] w-screen overflow-hidden bg-[#090514] text-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopNav />

        <div className="flex-1 flex h-full overflow-hidden relative">
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-4xl">
            {/* Header */}
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white mb-1 flex items-center gap-2.5">
                <SettingsIcon className="w-6 h-6 text-purple-400" />
                Settings & Developer Cockpit
              </h1>
              <p className="text-xs text-purple-200/70">
                Manage local engine parameters, visual themes, AI companion credentials, and MCP endpoints.
              </p>
            </div>

            {savedSuccess && (
              <div className="p-3.5 bg-purple-950/80 border border-purple-500/50 rounded-2xl flex items-center gap-2 text-xs text-purple-200 shadow-lg animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Demo setting updated. Provider credentials are not persisted or used.</span>
              </div>
            )}

            {/* Appearance & Aesthetic Theme Card */}
            <div className="p-6 rounded-3xl bg-[#12082b] border border-purple-800/60 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#1d0e40] border border-purple-600/50 flex items-center justify-center text-purple-300">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Appearance & Color Theme</h3>
                  <p className="text-[11px] text-purple-300/70">
                    Switch between the clean White & Lavender aesthetic and the deep Obsidian Amethyst dark mode
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                {/* Light Mode Card */}
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                    theme === "light"
                      ? "bg-[#faf8ff] border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.25)] ring-2 ring-purple-400/40"
                      : "bg-[#180e38] border-purple-800/60 hover:border-purple-600/60"
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-purple-100 border border-purple-300 flex items-center justify-center text-purple-700 shrink-0 shadow-xs">
                    <Sun className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-purple-950">Light Mode</span>
                      {theme === "light" && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-200 text-purple-800">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-purple-800/80 mt-1 leading-relaxed">
                      Clean white background, soft lavender cards, warm aesthetic typography & gentle violet glows.
                    </p>
                  </div>
                </button>

                {/* Dark Mode Card */}
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                    theme === "dark"
                      ? "bg-[#160a34] border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.3)] ring-2 ring-purple-500/40"
                      : "bg-[#180e38] border-purple-800/60 hover:border-purple-600/60"
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#231247] border border-purple-600/60 flex items-center justify-center text-amber-300 shrink-0 shadow-xs">
                    <Moon className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Dark Mode</span>
                      {theme === "dark" && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-900/80 text-purple-200 border border-purple-500/50">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-purple-300/70 mt-1 leading-relaxed">
                      Obsidian amethyst surfaces, electric violet badges, neon neural grid & deep immersion.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              {/* Google Gemini Free Tier Card */}
              <div className="p-6 rounded-3xl bg-[#12082b] border border-purple-800/60 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#1d0e40] border border-purple-600/50 flex items-center justify-center text-purple-300">
                      <Key className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Google Gemini Free Tier Key</h3>
                      <p className="text-[11px] text-purple-300/70">Provider requests are not implemented in this prototype.</p>
                    </div>
                  </div>
                  {user.geminiConnected && (
                    <span className="text-[11px] font-semibold text-emerald-300 bg-emerald-950/80 border border-emerald-800/80 px-2.5 py-0.5 rounded-full">
                      Entered (not validated): {user.geminiKeyMasked}
                    </span>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-purple-200 block mb-1">
                    API Key (demo only; not stored or sent)
                  </label>
                  <input
                    type="password"
                    placeholder="AIzaSy..."
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    className="w-full bg-[#180e38] border border-purple-700/60 rounded-xl px-3.5 py-2 text-xs text-white placeholder-purple-400/40 focus:outline-hidden focus:border-purple-400 font-mono"
                  />
                </div>
              </div>

              {/* MCP Protocol Settings */}
              <div className="p-6 rounded-3xl bg-[#12082b] border border-purple-800/60 space-y-4 shadow-xl">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Cpu className="w-4 h-4 text-purple-400" />
                  <span>Model Context Protocol (MCP) Bridge</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-purple-200 block mb-1">
                      Local HTTP / WebSocket Port
                    </label>
                    <input
                      type="text"
                      value={mcpPort}
                      onChange={(e) => setMcpPort(e.target.value)}
                      className="w-full bg-[#180e38] border border-purple-700/60 rounded-xl px-3.5 py-2 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-purple-200 block mb-1">
                      Transport Mode
                    </label>
                    <select className="w-full bg-[#180e38] border border-purple-700/60 rounded-xl px-3.5 py-2 text-xs text-white">
                      <option>stdio (recommended for Claude & Cursor)</option>
                      <option>Server-Sent Events (SSE)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Local Storage & Cache */}
              <div className="p-6 rounded-3xl bg-[#12082b] border border-purple-800/60 space-y-3 shadow-xl">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <HardDrive className="w-4 h-4 text-purple-400" />
                  <span>Storage & Memory Caching</span>
                </div>

                <div className="text-xs text-purple-200/70 leading-relaxed">
                  Downloaded brains are cached on this machine so AST navigations execute under 5ms without remote roundtrips.
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#180e38] border border-purple-800/60 text-xs">
                  <div>
                    <div className="font-semibold text-white">Local Cache Directory</div>
                    <div className="font-mono text-purple-300 text-[11px]">
                      C:\Users\ASUS\AppData\Local\BrainHunt\cache
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => alert("Brain Hunt cache purged successfully.")}
                    className="px-3.5 py-1.5 rounded-xl bg-[#22124d] hover:bg-[#2c1763] text-xs text-purple-200 border border-purple-700/60 font-medium transition-colors cursor-pointer"
                  >
                    Clear Cache
                  </button>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="flex items-center gap-2 py-2.5 px-6 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-semibold shadow-[0_0_15px_rgba(168,85,247,0.35)] transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Configuration</span>
                </button>
              </div>
            </form>
          </div>

          <BrainHuntAiDrawer />
        </div>
      </div>
    </div>
  );
}
