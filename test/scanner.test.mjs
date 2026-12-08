import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { collectWorkspaceSnapshot, parseGitWorktreeList, parseMarkdownTasks } from "../src/scanner.mjs";

test("parseGitWorktreeList parses porcelain output", () => {
  const sample = [
    "worktree /tmp/repo-main",
    "HEAD 1234567890abcdef",
    "branch refs/heads/main",
    "",
    "worktree /tmp/repo-feat",
    "HEAD fedcba0987654321",
    "branch refs/heads/feat/dashboard"
  ].join("\n");

  const parsed = parseGitWorktreeList(sample);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].branch, "main");
  assert.equal(parsed[0].head, "12345678");
  assert.equal(parsed[1].branch, "feat/dashboard");
});

test("parseMarkdownTasks extracts open and completed tasks", () => {
  const markdown = [
    "# Tasks",
    "- [ ] Inspect active worktrees",
    "- [x] Ship initial dashboard",
    "* [X] Add unit tests"
  ].join("\n");

  const tasks = parseMarkdownTasks(markdown, "TASKS.md");
  assert.equal(tasks.length, 3);
  assert.equal(tasks[0].done, false);
  assert.equal(tasks[1].done, true);
  assert.equal(tasks[2].done, true);
  assert.equal(tasks[0].sourceFile, "TASKS.md");
});

test("collectWorkspaceSnapshot reads tasks in a local directory", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "claude-ops-dash-"));
  try {
    fs.writeFileSync(path.join(tempDir, "TASKS.md"), "- [ ] Build tracker\n- [x] Verify API\n", "utf8");
    const snapshot = collectWorkspaceSnapshot(tempDir);
    assert.equal(snapshot.tasks.total, 2);
    assert.equal(snapshot.tasks.open, 1);
    assert.equal(snapshot.tasks.completed, 1);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
