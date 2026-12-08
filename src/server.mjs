import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectWorkspaceSnapshot } from "./scanner.mjs";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(currentDir, "../public");

export function createDashboardServer({ rootDir = process.cwd() } = {}) {
  return http.createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];

    if (urlPath === "/api/snapshot") {
      const snapshot = collectWorkspaceSnapshot(rootDir);
      const body = JSON.stringify(snapshot, null, 2);
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(body);
      return;
    }

    if (urlPath === "/" || urlPath === "/index.html") {
      const htmlPath = path.join(publicDir, "index.html");
      const html = fs.readFileSync(htmlPath, "utf8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Not found" }));
  });
}
