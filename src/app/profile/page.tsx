"use client";

import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { BrainHuntAiDrawer } from "@/components/ai/BrainHuntAiDrawer";
import { useApp } from "@/context/AppContext";
import { User, Star, Mail } from "lucide-react";

export default function ProfilePage() {
  const { user, projects } = useApp();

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
                <User className="w-6 h-6 text-purple-400" />
                Member Profile
              </h1>
              <p className="text-xs text-purple-200/70">
                Brain Hunt Pioneer membership details and workstation allocation.
              </p>
            </div>

            {/* Profile Hero Card in Purple & Lavender */}
            <div className="p-6 rounded-3xl bg-[#12082b] border border-purple-800/60 flex items-center justify-between shadow-xl">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-800/60 to-indigo-950/80 border border-purple-500/50 flex items-center justify-center text-purple-200 font-bold text-xl shadow-[0_0_20px_rgba(168,85,247,0.3)]">
                  #{user.memberNumber}
                </div>
                <div>
                  <div className="text-base font-bold text-white flex items-center gap-2">
                    {user.displayName}
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-950/80 text-purple-200 border border-purple-700/60">
                      Pioneer #{user.memberNumber}
                    </span>
                  </div>
                  <div className="text-xs text-purple-300/70 flex items-center gap-1.5 mt-0.5">
                    <Mail className="w-3.5 h-3.5 text-purple-400" />
                    <span>{user.email}</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-1 text-amber-400 justify-end mb-1">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <Star className="w-4 h-4 fill-amber-400" />
                  <Star className="w-4 h-4 fill-amber-400" />
                  <Star className="w-4 h-4 fill-amber-400" />
                  <Star className="w-4 h-4 fill-amber-400" />
                </div>
                <div className="text-xs font-semibold text-purple-200">
                  Plan: {user.plan}
                </div>
              </div>
            </div>

            {/* Plan Entitlements */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#150a32] border border-purple-900/60 space-y-1">
                <div className="text-xs text-purple-300/70">Local Memory Storage</div>
                <div className="text-lg font-bold text-white">Unlimited</div>
                <div className="text-[11px] text-emerald-400">On-device AST Database</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#150a32] border border-purple-900/60 space-y-1">
                <div className="text-xs text-purple-300/70">Cloud Brain Syncs</div>
                <div className="text-lg font-bold text-white">5 Active Brains</div>
                <div className="text-[11px] text-purple-300">{projects.length} used</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#150a32] border border-purple-900/60 space-y-1">
                <div className="text-xs text-purple-300/70">MCP Multi-Tool Bridges</div>
                <div className="text-lg font-bold text-white">Active</div>
                <div className="text-[11px] text-emerald-400">Claude / Cursor / Windsurf</div>
              </div>
            </div>
          </div>

          <BrainHuntAiDrawer />
        </div>
      </div>
    </div>
  );
}
