"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Project, GraphNode, GraphEdge, UserProfile, ActivityItem } from "@/types";
import { initialProjects, initialUser, initialActivities, initialGraphNodes, initialGraphEdges } from "@/lib/mockData";
import { analyzeProjectFiles, ProjectSourceFile } from "@/lib/projectAnalyzer";

interface AppContextType {
  projects: Project[];
  activeProject: Project | null;
  setActiveProject: (project: Project) => void;
  user: UserProfile;
  updateUser: (updates: Partial<UserProfile>) => void;
  activities: ActivityItem[];
  addActivity: (activity: Omit<ActivityItem, "id" | "timestamp" | "hmacSignature" | "verified">) => void;
  
  // AI Drawer state
  isAiDrawerOpen: boolean;
  setIsAiDrawerOpen: (open: boolean) => void;
  
  // Command Palette
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;

  // Graph data & filters
  graphNodes: GraphNode[];
  graphEdges: GraphEdge[];
  nodeColorMode: "Cluster" | "Blast-risk" | "Blindspot" | "Community" | "Constitutive";
  setNodeColorMode: (mode: "Cluster" | "Blast-risk" | "Blindspot" | "Community" | "Constitutive") => void;
  graphLayer: "Code" | "Database";
  setGraphLayer: (layer: "Code" | "Database") => void;
  labelDensity: "Important" | "All" | "None";
  setLabelDensity: (density: "Important" | "All" | "None") => void;
  groupByMode: "Folder" | "Feature";
  setGroupByMode: (mode: "Folder" | "Feature") => void;
  viewTab: "Web" | "Map" | "Flow";
  setViewTab: (tab: "Web" | "Map" | "Flow") => void;

  // Hydration state
  isHydrated: boolean;

  // Theme state
  theme: "dark" | "light";
  setTheme: (theme: "dark" | "light") => void;
  toggleTheme: () => void;

  // Actions
  addNewProject: (name: string, isLocal?: boolean) => Project;
  addProjectFromFiles: (name: string, files: ProjectSourceFile[], source: "local" | "github", repoUrl?: string, fullName?: string) => Project;
  downloadBrainToLocal: (projectId: string) => void;
  linkLocalFolder: (projectId: string, path: string) => void;
  connectGeminiKey: (key: string) => void;
  isAuthenticated: boolean;
  login: (email: string, displayName?: string) => void;
  logout: () => void;
}

