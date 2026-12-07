"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, 
  HelpCircle, 
  Bell, 
  Sparkles, 
  X, 
  BookOpen, 
  LogOut,
  Sun,
  Moon
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export function TopNav() {
  const { 
    setIsCommandPaletteOpen, 
    isAiDrawerOpen, 
    setIsAiDrawerOpen, 
    activities,
    theme,
    toggleTheme,
    isHydrated,
    logout
  } = useApp();
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  return (
    <header className="h-12 shrink-0 bg-[#0c071e] border-b border-purple-900/50 px-3 sm:px-4 flex items-center justify-between select-none relative z-30">
      {/* Left section: Breadcrumb/Context */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-purple-300/80 font-mono flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
          <span className="hidden sm:inline">sample data</span>
          <span className="sm:hidden">demo</span>
        </span>
      </div>

      {/* Center section: Search bar with Ctrl+K */}
      <button
        onClick={() => setIsCommandPaletteOpen(true)}
        className="flex items-center justify-between w-48 sm:w-80 md:w-96 px-3 py-1.5 rounded-xl bg-[#150a2e] border border-purple-800/60 hover:border-purple-500/60 text-purple-300/70 text-xs transition-all group shadow-sm cursor-pointer"
      >
        <div className="flex items-center gap-2 truncate">
          <Search className="w-3.5 h-3.5 text-purple-400 group-hover:text-purple-200 shrink-0" />
          <span className="text-purple-300/70 group-hover:text-purple-100 truncate">Search or run command</span>
        </div>
        <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] bg-purple-900/60 border border-purple-700/60 text-purple-200 rounded-md font-mono shrink-0">
          Ctrl K
        </kbd>
      </button>

      {/* Right section: AI Trigger, Help, Notifications */}
      <div className="flex items-center gap-2 relative">
        <button
          onClick={() => setIsAiDrawerOpen(!isAiDrawerOpen)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            isAiDrawerOpen
              ? "bg-purple-900/80 border-purple-400 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]"
              : "bg-[#150a2e] border-purple-800/60 hover:border-purple-500/50 text-purple-200 hover:text-white"
          }`}
          title="Toggle Brain Hunt AI"
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-300" />
          <span className="hidden sm:inline">Brain Hunt AI</span>
          <span className="sm:hidden">AI</span>
        </button>

        {/* Theme Toggle (Light / Dark) */}
        <button
          onClick={toggleTheme}
          suppressHydrationWarning
          className="p-1.5 rounded-xl border border-purple-800/60 hover:border-purple-500/60 bg-[#150a2e] text-purple-300 hover:text-white transition-all cursor-pointer shadow-xs flex items-center justify-center"
          title={isHydrated && theme === "dark" ? "Switch to Light Mode (Lavender)" : "Switch to Dark Mode"}
        >
          {isHydrated && theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-300" />
          ) : (
            <Moon className="w-4 h-4 text-purple-600" />
          )}
        </button>

        <button
          onClick={() => setShowHelp(true)}
          className="p-1.5 rounded-lg text-purple-300/70 hover:text-white hover:bg-purple-900/30 transition-colors cursor-pointer"
          title="Documentation & Shortcuts"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            logout();
            router.push("/login");
          }}
          className="p-1.5 rounded-lg text-purple-300/70 hover:text-white hover:bg-purple-900/30 transition-colors cursor-pointer"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 rounded-lg text-purple-300/70 hover:text-white hover:bg-purple-900/30 transition-colors cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-purple-400"></span>
        </div>

        {/* Notifications Flyout */}
        {showNotifications && (
          <div className="absolute top-10 right-0 w-80 bg-[#140b2e] border border-purple-700/80 rounded-2xl p-4 shadow-2xl z-50 text-xs space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-purple-800/60 pb-2">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-purple-400" />
                Notifications
              </span>
              <button
                onClick={() => setShowNotifications(false)}
                className="text-purple-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {activities.slice(0, 3).map((act) => (
                <div key={act.id} className="p-2.5 rounded-xl bg-[#0e0722] border border-purple-900/60 space-y-1">
                  <div className="font-semibold text-purple-100">{act.title}</div>
                  <div className="text-[11px] text-purple-300/70">{act.description}</div>
                  <div className="text-[10px] text-purple-400/60 font-mono">{act.timestamp}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shortcuts & Help Modal */}
        {showHelp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
            <div className="w-full max-w-md bg-[#130a2c] border border-purple-700/80 rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-purple-800/60 pb-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-purple-400" />
                  <h3 className="text-sm font-bold text-white">
                    Keyboard Shortcuts & Docs
                  </h3>
                </div>
                <button
                  onClick={() => setShowHelp(false)}
                  className="text-purple-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0e0722] border border-purple-900/60">
                  <span className="text-purple-200">Open Command Palette</span>
                  <kbd className="px-2 py-0.5 rounded-lg bg-purple-900/60 text-purple-200 font-mono text-[11px] border border-purple-700/50">
                    Ctrl + K
                  </kbd>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0e0722] border border-purple-900/60">
                  <span className="text-purple-200">Deselect Node in Graph</span>
                  <kbd className="px-2 py-0.5 rounded-lg bg-purple-900/60 text-purple-300/80 font-mono text-[11px] border border-purple-700/50">
                    Esc
                  </kbd>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0e0722] border border-purple-900/60">
                  <span className="text-purple-200">Toggle Brain Hunt AI</span>
                  <kbd className="px-2 py-0.5 rounded-lg bg-purple-900/60 text-purple-200 font-mono text-[11px] border border-purple-700/50">
                    Click AI
                  </kbd>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setShowHelp(false)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
                >
                  Got It
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
