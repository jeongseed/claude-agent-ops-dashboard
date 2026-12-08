# Claude Agent Ops Dashboard

A zero-dependency local web dashboard for developers and solo builders running multiple **Claude Code** sessions and Git worktrees in parallel.

## Why This Exists

When orchestrating several AI coding agents across Git worktrees and local markdown handoff files (`CLAUDE.local.md`, `TASKS.md`, `TODO.md`), it is easy to lose track of active branches, uncommitted changes, and pending checklists.

`claude-agent-ops-dashboard` provides a fast, privacy-first local UI that reads only your local workspace with zero external network calls and zero third-party npm dependencies.

## Features

- **Git Worktree Monitor**: Lists active worktrees, branch names, and short HEAD commits via `git worktree list --porcelain`.
- **Working Tree Status**: Counts uncommitted changes in the target workspace.
- **Markdown Checklist Aggregator**: Automatically parses `- [ ]` and `- [x]` items from `TODO.md`, `TASKS.md`, `CLAUDE.local.md`, and `README.md`.
- **Recent Commit Feed**: Displays the latest 10 commits at a glance.
- **Zero Dependencies**: Built strictly on Node.js built-in modules (`node:http`, `node:fs`, `node:child_process`).

## Quick Start

Requires Node.js 18+.

```bash
git clone https://github.com/jeongseed/claude-agent-ops-dashboard.git
cd claude-agent-ops-dashboard
npm test
node ./bin/cli.mjs --dir /path/to/your/repo --port 4310
```

Open `http://127.0.0.1:4310` in your browser.

## Roadmap

- [ ] Multi-repository workspace monitoring
- [ ] Live SSE auto-refresh when files or branches change
- [ ] Claude Code session summary & cost/token breakdown adapter
- [ ] GitHub PR status and CI check integration via `gh`

## License

MIT
