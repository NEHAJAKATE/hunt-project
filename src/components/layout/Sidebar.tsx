"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Compass, Flame, FolderGit2, GitMerge, LayoutDashboard, Settings, User } from "lucide-react";
import { useApp } from "@/context/AppContext";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
  { href: "/explorer", label: "Explorer", icon: Compass },
  { href: "/insights", label: "Insights", icon: Flame },
  { href: "/source-control", label: "Source", icon: GitMerge },
  { href: "/activity", label: "Activity", icon: Activity },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { projects } = useApp();

  return (
    <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-40 h-16 border-t border-purple-500/20 bg-[#0b0718]/95 px-2 pb-[env(safe-area-inset-bottom)] text-purple-100 shadow-[0_-10px_40px_rgba(5,2,15,0.45)] backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-around gap-1 overflow-x-auto">
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = href === "/projects" ? pathname.startsWith("/projects") : pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              aria-label={label === "Projects" ? `${label}, ${projects.length} projects` : label}
              className={`flex h-12 min-w-[58px] flex-col items-center justify-center gap-1 rounded-xl px-2 transition-colors sm:min-w-[76px] ${active ? "bg-violet-500/15 text-violet-100" : "text-violet-200/55 hover:bg-white/[0.05] hover:text-white"}`}
            >
              <span className="relative">
                <Icon size={18} strokeWidth={active ? 2.4 : 1.8} />
                {label === "Projects" && <span className="absolute -right-2 -top-1 rounded-full bg-cyan-300 px-1 text-[8px] font-bold leading-[12px] text-slate-950">{projects.length}</span>}
              </span>
              <span className="text-[9px] font-semibold leading-none sm:text-[10px]">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