// Saving can fail when browser storage is full or blocked; the app should keep running.
function saveToStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.error(e);
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Deterministic server-compatible initial states
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>("synapse-corp-ai");
  const [user, setUser] = useState<UserProfile>(initialUser);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const pathname = usePathname();
  const router = useRouter();
  const [activities, setActivities] = useState<ActivityItem[]>(initialActivities);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Theme state: defaults to "light" for initial SSR & hydration consistency
  const [theme, setThemeState] = useState<"dark" | "light">("light");

  // Client-only hydration effect: safely sync from localStorage AFTER initial hydration
  useEffect(() => {
    const hydrate = async () => {
    try {
      const savedProjects = localStorage.getItem("brainhunt_projects") || localStorage.getItem("spiderbrain_projects");
      if (savedProjects) {
        const parsed: Project[] = JSON.parse(savedProjects);
        const migrated = parsed.map((p) => {
          if (p.id === "spiderbrain-core" || p.name.toLowerCase().includes("spiderbrain")) {
            return {
              ...p,
              id: "brainhunt-core",
              name: "BrainHunt Core",
              fullName: "brainhunt/brainhunt-core"
            };
          }
          return p;
        });
        setProjects(migrated);
      }
    } catch (e) {
      console.error(e);
    }

    try {
      const savedUser = localStorage.getItem("brainhunt_user") || localStorage.getItem("spiderbrain_user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error(e);
    }

    try {
      const response = await fetch("/api/auth/session", { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        setIsAuthenticated(data.authenticated === true);
        if (typeof data.user?.email === "string") setUser((previous) => ({ ...previous, email: data.user.email }));
      } else {
        setIsAuthenticated(false);
      }
    } catch {
      setIsAuthenticated(false);
    }

    try {
      const savedTheme = localStorage.getItem("brainhunt_theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        setThemeState(savedTheme);
        if (savedTheme === "dark") {
          document.documentElement.classList.add("dark");
          document.documentElement.classList.remove("light");
        } else {
          document.documentElement.classList.add("light");
          document.documentElement.classList.remove("dark");
        }
      }
    } catch (e) {
      console.error(e);
    }
      setIsHydrated(true);
    };
    void hydrate();
  }, []);

  const setTheme = (t: "dark" | "light") => {
    setThemeState(t);
    if (typeof window !== "undefined") {
      saveToStorage("brainhunt_theme", t);
      if (t === "light") {
        document.documentElement.classList.add("light");
        document.documentElement.classList.remove("dark");
      } else {
        document.documentElement.classList.add("dark");
        document.documentElement.classList.remove("light");
      }
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  useEffect(() => {
    if (isHydrated && typeof window !== "undefined") {
      if (theme === "light") {
        document.documentElement.classList.add("light");
        document.documentElement.classList.remove("dark");
      } else {
        document.documentElement.classList.add("dark");
        document.documentElement.classList.remove("light");
      }
    }
  }, [theme, isHydrated]);

  // Graph Visualizer controls (Image 5)
  const [nodeColorMode, setNodeColorMode] = useState<"Cluster" | "Blast-risk" | "Blindspot" | "Community" | "Constitutive">("Cluster");
  const [graphLayer, setGraphLayer] = useState<"Code" | "Database">("Code");
  const [labelDensity, setLabelDensity] = useState<"Important" | "All" | "None">("Important");
  const [groupByMode, setGroupByMode] = useState<"Folder" | "Feature">("Folder");
  const [viewTab, setViewTab] = useState<"Web" | "Map" | "Flow">("Web");

  // Save to localStorage only AFTER hydration to avoid wiping existing cache
  useEffect(() => {
    if (isHydrated && typeof window !== "undefined") {
      saveToStorage("brainhunt_projects", JSON.stringify(projects));
    }
  }, [projects, isHydrated]);

  useEffect(() => {
    if (isHydrated && typeof window !== "undefined") {
      saveToStorage("brainhunt_user", JSON.stringify(user));
    }
  }, [user, isHydrated]);

  const isPublicPath = pathname === "/" || pathname === "/login" || pathname === "/signup" || pathname === "/forgot-password";

  useEffect(() => {
    if (isHydrated && !isAuthenticated && !isPublicPath) router.replace("/login");
    if (isHydrated && isAuthenticated && (pathname === "/login" || pathname === "/signup")) router.replace("/projects");
  }, [isAuthenticated, isHydrated, isPublicPath, pathname, router]);

  // Global Ctrl+K command palette shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const setActiveProject = (project: Project) => {
    setActiveProjectId(project.id);
  };

  const updateUser = (updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }));
  };

  const addActivity = (activity: Omit<ActivityItem, "id" | "timestamp" | "hmacSignature" | "verified">) => {
    const newAct: ActivityItem = {
      ...activity,
      id: `act-${Date.now()}`,
      timestamp: "Just now",
      verified: false
    };
    setActivities((prev) => [newAct, ...prev]);
  };

  const addNewProject = (name: string, isLocal = false): Project => {
    const normalizedName = name.trim().replace(/\s+/g, " ");
    const id = normalizedName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!id) throw new Error("Project name must include at least one letter or number.");
    if (projects.some((project) => project.id === id)) throw new Error("A project with that name already exists.");
    const newProj: Project = {
      id,
      name: normalizedName,
      fullName: `user/${id}`,
      type: isLocal ? "local" : "cloud",
      isCloudOnly: !isLocal,
      updatedDaysAgo: 0,
      isHosted: false,
      hasLocalFolder: isLocal,
      blueprintOpened: false,
      deepviewOpened: false,
      memoryTreeOpened: false,
      syncStatus: {
        projectSource: {
          status: isLocal ? "LINKED" : "NONE",
          label: isLocal ? "LINKED" : "NONE",
          details: isLocal ? "Local workspace linked" : "No local folder linked"
        },
        localBrain: {
          status: "UP TO DATE",
          label: "UP TO DATE",
          commitRecorded: true,
          builtDaysAgo: 0,
          matchesSource: true
        },
        cloudBrain: {
          status: "DISCONNECTED",
          label: "NOT CONNECTED"
        },
        gitHubBrain: {
          status: "NO REMOTE",
          label: "NO REMOTE"
        }
      },
      stats: {
        clusters: 0,
        nodes: 0,
        determinismDct: 0,
        coveragePercent: 0,
        mcpApiLive: false
      },
      modules: []
    };
    setProjects((prev) => [newProj, ...prev]);
    setActiveProjectId(newProj.id);
    addActivity({
      title: `Project ${normalizedName} created`,
      description: `Initialized project with deterministic indexing.`,
      type: "sync"
    });
    return newProj;
  };

  const addProjectFromFiles = (
    name: string,
    files: ProjectSourceFile[],
    source: "local" | "github",
    repoUrl?: string,
    fullName?: string
  ): Project => {
    const normalizedName = name.trim().replace(/\s+/g, " ");
    const id = normalizedName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!id) throw new Error("Project name must include at least one letter or number.");
    if (projects.some((project) => project.id === id)) throw new Error("A project with that name already exists.");
    const modules = analyzeProjectFiles(files);
    const fileCount = modules.reduce((total, module) => total + module.files.length, 0);
    if (!fileCount) throw new Error("No supported project files were found to index.");

    const isLocal = source === "local";
    const newProject: Project = {
      id,
      name: normalizedName,
      fullName: fullName ?? `user/${id}`,
      type: isLocal ? "local" : "cloud",
      isCloudOnly: !isLocal,
      updatedDaysAgo: 0,
      isHosted: !isLocal,
      hasLocalFolder: isLocal,
      ...(isLocal ? { localPath: "Uploaded project files" } : {}),
      blueprintOpened: false,
      deepviewOpened: false,
      memoryTreeOpened: false,
      syncStatus: {
        projectSource: {
          status: "LINKED",
          label: isLocal ? "UPLOADED" : "GITHUB",
          details: isLocal ? `${fileCount} source files uploaded` : "Imported from GitHub"
        },
        localBrain: {
          status: "UP TO DATE",
          label: "UP TO DATE",
          commitRecorded: false,
          builtDaysAgo: 0,
          matchesSource: true
        },
        cloudBrain: {
          status: isLocal ? "DISCONNECTED" : "IN SYNC",
          label: isLocal ? "LOCAL ONLY" : "IN SYNC"
        },
        gitHubBrain: {
          status: repoUrl ? "CONNECTED" : "NO REMOTE",
          label: repoUrl ? "CONNECTED" : "NO REMOTE",
          ...(repoUrl ? { repoUrl } : {})
        }
      },
      stats: {
        clusters: modules.length,
        nodes: fileCount,
        determinismDct: 1,
        coveragePercent: 100,
        mcpApiLive: false
      },
      modules
    };
    setProjects((previous) => [newProject, ...previous]);
    setActiveProjectId(newProject.id);
    addActivity({
      title: `${normalizedName} imported`,
      description: `Indexed ${fileCount} project files across ${modules.length} modules.`,
      type: "analysis"
    });
    return newProject;
  };

  const downloadBrainToLocal = (projectId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            isCloudOnly: false,
            hasLocalFolder: true,
            localPath: "C:\\BrainHunt\\local-cache\\" + p.name,
            syncStatus: {
              ...p.syncStatus,
              projectSource: {
                status: "LINKED",
                label: "LINKED",
                details: "Downloaded locally"
              }
            }
          };
        }
        return p;
      })
    );
    addActivity({
      title: "Brain downloaded to local machine",
      description: `Local replica created for high speed indexing.`,
      type: "sync"
    });
  };

  const linkLocalFolder = (projectId: string, path: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            hasLocalFolder: true,
            localPath: path,
            syncStatus: {
              ...p.syncStatus,
              projectSource: {
                status: "LINKED",
                label: "LINKED",
                details: path
              }
            }
          };
        }
        return p;
      })
    );
    addActivity({
      title: "Local source folder linked",
      description: `Path recorded as ${path}. This prototype does not access the folder or watch files.`,
      type: "sync"
    });
  };

  const connectGeminiKey = (key: string) => {
    const masked = key.slice(0, 4) + "..." + key.slice(-4);
    updateUser({
      geminiConnected: true,
      geminiKeyMasked: masked,
      activeAiProvider: "Your AI"
    });
    addActivity({
      title: "Gemini key entered",
      description: "Key presence is shown in demo UI only; Gemini requests are not implemented.",
      type: "ai"
    });
  };

  const login = (email: string, displayName?: string) => {
    setIsAuthenticated(true);
    updateUser({ email, ...(displayName ? { displayName } : {}) });
    addActivity({
      title: "Session authenticated",
      description: `Signed in as ${email}`,
      type: "audit"
    });
  };

  const logout = () => {
    setIsAuthenticated(false);
    fetch("/api/auth/session", { method: "DELETE" }).catch((e) => console.error(e));
  };

  return (
    <AppContext.Provider
      value={{
        projects,
        activeProject,
        setActiveProject,
        user,
        updateUser,
        activities,
        addActivity,
        isAiDrawerOpen,
        setIsAiDrawerOpen,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        graphNodes: initialGraphNodes,
        graphEdges: initialGraphEdges,
        nodeColorMode,
        setNodeColorMode,
        graphLayer,
        setGraphLayer,
        labelDensity,
        setLabelDensity,
        groupByMode,
        setGroupByMode,
        viewTab,
        setViewTab,
        addNewProject,
        addProjectFromFiles,
        downloadBrainToLocal,
        linkLocalFolder,
        connectGeminiKey,
        isAuthenticated,
        login,
        logout,
        theme,
        setTheme,
        toggleTheme,
        isHydrated
      }}
    >
      {isPublicPath || (isHydrated && isAuthenticated) ? children : null}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
