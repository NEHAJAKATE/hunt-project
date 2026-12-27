"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, ArrowLeft, Focus, Grip, Orbit, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, RotateCcw, Search, Sparkles, ZoomIn, ZoomOut } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { BlueprintFile, Project } from "@/types";

type DeepNode = {
  id: string;
  file: BlueprintFile;
  moduleName: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
};

type DeepEdge = { source: string; target: string };

const WIDTH = 1200;
const HEIGHT = 760;
const COLORS = ["#a78bfa", "#22d3ee", "#fb7185", "#fbbf24", "#34d399", "#e879f9"];

function fileId(file: BlueprintFile) {
  return file.path || file.name;
}

function createProjectNodes(projectFiles: Array<{ file: BlueprintFile; moduleName: string }>): DeepNode[] {
  const moduleOrder = [...new Set(projectFiles.map(({ moduleName }) => moduleName))];
  return projectFiles.map(({ file, moduleName }, index, all) => {
    const angle = index * 2.399963229728653;
    const ring = 320 * Math.sqrt((index + 0.5) / Math.max(all.length, 1));
    return {
      id: fileId(file), file, moduleName,
      x: WIDTH / 2 + Math.cos(angle) * ring + ((index * 37) % 25) - 12,
      y: HEIGHT / 2 + Math.sin(angle) * ring + ((index * 53) % 25) - 12,
      vx: 0, vy: 0,
      color: COLORS[moduleOrder.indexOf(moduleName) % COLORS.length],
    };
  });
}

function pointOnSvg(event: React.PointerEvent<SVGSVGElement>) {
  const svg = event.currentTarget;
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const matrix = svg.getScreenCTM();
  if (!matrix) return { x: WIDTH / 2, y: HEIGHT / 2 };
  const local = point.matrixTransform(matrix.inverse());
  return { x: local.x, y: local.y };
}

