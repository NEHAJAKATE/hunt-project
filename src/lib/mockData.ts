import { Project, GraphNode, GraphEdge, ActivityItem, UserProfile } from "@/types";

export const initialProjects: Project[] = [
  {
    id: "synapse-corp-ai",
    name: "Synapse-corp-ai",
    fullName: "NEHAJAKATE/Synapse-corp-ai",
    type: "cloud",
    isCloudOnly: true,
    updatedDaysAgo: 92,
    isHosted: true,
    hasLocalFolder: false,
    blueprintOpened: false,
    deepviewOpened: true,
    deepviewDaysAgo: 92,
    memoryTreeOpened: false,
    syncStatus: {
      projectSource: {
        status: "NONE",
        label: "NONE",
        details: "No local folder linked"
      },
      localBrain: {
        status: "UP TO DATE",
        label: "UP TO DATE",
        commitRecorded: false,
        builtDaysAgo: 92,
        matchesSource: true
      },
      cloudBrain: {
        status: "IN SYNC",
        label: "IN SYNC",
        hostedUrl: "https://cloud.brainhunt.ai/b/synapse-corp-ai"
      },
      gitHubBrain: {
        status: "NO REMOTE",
        label: "NO REMOTE"
      }
    },
    stats: {
      clusters: 3,
      nodes: 48,
      determinismDct: 1.0,
      coveragePercent: 100,
      mcpApiLive: true
    },
    modules: [
      {
        id: "backend",
        name: "backend",
        filesCount: 23,
        peakImportance: 7.5,
        summary: "Core server endpoints, neural graph cache layer, and database sync workers.",
        files: [
          { name: "server.ts", path: "src/server.ts", importance: 7.5, type: "typescript", connections: ["db.ts", "router.ts", "auth.ts"] },
          { name: "router.ts", path: "src/api/router.ts", importance: 6.8, type: "typescript", connections: ["auth.ts", "cache.ts"] },
          { name: "db.ts", path: "src/db/connection.ts", importance: 7.2, type: "typescript", connections: ["schema.prisma", "migration.ts"] },
          { name: "auth.ts", path: "src/auth/jwt.ts", importance: 6.1, type: "typescript", connections: ["session.ts"] },
          { name: "cache.ts", path: "src/cache/redis.ts", importance: 5.4, type: "typescript", connections: ["config.ts"] },
          { name: "worker.ts", path: "src/queue/worker.ts", importance: 4.8, type: "typescript", connections: ["graph.ts"] }
        ]
      },
      {
        id: "frontend",
        name: "frontend",
        filesCount: 18,
        peakImportance: 4.9,
        summary: "Next.js UI cockpit, Canvas visualizer engine, and web state store.",
        files: [
          { name: "page.tsx", path: "src/app/page.tsx", importance: 4.9, type: "react", connections: ["layout.tsx", "visualize.tsx"] },
          { name: "visualize.tsx", path: "src/components/visualize.tsx", importance: 4.8, type: "react", connections: ["canvas.ts", "nodes.ts"] },
          { name: "layout.tsx", path: "src/app/layout.tsx", importance: 4.2, type: "react", connections: ["navbar.tsx", "sidebar.tsx"] },
          { name: "navbar.tsx", path: "src/components/navbar.tsx", importance: 3.5, type: "react", connections: ["auth-btn.tsx"] },
          { name: "store.ts", path: "src/state/store.ts", importance: 4.0, type: "typescript", connections: ["api.ts"] }
        ]
      },
      {
        id: "shell",
        name: "shell",
        filesCount: 9,
        peakImportance: 4.0,
        summary: "Terminal commands, MCP server protocol bridge, and build hooks.",
        files: [
          { name: "cli.ts", path: "bin/brainhunt.ts", importance: 4.0, type: "typescript", connections: ["mcp.ts", "index.ts"] },
          { name: "mcp.ts", path: "src/mcp/server.ts", importance: 3.9, type: "typescript", connections: ["protocol.ts"] },
          { name: "build.sh", path: "scripts/build.sh", importance: 2.1, type: "shell", connections: [] }
        ]
      }
    ]
  },
  {
    id: "brainhunt-core",
    name: "BrainHunt-core",
    fullName: "brainhunt/brainhunt-core",
    type: "local",
    isCloudOnly: false,
    updatedDaysAgo: 1,
    isHosted: false,
    hasLocalFolder: true,
    localPath: "C:\\Users\\ASUS\\OneDrive\\Desktop\\BrainHunt",
    blueprintOpened: true,
    deepviewOpened: true,
    deepviewDaysAgo: 1,
    memoryTreeOpened: true,
    syncStatus: {
      projectSource: {
        status: "LINKED",
        label: "LINKED",
        details: "C:\\Users\\ASUS\\OneDrive\\Desktop\\BrainHunt"
      },
      localBrain: {
        status: "UP TO DATE",
        label: "UP TO DATE",
        commitRecorded: true,
        builtDaysAgo: 1,
        matchesSource: true
      },
      cloudBrain: {
        status: "IN SYNC",
        label: "IN SYNC",
        hostedUrl: "https://cloud.brainhunt.ai/b/brainhunt-core"
      },
      gitHubBrain: {
        status: "CONNECTED",
        label: "CONNECTED",
        repoUrl: "https://github.com/brainhunt/brainhunt-core"
      }
    },
    stats: {
      clusters: 5,
      nodes: 64,
      determinismDct: 0.99,
      coveragePercent: 98,
      mcpApiLive: true
    },
    modules: [
      {
        id: "engine",
        name: "engine",
        filesCount: 32,
        peakImportance: 9.1,
        summary: "AST parser, dependency graph extraction, and git history commit mining.",
        files: [
          { name: "parser.ts", path: "src/engine/parser.ts", importance: 9.1, type: "typescript", connections: ["ast.ts", "resolver.ts"] },
          { name: "graph-builder.ts", path: "src/engine/graph.ts", importance: 8.7, type: "typescript", connections: ["nodes.ts", "edges.ts"] },
          { name: "git-miner.ts", path: "src/engine/git.ts", importance: 7.9, type: "typescript", connections: ["commits.ts"] }
        ]
      },
      {
        id: "mcp-layer",
        name: "mcp-layer",
        filesCount: 14,
        peakImportance: 6.8,
        summary: "Model Context Protocol bridge for Claude Desktop, Cursor, and Continue.",
        files: [
          { name: "mcp-server.ts", path: "src/mcp/index.ts", importance: 6.8, type: "typescript", connections: ["tools.ts", "resources.ts"] }
        ]
      }
    ]
  }
];

