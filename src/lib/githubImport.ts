import { ProjectSourceFile, isProjectFilePath } from "@/lib/projectAnalyzer";

interface GitHubRepository {
  default_branch: string;
  full_name: string;
}

interface GitHubTree {
  truncated: boolean;
  tree: Array<{ path: string; type: string; size?: number }>;
}

export async function fetchPublicGitHubProject(repositoryUrl: string) {
  let url: URL;
  try {
    url = new URL(repositoryUrl.trim());
  } catch {
    throw new Error("Enter a valid public GitHub repository URL.");
  }
  const parts = url.pathname.split("/").filter(Boolean);
  if (url.hostname.toLowerCase() !== "github.com" || parts.length < 2) {
    throw new Error("Use a repository URL like https://github.com/owner/repository.");
  }
  const owner = parts[0];
  const repository = parts[1].replace(/\.git$/i, "");
  const apiBase = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
  const repositoryResponse = await fetch(apiBase, { headers: { Accept: "application/vnd.github+json" } });
  if (!repositoryResponse.ok) {
    throw new Error(repositoryResponse.status === 404
      ? "Repository not found or not public."
      : `GitHub repository lookup failed (${repositoryResponse.status}).`);
  }
  const repositoryData = await repositoryResponse.json() as GitHubRepository;
  if (!repositoryData.default_branch) {
    throw new Error("This GitHub repository does not have a default branch to import.");
  }
  const treeResponse = await fetch(
    `${apiBase}/git/trees/${encodeURIComponent(repositoryData.default_branch)}?recursive=1`,
    { headers: { Accept: "application/vnd.github+json" } }
  );
  if (!treeResponse.ok) {
    throw new Error(`Could not read the repository file tree (${treeResponse.status}).`);
  }
  const treeData = await treeResponse.json() as GitHubTree;
  if (treeData.truncated) {
    throw new Error("GitHub truncated this repository's file tree. Import a smaller repository or upload a folder instead.");
  }

  const paths = treeData.tree
    .filter((entry) => entry.type === "blob" && isProjectFilePath(entry.path))
    .sort((left, right) => left.path.localeCompare(right.path));
  if (paths.length > 1000) {
    throw new Error(`This repository has ${paths.length} supported files; imports are limited to 1,000 files.`);
  }
  if (paths.some((entry) => (entry.size ?? 0) > 1024 * 1024)) {
    throw new Error("A supported repository file is larger than 1 MB. Remove large generated files and try again.");
  }
  const totalSize = paths.reduce((total, entry) => total + (entry.size ?? 0), 0);
  if (totalSize > 50 * 1024 * 1024) {
    throw new Error("This repository has more than 50 MB of supported files. Import a smaller project snapshot.");
  }

  const files: ProjectSourceFile[] = [];
  for (let start = 0; start < paths.length; start += 8) {
    const batch = paths.slice(start, start + 8);
    const contents = await Promise.all(batch.map(async (entry) => {
      const branchPath = repositoryData.default_branch.split("/").map(encodeURIComponent).join("/");
      const rawUrl = `https://raw.githubusercontent.com/${owner}/${repository}/${branchPath}/${entry.path.split("/").map(encodeURIComponent).join("/")}`;
      const response = await fetch(rawUrl);
      if (!response.ok) {
        throw new Error(`Could not download ${entry.path} from GitHub (${response.status}).`);
      }
      return { path: entry.path, content: await response.text() };
    }));
    files.push(...contents);
  }

  return {
    name: repository,
    fullName: repositoryData.full_name,
    repoUrl: `https://github.com/${repositoryData.full_name}`,
    files,
  };
}