export function VisualizeCanvas({ onBack, project }: { onBack?: () => void; project?: Project }) {
  const { activeProject, setIsAiDrawerOpen, theme } = useApp();
  const selectedProject = project ?? activeProject;
  const projectFiles = useMemo(() => selectedProject?.modules.flatMap((module) =>
    module.files.map((file) => ({ file, moduleName: module.name }))
  ) ?? [], [selectedProject]);
  const svgRef = useRef<SVGSVGElement>(null);
  const nodesRef = useRef<DeepNode[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const draggedIdRef = useRef<string | null>(null);
  const pinnedIdsRef = useRef(new Set<string>());
  const panRef = useRef<{ active: boolean; x: number; y: number; startX: number; startY: number }>({ active: false, x: 0, y: 0, startX: 0, startY: 0 });
  const animationRef = useRef<number | null>(null);
  const [nodes, setNodes] = useState<DeepNode[]>(() => createProjectNodes(projectFiles));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [query, setQuery] = useState("");
  const [motionOn, setMotionOn] = useState(true);
  const [showInspector, setShowInspector] = useState(false);
  const [showModules, setShowModules] = useState(false);
  const cameraRef = useRef({ zoom: 1, panX: 0, panY: 0 });

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  const edges = useMemo<DeepEdge[]>(() => {
    const idByName = new Map<string, string>();
    for (const { file } of projectFiles) idByName.set(file.name.toLowerCase(), fileId(file));
    // Paths are added last so an exact path always wins over a file with the same name.
    for (const { file } of projectFiles) idByName.set(file.path.toLowerCase(), fileId(file));
    const result: DeepEdge[] = [];
    const seen = new Set<string>();
    for (const { file } of projectFiles) {
      for (const connection of file.connections) {
        const target = idByName.get(connection.toLowerCase()) ?? idByName.get(connection.split("/").at(-1)?.toLowerCase() ?? "");
        if (!target || target === fileId(file)) continue;
        const key = `${fileId(file)}>${target}`;
        if (!seen.has(key)) {
          seen.add(key);
          result.push({ source: fileId(file), target });
        }
      }
    }
    return result;
  }, [projectFiles]);

  useEffect(() => {
    cameraRef.current = { zoom, panX: pan.x, panY: pan.y };
  }, [zoom, pan]);

  useEffect(() => {
    let lastPaint = 0;
    const tick = (time: number) => {
      const current = nodesRef.current;
      if (motionOn && current.length > 1) {
        const byId = new Map(current.map((node) => [node.id, node]));
        for (const node of current) {
          if (node.id === draggedIdRef.current || pinnedIdsRef.current.has(node.id)) continue;
          let fx = (WIDTH / 2 - node.x) * 0.0009;
          let fy = (HEIGHT / 2 - node.y) * 0.0009;
          if (current.length <= 160) {
            for (const other of current) {
              if (node === other) continue;
              const dx = node.x - other.x;
              const dy = node.y - other.y;
              const distanceSq = Math.max(dx * dx + dy * dy, 1600);
              const force = 420 / distanceSq;
              fx += dx * force;
              fy += dy * force;
            }
          }
          if (pointerRef.current.active) {
            const dx = node.x - pointerRef.current.x;
            const dy = node.y - pointerRef.current.y;
            const distance = Math.max(Math.hypot(dx, dy), 1);
            if (distance < 190) {
              const push = (1 - distance / 190) * 0.19;
              fx += (dx / distance) * push;
              fy += (dy / distance) * push;
            }
          }
          node.vx = (node.vx + fx) * 0.91;
          node.vy = (node.vy + fy) * 0.91;
          node.x = Math.max(48, Math.min(WIDTH - 48, node.x + node.vx));
          node.y = Math.max(48, Math.min(HEIGHT - 48, node.y + node.vy));
        }
        for (const edge of edges) {
          const source = byId.get(edge.source);
          const target = byId.get(edge.target);
          if (!source || !target || source.id === draggedIdRef.current || target.id === draggedIdRef.current || pinnedIdsRef.current.has(source.id) || pinnedIdsRef.current.has(target.id)) continue;
          const dx = target.x - source.x;
          const dy = target.y - source.y;
          const distance = Math.max(Math.hypot(dx, dy), 1);
          const pull = (distance - 170) * 0.00035;
          source.vx += dx * pull;
          source.vy += dy * pull;
          target.vx -= dx * pull;
          target.vy -= dy * pull;
        }
      }
      if (time - lastPaint > 32) {
        setNodes([...current]);
        lastPaint = time;
      }
      animationRef.current = requestAnimationFrame(tick);
    };
    animationRef.current = requestAnimationFrame(tick);
    return () => {
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
    };
  }, [edges, motionOn]);

  const selectedNode = nodes.find((node) => node.id === selectedId) ?? null;
  const connectedIds = useMemo(() => {
    if (!selectedId && !hoveredId) return new Set<string>();
    const focusId = selectedId ?? hoveredId;
    const ids = new Set([focusId!]);
    for (const edge of edges) {
      if (edge.source === focusId) ids.add(edge.target);
      if (edge.target === focusId) ids.add(edge.source);
    }
    return ids;
  }, [edges, hoveredId, selectedId]);
  const visibleNodes = nodes.filter(({ file, moduleName }) => {
    const term = query.trim().toLowerCase();
    return !term || file.name.toLowerCase().includes(term) || file.path.toLowerCase().includes(term) || moduleName.toLowerCase().includes(term);
  });
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const visibleIds = new Set(visibleNodes.map((node) => node.id));
  const visibleEdges = edges.filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target));
  const selectedIncoming = selectedId ? edges.filter((edge) => edge.target === selectedId).length : 0;
  const selectedOutgoing = selectedId ? edges.filter((edge) => edge.source === selectedId).length : 0;

  const handlePointerMove = useCallback((event: React.PointerEvent<SVGSVGElement>) => {
    const rawPoint = pointOnSvg(event);
    const camera = cameraRef.current;
    const point = {
      x: (rawPoint.x - WIDTH / 2 - camera.panX) / camera.zoom + WIDTH / 2,
      y: (rawPoint.y - HEIGHT / 2 - camera.panY) / camera.zoom + HEIGHT / 2,
    };
    pointerRef.current = { ...point, active: true };
    if (draggedIdRef.current) {
      const node = nodesRef.current.find((item) => item.id === draggedIdRef.current);
      if (node) {
        node.x = point.x;
        node.y = point.y;
        node.vx = 0;
        node.vy = 0;
      }
    } else if (panRef.current.active) {
      const rect = event.currentTarget.getBoundingClientRect();
      const deltaX = (event.clientX - panRef.current.startX) * WIDTH / rect.width;
      const deltaY = (event.clientY - panRef.current.startY) * HEIGHT / rect.height;
      setPan({ x: panRef.current.x + deltaX, y: panRef.current.y + deltaY });
    }
  }, []);

  const handlePointerUp = useCallback(() => {
    if (draggedIdRef.current) pinnedIdsRef.current.add(draggedIdRef.current);
    draggedIdRef.current = null;
    panRef.current.active = false;
  }, []);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedId(null);
    pinnedIdsRef.current.clear();
    nodesRef.current = nodesRef.current.map((node) => ({ ...node, vx: 0, vy: 0 }));
  };

  const isLight = theme === "light";
  const ink = isLight ? "#25123d" : "#f3e8ff";
  const muted = isLight ? "#78648d" : "#b9a6d4";
  const panel = isLight ? "bg-white/90 border-violet-200" : "bg-[#10091f]/90 border-violet-400/15";

  return (
    <section className={`relative flex min-w-0 flex-1 overflow-hidden ${isLight ? "bg-[#f7f2ff]" : "bg-[#080611]"}`} aria-label="Deep View project graph">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(124,58,237,0.18),transparent_54%),radial-gradient(ellipse_at_12%_90%,rgba(34,211,238,0.08),transparent_38%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(196,181,253,0.4)_0.7px,transparent_0.7px)] [background-size:24px_24px]" />

      <aside className={`${showModules ? "absolute inset-y-0 left-0 z-30 flex w-56 sm:w-64 lg:relative lg:inset-auto lg:z-10 lg:w-72" : "hidden lg:relative lg:z-10 lg:flex lg:w-72"} shrink-0 flex-col border-r p-3 backdrop-blur-xl sm:p-4 ${panel}`}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-300">Deep View</p>
            <h1 className="mt-1 text-lg font-black" style={{ color: ink }}>{selectedProject?.name ?? "No project"}</h1>
          </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setShowModules(false)} aria-label="Close module list" className="rounded-xl border border-white/10 p-2 text-violet-200/70 hover:bg-white/10 lg:hidden">
                <PanelLeftClose size={15} />
              </button>
              <button onClick={() => setIsAiDrawerOpen(true)} aria-label="Ask AI about this project" className="rounded-xl border border-violet-400/30 bg-violet-500/10 p-2 text-violet-300 hover:bg-violet-500/20">
                <Sparkles size={16} />
              </button>
            </div>
        </div>

        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-[10px] leading-relaxed text-amber-100/80">
          <span className="h-2 w-2 shrink-0 rounded-full bg-amber-300 shadow-[0_0_10px_#fcd34d]" />
          Imported project index · links are inferred from source imports
        </div>

        <label className={`mb-3 flex items-center gap-2 rounded-xl border px-3 py-2 ${isLight ? "border-violet-200 bg-violet-50" : "border-violet-300/15 bg-white/[0.03]"}`}>
          <Search size={14} className="text-violet-300" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a file or module…" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-violet-300/50" style={{ color: ink }} />
          <kbd className="text-[9px] text-violet-300/60">{visibleNodes.length}</kbd>
        </label>

        <div className="mb-3 grid grid-cols-3 gap-2">
          <div className={`rounded-xl border p-2 ${isLight ? "border-violet-200 bg-white" : "border-white/10 bg-white/[0.03]"}`}><div className="text-[9px] uppercase tracking-wider" style={{ color: muted }}>Files</div><div className="mt-1 text-sm font-black" style={{ color: ink }}>{nodes.length}</div></div>
          <div className={`rounded-xl border p-2 ${isLight ? "border-violet-200 bg-white" : "border-white/10 bg-white/[0.03]"}`}><div className="text-[9px] uppercase tracking-wider" style={{ color: muted }}>Links</div><div className="mt-1 text-sm font-black" style={{ color: ink }}>{edges.length}</div></div>
          <div className={`rounded-xl border p-2 ${isLight ? "border-violet-200 bg-white" : "border-white/10 bg-white/[0.03]"}`}><div className="text-[9px] uppercase tracking-wider" style={{ color: muted }}>Modules</div><div className="mt-1 text-sm font-black" style={{ color: ink }}>{selectedProject?.modules.length ?? 0}</div></div>
        </div>

        <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: muted }}>
          <span>Modules & files</span><span>Drag to arrange</span>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {selectedProject?.modules.map((module, moduleIndex) => (
            <div key={module.id} className="rounded-2xl border border-white/10 bg-white/[0.025] p-2">
              <div className="mb-1.5 flex items-center gap-2 px-1 text-[11px] font-bold" style={{ color: COLORS[moduleIndex % COLORS.length] }}>
                <span className="h-2 w-2 rounded-sm" style={{ background: COLORS[moduleIndex % COLORS.length], boxShadow: `0 0 10px ${COLORS[moduleIndex % COLORS.length]}` }} />
                {module.name}<span className="ml-auto text-[9px] opacity-60">{module.files.length}</span>
              </div>
              {module.files.map((file) => (
                <button key={fileId(file)} onClick={() => { setSelectedId(fileId(file)); setShowInspector(true); }} className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[10px] transition ${selectedId === fileId(file) ? "bg-violet-500/20 text-white" : "text-violet-100/65 hover:bg-white/[0.06] hover:text-white"}`}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: COLORS[moduleIndex % COLORS.length] }} />
                  <span className="truncate">{file.name}</span><span className="ml-auto shrink-0 font-mono opacity-45">{file.importance.toFixed(1)}</span>
                </button>
              ))}
            </div>
          ))}
          {!nodes.length && <p className="p-3 text-xs" style={{ color: muted }}>This project has no file entries in its blueprint yet.</p>}
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-[10px]" style={{ color: muted }}>
          <Activity size={13} className="text-cyan-300" />
          <span>{motionOn ? "Cursor field is active" : "Motion paused"}</span>
          <button onClick={() => setMotionOn((value) => !value)} className="ml-auto rounded-lg border border-white/10 px-2 py-1 hover:bg-white/5">{motionOn ? "Pause" : "Play"}</button>
        </div>
      </aside>

      <div className="relative z-[1] flex min-w-0 flex-1 flex-col">
        <header className={`flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4 backdrop-blur-xl ${isLight ? "border-violet-200 bg-white/60" : "border-white/10 bg-[#0b0815]/70"}`}>
          <div className="flex min-w-0 items-center gap-2">
            {onBack && <button onClick={onBack} aria-label="Back to project" className="rounded-lg p-2 text-violet-200/70 hover:bg-white/10 hover:text-white"><ArrowLeft size={15} /></button>}
            <button onClick={() => setShowModules((value) => !value)} aria-label={showModules ? "Hide modules" : "Show modules"} className="rounded-lg p-2 text-violet-200/70 hover:bg-white/10 hover:text-white">
              {showModules ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
            </button>
            <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-black" style={{ color: ink }}><Orbit size={16} className="text-cyan-300" />Project constellation</div>
            <p className="truncate text-[10px]" style={{ color: muted }}>Hover to stir · drag to pin · double-click to release</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-black/10 p-1">
            <button onClick={() => setZoom((value) => Math.max(0.55, value - 0.15))} aria-label="Zoom out" className="rounded-lg p-2 text-violet-200/70 hover:bg-white/10 hover:text-white"><ZoomOut size={15} /></button>
            <span className="w-11 text-center font-mono text-[10px] text-violet-100/70">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom((value) => Math.min(1.8, value + 0.15))} aria-label="Zoom in" className="rounded-lg p-2 text-violet-200/70 hover:bg-white/10 hover:text-white"><ZoomIn size={15} /></button>
            <button onClick={resetView} aria-label="Reset graph layout" className="rounded-lg p-2 text-violet-200/70 hover:bg-white/10 hover:text-white"><RotateCcw size={15} /></button>
            <button onClick={() => setShowInspector((value) => !value)} aria-label={showInspector ? "Hide inspector" : "Show inspector"} className="rounded-lg p-2 text-violet-200/70 hover:bg-white/10 hover:text-white">{showInspector ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}</button>
          </div>
        </header>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="xMidYMid meet"
            className="h-full w-full touch-none"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => { pointerRef.current.active = false; handlePointerUp(); setHoveredId(null); }}
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) {
                panRef.current = { active: true, x: pan.x, y: pan.y, startX: event.clientX, startY: event.clientY };
                event.currentTarget.setPointerCapture(event.pointerId);
                setSelectedId(null);
              }
            }}
            onWheel={(event) => {
              event.preventDefault();
              setZoom((value) => Math.max(0.55, Math.min(1.8, value + (event.deltaY < 0 ? 0.06 : -0.06))));
            }}
          >
            <defs>
              <radialGradient id="deep-node-fill"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".22" stopColor="var(--node-color)" /><stop offset="1" stopColor="var(--node-color)" stopOpacity=".18" /></radialGradient>
              <linearGradient id="deep-edge-gradient"><stop stopColor="#22d3ee" stopOpacity=".15" /><stop offset=".5" stopColor="#c084fc" stopOpacity=".9" /><stop offset="1" stopColor="#fb7185" stopOpacity=".2" /></linearGradient>
              <filter id="deep-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <g transform={`translate(${pan.x} ${pan.y}) translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${zoom}) translate(${-WIDTH / 2} ${-HEIGHT / 2})`}>
              {visibleEdges.map((edge, index) => {
                const source = nodeById.get(edge.source);
                const target = nodeById.get(edge.target);
                if (!source || !target) return null;
                const dx = target.x - source.x;
                const dy = target.y - source.y;
                const bend = Math.min(70, Math.hypot(dx, dy) * 0.18);
                const midX = (source.x + target.x) / 2 - (dy / (Math.hypot(dx, dy) || 1)) * bend;
                const midY = (source.y + target.y) / 2 + (dx / (Math.hypot(dx, dy) || 1)) * bend;
                const isHot = connectedIds.has(source.id) && connectedIds.has(target.id);
                return (
                  <g key={`${edge.source}-${edge.target}`} opacity={connectedIds.size && !isHot ? 0.1 : 0.85} pointerEvents="none">
                    <path d={`M ${source.x} ${source.y} Q ${midX} ${midY} ${target.x} ${target.y}`} fill="none" stroke="url(#deep-edge-gradient)" strokeWidth={isHot ? 3 : 1.4} strokeDasharray={isHot ? "none" : "5 8"} strokeLinecap="round" />
                    <path d={`M ${source.x} ${source.y} Q ${midX} ${midY} ${target.x} ${target.y}`} fill="none" stroke="#e9d5ff" strokeWidth="1" strokeDasharray="2 18" strokeLinecap="round" className="deep-edge-flow" />
                    <circle r={isHot ? 4 : 2.5} fill="#67e8f9" filter="url(#deep-glow)"><animateMotion dur={`${3 + index % 4}s`} repeatCount="indefinite" path={`M ${source.x} ${source.y} Q ${midX} ${midY} ${target.x} ${target.y}`} /></circle>
                  </g>
                );
              })}

              {visibleNodes.map((node, index) => {
                const isFocused = connectedIds.has(node.id);
                const isDimmed = connectedIds.size > 0 && !isFocused;
                const isSelected = selectedId === node.id;
                const nodeScale = nodes.length > 120 ? 0.45 : nodes.length > 48 ? 0.65 : 1;
                const size = (16 + Math.max(0, Math.min(node.file.importance, 10)) * 1.7) * nodeScale;
                const shape = node.moduleName.toLowerCase().includes("data") || node.file.type.toLowerCase().includes("sql") ? "diamond" : node.moduleName.toLowerCase().includes("api") ? "hex" : node.moduleName.toLowerCase().includes("ui") || node.file.type.toLowerCase().includes("react") ? "square" : "circle";
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x} ${node.y})`}
                    className="cursor-grab active:cursor-grabbing"
                    opacity={isDimmed ? 0.18 : 1}
                    onPointerEnter={() => { setHoveredId(node.id); pointerRef.current.active = true; }}
                    onPointerDown={(event) => {
                      event.stopPropagation();
                      draggedIdRef.current = node.id;
                      setSelectedId(node.id);
                      event.currentTarget.ownerSVGElement?.setPointerCapture(event.pointerId);
                    }}
                    onDoubleClick={(event) => { event.stopPropagation(); pinnedIdsRef.current.delete(node.id); node.vx = 0; node.vy = 0; }}
                    onClick={(event) => { event.stopPropagation(); setSelectedId(node.id); setShowInspector(true); }}
                  >
                    <circle r={size + (isFocused ? 13 : 8)} fill={node.color} opacity={isFocused ? 0.12 : 0.045} className={isFocused ? "deep-node-breathe" : ""} />
                        {shape === "diamond" ? <path d={`M 0 ${-size} L ${size} 0 L 0 ${size} L ${-size} 0 Z`} fill={node.color} fillOpacity=".84" stroke={isSelected ? "#fff" : `${node.color}cc`} strokeWidth={isSelected ? 3 : 1.5} filter={isFocused ? "url(#deep-glow)" : undefined} /> : shape === "hex" ? <path d={`M ${-size * .85} ${-size * .5} L 0 ${-size} L ${size * .85} ${-size * .5} L ${size * .85} ${size * .5} L 0 ${size} L ${-size * .85} ${size * .5} Z`} fill={node.color} fillOpacity=".78" stroke={isSelected ? "#fff" : `${node.color}cc`} strokeWidth={isSelected ? 3 : 1.5} filter={isFocused ? "url(#deep-glow)" : undefined} /> : shape === "square" ? <rect x={-size * .75} y={-size * .75} width={size * 1.5} height={size * 1.5} rx="7" fill={node.color} fillOpacity=".8" stroke={isSelected ? "#fff" : `${node.color}cc`} strokeWidth={isSelected ? 3 : 1.5} filter={isFocused ? "url(#deep-glow)" : undefined} /> : <circle r={size} fill={node.color} fillOpacity=".88" stroke={isSelected ? "#fff" : `${node.color}cc`} strokeWidth={isSelected ? 3 : 1.5} filter={isFocused ? "url(#deep-glow)" : undefined} />}
                    <circle r="3" fill="#fff" opacity=".9" />
                    <text x={size + 10} y="4" fill={isLight ? "#2e1748" : "#f3e8ff"} fontSize="12" fontWeight={isFocused || isSelected ? "700" : "500"} opacity={isFocused || isSelected || index % 3 === 0 ? 0.95 : 0.53} className="pointer-events-none select-none">{node.file.name}</text>
                    <text x={size + 10} y="18" fill={isLight ? "#76628d" : "#ad9bc4"} fontSize="8" opacity={isFocused || isSelected ? 0.9 : 0.5} className="pointer-events-none select-none">{node.moduleName}</text>
                  </g>
                );
              })}
            </g>
          </svg>

          <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-[10px] text-violet-100/70 backdrop-blur-md">
            <Grip size={13} className="text-cyan-300" /> Grab a node to pin it · move your cursor to stir the constellation
          </div>
          {nodes.length > 0 && edges.length === 0 && <div className="absolute bottom-16 left-4 max-w-xs rounded-xl border border-amber-300/20 bg-amber-950/40 px-3 py-2 text-[10px] text-amber-100/75">No file-to-file links are recorded in this project blueprint yet. The nodes still reflect its listed module files.</div>}
        </div>
      </div>

      {showInspector && (
        <aside className={`absolute inset-y-0 right-0 z-30 w-72 max-w-[85vw] border-l p-4 backdrop-blur-xl xl:relative xl:z-10 xl:max-w-none ${panel}`}>
          <div className="mb-4 flex items-center justify-between"><div className="text-[10px] font-bold uppercase tracking-[0.2em] text-fuchsia-300">File signal</div><button onClick={() => setShowInspector(false)} className="rounded-lg p-1 text-violet-200/60 hover:bg-white/10"><PanelRightClose size={15} /></button></div>
          {selectedNode ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-500/10 to-cyan-400/5 p-4">
                <div className="mb-2 inline-flex rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-2 py-1 font-mono text-[9px] text-cyan-100">{selectedNode.moduleName}</div>
                <h2 className="break-all text-lg font-black" style={{ color: ink }}>{selectedNode.file.name}</h2>
                <p className="mt-1 break-all font-mono text-[9px]" style={{ color: muted }}>{selectedNode.file.path}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3"><div className="text-[9px] uppercase" style={{ color: muted }}>Importance</div><div className="mt-1 text-lg font-black text-fuchsia-200">{selectedNode.file.importance.toFixed(1)}<span className="text-xs text-white/40"> / 10</span></div></div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3"><div className="text-[9px] uppercase" style={{ color: muted }}>File type</div><div className="mt-1 truncate text-xs font-bold text-cyan-100">{selectedNode.file.type}</div></div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="mb-2 text-[9px] font-bold uppercase tracking-wider" style={{ color: muted }}>Recorded links</div>
                <div className="flex justify-between text-xs"><span style={{ color: muted }}>Outgoing</span><strong className="text-cyan-100">{selectedOutgoing}</strong></div>
                <div className="mt-2 flex justify-between text-xs"><span style={{ color: muted }}>Incoming</span><strong className="text-fuchsia-100">{selectedIncoming}</strong></div>
                {selectedNode.file.connections.length > 0 && <div className="mt-3 space-y-1 border-t border-white/10 pt-2">{selectedNode.file.connections.slice(0, 8).map((connection) => <div key={connection} className="truncate font-mono text-[9px] text-violet-100/70">↳ {connection}</div>)}</div>}
              </div>
              <p className="text-[9px] leading-relaxed" style={{ color: muted }}>These details come from the selected project’s stored blueprint. This app does not currently scan source files or compute new dependency facts.</p>
              <button onClick={() => setIsAiDrawerOpen(true)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-violet-300/20 bg-violet-500/10 py-2.5 text-xs font-bold text-violet-100 hover:bg-violet-500/20"><Sparkles size={14} />Ask about this file</button>
            </div>
          ) : (
            <div className="flex h-[70%] flex-col items-center justify-center text-center"><div className="mb-3 rounded-2xl border border-cyan-300/20 bg-cyan-300/5 p-4 text-cyan-200"><Focus size={25} /></div><p className="text-sm font-bold" style={{ color: ink }}>Pick a constellation node</p><p className="mt-1 text-[10px] leading-relaxed" style={{ color: muted }}>Hover to spotlight its neighbors. Click to inspect recorded project details. Drag it anywhere to make the map yours.</p></div>
          )}
        </aside>
      )}
      {!showInspector && <button onClick={() => setShowInspector(true)} className="absolute right-4 top-20 z-20 rounded-xl border border-white/10 bg-black/40 p-2 text-violet-100 backdrop-blur" aria-label="Show file inspector"><PanelRightOpen size={16} /></button>}
    </section>
  );
}
