import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export function parseGitWorktreeList(rawOutput) {
  const blocks = rawOutput.trim().split(/\n\n+/).filter(Boolean);
  return blocks.map((block) => {
    const entry = { path: "", head: "", branch: "detached", bare: false };
    for (const line of block.split("\n")) {
      if (line.startsWith("worktree ")) {
        entry.path = line.slice("worktree ".length).trim();
      } else if (line.startsWith("HEAD ")) {
        entry.head = line.slice("HEAD ".length).trim().slice(0, 8);
      } else if (line.startsWith("branch ")) {
        entry.branch = line.slice("branch ".length).replace("refs/heads/", "").trim();
      } else if (line.trim() === "bare") {
        entry.bare = true;
      }
    }
    return entry;
  });
}

export function parseMarkdownTasks(markdownText, sourceFile = "") {
  const tasks = [];
  const lines = markdownText.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const match = lines[index].match(/^\s*[-*]\s+\[([ xX])\]\s+(.+)$/);
    if (!match) continue;
    tasks.push({
      done: match[1].toLowerCase() === "x",
      title: match[2].trim(),
      sourceFile,
      line: index + 1
    });
  }
  return tasks;
}

export function inspectGitRepo(repoDir) {
  const resolved = path.resolve(repoDir);
  if (!fs.existsSync(resolved)) {
    return { exists: false, root: resolved, worktrees: [], dirtyFiles: 0, recentCommits: [] };
  }

  let worktrees = [];
  let dirtyFiles = 0;
  let recentCommits = [];

  try {
    const wtOutput = execFileSync("git", ["-C", resolved, "worktree", "list", "--porcelain"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
    worktrees = parseGitWorktreeList(wtOutput);
  } catch {
    worktrees = [];
  }

  try {
    const statusOutput = execFileSync("git", ["-C", resolved, "status", "--porcelain"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
    dirtyFiles = statusOutput.split("\n").filter((line) => line.trim().length > 0).length;
  } catch {
    dirtyFiles = 0;
  }

  try {
    const logOutput = execFileSync(
      "git",
      ["-C", resolved, "log", "-n", "10", "--pretty=format:%h\t%ad\t%s", "--date=short"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    );
    recentCommits = logOutput
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const [hash, date, ...subjectParts] = line.split("\t");
        return { hash, date, subject: subjectParts.join("\t") };
      });
  } catch {
    recentCommits = [];
  }

  return {
    exists: true,
    root: resolved,
    name: path.basename(resolved),
    worktrees,
    dirtyFiles,
    recentCommits
  };
}

export function collectWorkspaceSnapshot(rootDir) {
  const resolved = path.resolve(rootDir);
  const git = inspectGitRepo(resolved);
  const candidateDocs = ["TODO.md", "TASKS.md", "CLAUDE.local.md", "README.md"];
  const tasks = [];

  for (const filename of candidateDocs) {
    const fullPath = path.join(resolved, filename);
    if (!fs.existsSync(fullPath)) continue;
    try {
      const content = fs.readFileSync(fullPath, "utf8");
      tasks.push(...parseMarkdownTasks(content, filename));
    } catch {
      continue;
    }
  }

  const completedCount = tasks.filter((item) => item.done).length;
  const openCount = tasks.length - completedCount;

  return {
    generatedAt: new Date().toISOString(),
    workspace: resolved,
    git,
    tasks: {
      total: tasks.length,
      open: openCount,
      completed: completedCount,
      items: tasks
    }
  };
}
