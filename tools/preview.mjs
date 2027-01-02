import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createReadStream, statSync } from "node:fs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../site");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4"
};

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }
  let target = path.resolve(root, "." + pathname);
  if (target !== root && !target.startsWith(root + path.sep)) {
    response.writeHead(403).end("Forbidden");
    return;
  }
  try {
    if (statSync(target).isDirectory()) target = path.join(target, "index.html");
  } catch {
    if (request.headers.accept?.includes("text/html")) target = path.join(root, "index.html");
    else {
      response.writeHead(404).end("Not found");
      return;
    }
  }
  const extension = path.extname(target).toLowerCase();
  response.setHeader("Content-Type", mime[extension] || "application/octet-stream");
  response.setHeader("Cache-Control", "no-cache");
  response.writeHead(200);
  if (request.method === "HEAD") response.end();
  else createReadStream(target).pipe(response);
});

const port = Number(process.env.PORT || 4173);
server.listen(port, "127.0.0.1", () => {
  process.stdout.write("Galgame preview: http://127.0.0.1:" + port + "\n");
});
