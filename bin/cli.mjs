#!/usr/bin/env node
import path from "node:path";
import { createDashboardServer } from "../src/server.mjs";

function parseArgs(argv) {
  const options = {
    dir: process.cwd(),
    port: 4310,
    host: "127.0.0.1"
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if ((arg === "--dir" || arg === "-d") && argv[i + 1]) {
      options.dir = path.resolve(argv[i + 1]);
      i += 1;
    } else if ((arg === "--port" || arg === "-p") && argv[i + 1]) {
      options.port = Number(argv[i + 1]) || 4310;
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    }
  }
  return options;
}

const options = parseArgs(process.argv.slice(2));

if (options.help) {
  console.log("Usage: claude-ops-dash [--dir <workspace>] [--port <port>]");
  process.exit(0);
}

const server = createDashboardServer({ rootDir: options.dir });
server.listen(options.port, options.host, () => {
  console.log(`Claude Agent Ops Dashboard listening at http://${options.host}:${options.port}`);
  console.log(`Monitoring workspace: ${options.dir}`);
});
