// Serves the built docs (dist) at /klods/, as GitHub Pages does, for the
// visual tests. They run in Linux, in Docker, where Vite can't start: the
// node_modules come from your Mac, so its native parts are built for macOS.
// This needs nothing but Node.

import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const ROOT = new URL("../../dist/", import.meta.url).pathname;
const PORT = 4173;
const TYPES = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  if (!pathname.startsWith("/klods/")) {
    response.writeHead(404).end();
    return;
  }
  let path = normalize(decodeURIComponent(pathname.slice("/klods/".length)));
  if (path === "." || path.endsWith("/")) path = join(path, "index.html");
  try {
    const body = await readFile(join(ROOT, path));
    response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(PORT, () => console.log(`Serving dist at http://localhost:${PORT}/klods/`));
