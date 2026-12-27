import { BlueprintFile, BlueprintModule } from "@/types";

export interface ProjectSourceFile {
  path: string;
  content: string;
}

const sourceExtensions = new Set([
  ".c", ".cc", ".cpp", ".cs", ".css", ".go", ".h", ".hpp", ".html", ".java", ".js",
  ".jsx", ".kt", ".mjs", ".php", ".py", ".rb", ".rs", ".sass", ".scss", ".sh", ".sql",
  ".svelte", ".swift", ".ts", ".tsx", ".vue",
]);
const textExtensions = new Set([
  ...sourceExtensions, ".cfg", ".conf", ".env", ".example", ".ini", ".json", ".md", ".mdx", ".toml",
  ".txt", ".xml", ".yaml", ".yml",
]);
const ignoredDirectories = new Set([
  ".git", ".next", "build", "coverage", "dist", "node_modules", "vendor",
]);
const importPattern =
  /\b(?:import|export)\s+(?:[\s\S]*?\s+from\s*)?["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']\s*\)|\brequire\s*\(\s*["']([^"']+)["']\s*\)/g;
const extensions = [
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".py", ".go", ".rs", ".java", ".kt",
  ".cs", ".php", ".rb", ".vue", ".svelte", ".json", ".css", ".scss",
];

function extensionOf(path: string) {
  const name = path.split("/").pop() ?? path;
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}

export function isProjectFilePath(path: string) {
  const normalized = path.replace(/\\/g, "/").replace(/^\/+/, "");
  const segments = normalized.split("/");
  if (segments.some((segment) => ignoredDirectories.has(segment.toLowerCase()))) return false;
  const basename = segments[segments.length - 1]?.toLowerCase() ?? "";
  if (["makefile", "dockerfile", "readme", ".gitignore", ".npmrc", ".nvmrc"].includes(basename)) {
    return true;
  }
  if (["package-lock.json", "pnpm-lock.yaml", "yarn.lock", "bun.lockb"].includes(basename)) return false;
  return textExtensions.has(extensionOf(normalized));
}

function moduleName(path: string) {
  const parts = path.split("/");
  if (parts.length === 1) return "root";
  if (parts[0] === "src" && parts.length > 2) return `${parts[0]}/${parts[1]}`;
  return parts[0];
}

function resolveImport(importer: string, specifier: string, paths: Map<string, string>, byName: Map<string, string>) {
  let bases: string[] = [];
  if (specifier.startsWith(".")) {
    const segments = importer.split("/").slice(0, -1);
    for (const part of specifier.split("/")) {
      if (!part || part === ".") continue;
      if (part === "..") segments.pop();
      else segments.push(part);
    }
    bases = [segments.join("/")];
  } else if (specifier.startsWith("@/")) {
    // "@/" usually points to src/, but some projects map it to the root folder.
    bases = [`src/${specifier.slice(2)}`, specifier.slice(2)];
  } else if (specifier.startsWith("/")) {
    bases = [specifier.slice(1)];
  }

  for (const base of bases) {
    if (!base) continue;
    const normalized = base.replace(/\\/g, "/").replace(/^\.\//, "");
    const candidates = [normalized, ...extensions.map((extension) => `${normalized}${extension}`)];
    for (const extension of extensions) candidates.push(`${normalized}/index${extension}`);
    for (const candidate of candidates) {
      const match = paths.get(candidate.toLowerCase());
      if (match) return match;
    }
  }

  const name = specifier.split("/").pop()?.toLowerCase();
  if (!name) return undefined;
  const direct = byName.get(name);
  if (direct) return direct;
  const withoutExtension = name.replace(/\.[^.]+$/, "");
  return byName.get(withoutExtension);
}

function importsFrom(content: string, path: string) {
  const found: string[] = [];
  importPattern.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = importPattern.exec(content)) !== null) {
    const specifier = match[1] ?? match[2] ?? match[3];
    if (specifier) found.push(specifier);
  }
  if (extensionOf(path) === ".py") {
    const pythonImport = /^\s*(?:from\s+([\w.]+)\s+import|import\s+([\w.]+))/gm;
    while ((match = pythonImport.exec(content)) !== null) {
      const specifier = match[1] ?? match[2];
      if (specifier) found.push(specifier.replace(/\./g, "/"));
    }
  }
  return found;
}

export function analyzeProjectFiles(sourceFiles: ProjectSourceFile[]): BlueprintModule[] {
  const uniqueFiles = new Map<string, ProjectSourceFile>();
  for (const source of sourceFiles) {
    const path = source.path.replace(/\\/g, "/").replace(/^\/+/, "");
    if (path && !path.split("/").includes("..") && isProjectFilePath(path)) {
      uniqueFiles.set(path, { ...source, path });
    }
  }

  const paths = new Map<string, string>([...uniqueFiles.keys()].map((path): [string, string] => [path.toLowerCase(), path]));
  const byName = new Map<string, string>();
  for (const path of paths.values()) {
    const basename = path.split("/").pop()?.toLowerCase() ?? "";
    if (!byName.has(basename)) byName.set(basename, path);
    const extensionless = basename.replace(/\.[^.]+$/, "");
    if (!byName.has(extensionless)) byName.set(extensionless, path);
  }

  const connections = new Map<string, string[]>();
  const incoming = new Map<string, number>();
  for (const [path, source] of uniqueFiles) {
    const targets = new Set<string>();
    for (const specifier of importsFrom(source.content, path)) {
      const target = resolveImport(path, specifier, paths, byName);
      if (target && target !== path) targets.add(target);
    }
    connections.set(path, [...targets]);
    for (const target of targets) incoming.set(target, (incoming.get(target) ?? 0) + 1);
  }

  const grouped = new Map<string, BlueprintFile[]>();
  for (const [path] of uniqueFiles) {
    const name = path.split("/").pop() ?? path;
    const linked = connections.get(path) ?? [];
    const importance = Math.min(9.9, Number((1 + linked.length * 0.6 + (incoming.get(path) ?? 0) * 0.8).toFixed(1)));
    const file: BlueprintFile = {
      name,
      path,
      importance,
      type: extensionOf(path).replace(".", "") || "text",
      connections: linked,
    };
    const group = moduleName(path);
    const files = grouped.get(group) ?? [];
    files.push(file);
    grouped.set(group, files);
  }

  return [...grouped.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, files]) => ({
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name,
      filesCount: files.length,
      peakImportance: Math.max(...files.map((file) => file.importance)),
      summary: `${files.length} project files; ${files.reduce((total, file) => total + file.connections.length, 0)} internal imports detected.`,
      files: files.sort((left, right) => left.path.localeCompare(right.path)),
    }));
}