export const initialUser: UserProfile = {
  id: "user-31",
  email: "developer@synapse.ai",
  displayName: "Pioneer Member",
  plan: "Local",
  memberNumber: 31,
  geminiConnected: false,
  mcpConnected: true,
  activeAiProvider: "Your AI"
};

export const initialActivities: ActivityItem[] = [
  {
    id: "act-1",
    title: "Sample graph loaded",
    description: "Example visualization data only; no repository files were scanned.",
    timestamp: "10 mins ago",
    type: "sync",
    verified: false
  },
  {
    id: "act-2",
    title: "Determinism check completed",
    description: "DCT score 1.00 - Graph reproduces identically across clean builds.",
    timestamp: "1 hour ago",
    type: "audit",
    verified: false
  },
  {
    id: "act-3",
    title: "MCP bridge connection established",
    description: "Live context pipe open on stdio for external AI coding tools.",
    timestamp: "2 hours ago",
    type: "ai",
    verified: false
  }
];

// Rich interactive graph nodes for Image 5's neural web visualizer
export const initialGraphNodes: GraphNode[] = [
  // Core (Pink)
  { id: "core-index", label: "index.ts", category: "Core", blastRisk: 8.9, blindspot: false, community: 1, isConstitutive: true, folder: "src", feature: "entry", importance: 9.2, x: 450, y: 320, radius: 10, layer: "Code", connectionsCount: 12 },
  { id: "core-server", label: "server.ts", category: "Core", blastRisk: 9.4, blindspot: false, community: 1, isConstitutive: true, folder: "src/server", feature: "network", importance: 9.5, x: 430, y: 280, radius: 11, layer: "Code", connectionsCount: 15 },
  { id: "core-app", label: "app.ts", category: "Core", blastRisk: 8.1, blindspot: false, community: 1, isConstitutive: true, folder: "src", feature: "core", importance: 8.6, x: 480, y: 300, radius: 9, layer: "Code", connectionsCount: 9 },
  { id: "core-engine", label: "engine.ts", category: "Core", blastRisk: 7.8, blindspot: false, community: 1, isConstitutive: true, folder: "src/engine", feature: "compute", importance: 8.3, x: 460, y: 360, radius: 8, layer: "Code", connectionsCount: 8 },
  { id: "core-memory", label: "memory.ts", category: "Core", blastRisk: 7.2, blindspot: true, community: 1, isConstitutive: false, folder: "src/core", feature: "state", importance: 7.9, x: 410, y: 340, radius: 7, layer: "Code", connectionsCount: 7 },
  { id: "core-worker", label: "worker.ts", category: "Core", blastRisk: 6.5, blindspot: false, community: 1, isConstitutive: false, folder: "src/queue", feature: "jobs", importance: 6.8, x: 500, y: 270, radius: 7, layer: "Code", connectionsCount: 6 },
  
  // API (Teal)
  { id: "api-router", label: "router.ts", category: "Api", blastRisk: 6.2, blindspot: false, community: 2, isConstitutive: true, folder: "src/api", feature: "routes", importance: 6.7, x: 380, y: 240, radius: 7, layer: "Code", connectionsCount: 7 },
  { id: "api-auth", label: "auth.ts", category: "Api", blastRisk: 8.3, blindspot: false, community: 2, isConstitutive: true, folder: "src/api", feature: "security", importance: 7.9, x: 360, y: 210, radius: 8, layer: "Code", connectionsCount: 8 },
  { id: "api-projects", label: "projects.ts", category: "Api", blastRisk: 5.1, blindspot: false, community: 2, isConstitutive: false, folder: "src/api", feature: "projects", importance: 5.5, x: 330, y: 250, radius: 6, layer: "Code", connectionsCount: 5 },
  { id: "api-mcp", label: "mcpRouter.ts", category: "Api", blastRisk: 6.8, blindspot: true, community: 2, isConstitutive: false, folder: "src/mcp", feature: "protocol", importance: 6.4, x: 390, y: 170, radius: 7, layer: "Code", connectionsCount: 6 },

  // UI (Purple)
  { id: "ui-workbench", label: "workbench.tsx", category: "UI", blastRisk: 4.8, blindspot: false, community: 3, isConstitutive: false, folder: "src/views", feature: "workspace", importance: 5.2, x: 540, y: 230, radius: 7, layer: "Code", connectionsCount: 6 },
  { id: "ui-graph", label: "graphCanvas.tsx", category: "UI", blastRisk: 5.4, blindspot: false, community: 3, isConstitutive: false, folder: "src/views", feature: "visualizer", importance: 6.1, x: 570, y: 260, radius: 7, layer: "Code", connectionsCount: 8 },
  { id: "ui-blueprint", label: "blueprint.tsx", category: "UI", blastRisk: 4.2, blindspot: false, community: 3, isConstitutive: false, folder: "src/views", feature: "modules", importance: 4.9, x: 530, y: 190, radius: 6, layer: "Code", connectionsCount: 5 },
  { id: "ui-sidebar", label: "sidebar.tsx", category: "UI", blastRisk: 3.5, blindspot: false, community: 3, isConstitutive: false, folder: "src/components", feature: "layout", importance: 4.1, x: 600, y: 220, radius: 5, layer: "Code", connectionsCount: 4 },

  // Data (Yellow)
  { id: "data-db", label: "db.ts", category: "Data", blastRisk: 8.7, blindspot: false, community: 4, isConstitutive: true, folder: "src/db", feature: "database", importance: 8.5, x: 370, y: 390, radius: 8, layer: "Database", connectionsCount: 9 },
  { id: "data-schema", label: "schema.prisma", category: "Data", blastRisk: 9.1, blindspot: false, community: 4, isConstitutive: true, folder: "prisma", feature: "models", importance: 9.0, x: 330, y: 430, radius: 9, layer: "Database", connectionsCount: 11 },
  { id: "data-cache", label: "redisCache.ts", category: "Data", blastRisk: 4.9, blindspot: false, community: 4, isConstitutive: false, folder: "src/cache", feature: "cache", importance: 5.3, x: 310, y: 380, radius: 6, layer: "Database", connectionsCount: 5 },
  { id: "data-migrations", label: "migrations.sql", category: "Data", blastRisk: 7.4, blindspot: true, community: 4, isConstitutive: false, folder: "migrations", feature: "ddl", importance: 7.1, x: 270, y: 450, radius: 7, layer: "Database", connectionsCount: 4 },

  // Utils (Gray)
  { id: "util-crypto", label: "crypto.ts", category: "Utils", blastRisk: 6.9, blindspot: false, community: 5, isConstitutive: false, folder: "src/lib", feature: "security", importance: 6.5, x: 470, y: 430, radius: 6, layer: "Code", connectionsCount: 5 },
  { id: "util-ast", label: "astWalker.ts", category: "Utils", blastRisk: 5.8, blindspot: false, community: 5, isConstitutive: false, folder: "src/lib", feature: "parser", importance: 6.0, x: 520, y: 390, radius: 6, layer: "Code", connectionsCount: 6 },
  { id: "util-formatting", label: "format.ts", category: "Utils", blastRisk: 2.1, blindspot: false, community: 5, isConstitutive: false, folder: "src/lib", feature: "helpers", importance: 3.2, x: 550, y: 440, radius: 4, layer: "Code", connectionsCount: 3 }
];

export const initialGraphEdges: GraphEdge[] = [
  { source: "core-server", target: "core-index" },
  { source: "core-server", target: "api-router" },
  { source: "core-server", target: "data-db" },
  { source: "core-index", target: "core-app" },
  { source: "core-app", target: "core-engine" },
  { source: "core-engine", target: "core-memory" },
  { source: "core-engine", target: "util-ast" },
  { source: "core-memory", target: "data-cache" },
  { source: "api-router", target: "api-auth" },
  { source: "api-router", target: "api-projects" },
  { source: "api-auth", target: "util-crypto" },
  { source: "api-router", target: "api-mcp" },
  { source: "ui-workbench", target: "core-index" },
  { source: "ui-workbench", target: "ui-graph" },
  { source: "ui-graph", target: "core-engine" },
  { source: "ui-workbench", target: "ui-blueprint" },
  { source: "ui-workbench", target: "ui-sidebar" },
  { source: "data-db", target: "data-schema" },
  { source: "data-db", target: "data-migrations" },
  { source: "core-worker", target: "data-cache" },
  { source: "core-worker", target: "core-server" },
  { source: "util-crypto", target: "core-server" },
  { source: "util-ast", target: "core-engine" }
];
