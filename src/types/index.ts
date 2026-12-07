export type ProjectType = 'cloud' | 'local';

export interface ProjectSyncStatus {
  projectSource: {
    status: 'NONE' | 'LINKED';
    label: string;
    details: string;
  };
  localBrain: {
    status: 'UP TO DATE' | 'OUTDATED' | 'BUILDING';
    label: string;
    commitRecorded: boolean;
    builtDaysAgo: number;
    matchesSource: boolean;
  };
  cloudBrain: {
    status: 'IN SYNC' | 'SYNCING' | 'DISCONNECTED';
    label: string;
    hostedUrl?: string;
  };
  gitHubBrain: {
    status: 'NO REMOTE' | 'CONNECTED' | 'DIVERGED';
    label: string;
    repoUrl?: string;
  };
}

export interface BlueprintFile {
  name: string;
  path: string;
  importance: number;
  type: string;
  connections: string[];
  description?: string;
}

export interface BlueprintModule {
  id: string;
  name: string;
  filesCount: number;
  peakImportance: number;
  summary: string;
  files: BlueprintFile[];
}

export interface Project {
  id: string;
  name: string;
  fullName?: string;
  type: ProjectType;
  isCloudOnly: boolean;
  updatedDaysAgo: number;
  isHosted: boolean;
  hasLocalFolder: boolean;
  localPath?: string;
  blueprintOpened: boolean;
  deepviewOpened: boolean;
  deepviewDaysAgo?: number;
  memoryTreeOpened: boolean;
  syncStatus: ProjectSyncStatus;
  modules: BlueprintModule[];
  stats: {
    clusters: number;
    nodes: number;
    determinismDct: number;
    coveragePercent: number;
    mcpApiLive: boolean;
  };
}

export type NodeCategory = 'Core' | 'Api' | 'UI' | 'Data' | 'Utils';

export interface GraphNode {
  id: string;
  label: string;
  category: NodeCategory;
  blastRisk: number; // 0 - 10
  blindspot: boolean;
  community: number;
  isConstitutive: boolean;
  folder: string;
  feature: string;
  importance: number;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  radius: number;
  layer: 'Code' | 'Database';
  connectionsCount?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  type?: 'import' | 'rpc' | 'data';
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  plan: 'Local' | 'Pro' | 'Team';
  memberNumber: number;
  geminiConnected: boolean;
  geminiKeyMasked?: string;
  mcpConnected: boolean;
  activeAiProvider: 'Your AI' | 'Via MCP';
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'sync' | 'audit' | 'analysis' | 'ai';
  hmacSignature?: string;
  verified?: boolean;
}
