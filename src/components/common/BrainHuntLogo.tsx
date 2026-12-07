import React from "react";

export function BrainHuntLogo({
  size = 24,
  className = "",
  showText = true,
}: {
  size?: number;
  className?: string;
  showText?: boolean;
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className="relative flex items-center justify-center shrink-0"
        style={{ width: size, height: size, minWidth: size, minHeight: size }}
      >
        <svg
          viewBox="0 0 32 32"
          width={size}
          height={size}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: size, height: size, display: "block" }}
          className="drop-shadow-[0_0_12px_rgba(192,132,252,0.65)] shrink-0"
        >
          <defs>
            <linearGradient id="bhPurpleGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="50%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#6b21a8" />
            </linearGradient>
            <radialGradient id="bhCoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f3e8ff" />
              <stop offset="60%" stopColor="#d8b4fe" />
              <stop offset="100%" stopColor="#a855f7" />
            </radialGradient>
          </defs>

          {/* Outer Radar / Crosshair Scan Ring */}
          <circle
            cx="16"
            cy="16"
            r="14"
            stroke="#a855f7"
            strokeWidth="1.2"
            strokeOpacity="0.5"
            strokeDasharray="2.5 2.5"
          />
          {/* Inner Neural Orbital Ring */}
          <circle
            cx="16"
            cy="16"
            r="9.5"
            stroke="#c084fc"
            strokeWidth="1.4"
            strokeOpacity="0.8"
          />

          {/* Crosshair Target Lines (The "Hunt" reticle) */}
          <line x1="16" y1="2" x2="16" y2="7" stroke="#e9d5ff" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="16" y1="25" x2="16" y2="30" stroke="#e9d5ff" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="2" y1="16" x2="7" y2="16" stroke="#e9d5ff" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="25" y1="16" x2="30" y2="16" stroke="#e9d5ff" strokeWidth="1.5" strokeLinecap="round" />

          {/* Diagonal Synaptic Mesh */}
          <line x1="7" y1="7" x2="25" y2="25" stroke="#9333ea" strokeWidth="1.2" strokeOpacity="0.6" />
          <line x1="25" y1="7" x2="7" y2="25" stroke="#9333ea" strokeWidth="1.2" strokeOpacity="0.6" />

          {/* Central Glowing Neural Core */}
          <circle cx="16" cy="16" r="4.2" fill="url(#bhCoreGlow)" />

          {/* Synapse Nodes in Lavender and Violet */}
          <circle cx="16" cy="6.5" r="1.8" fill="#f472b6" />
          <circle cx="25.5" cy="16" r="1.8" fill="#c084fc" />
          <circle cx="16" cy="25.5" r="1.8" fill="#e9d5ff" />
          <circle cx="6.5" cy="16" r="1.8" fill="#d8b4fe" />
        </svg>
      </div>
      {showText && (
        <span className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5 shrink-0">
          <span className="bg-gradient-to-r from-purple-200 via-lavender to-violet-300 bg-clip-text text-transparent">
            Brain Hunt
          </span>
          <span className="text-[9px] uppercase tracking-widest px-1.5 py-0.2 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 font-semibold">
            AI
          </span>
        </span>
      )}
    </div>
  );
}

// Export backward compatible alias
export const SpiderbrainLogo = BrainHuntLogo;
