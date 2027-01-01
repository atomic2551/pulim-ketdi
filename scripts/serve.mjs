// out/ papkani lokal tekshirish uchun oddiy statik server (GitHub Pages'ga o'xshash).
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const ROOT = "out";
const BP = process.env.BASE_PATH ?? "";
const PORT = Number(process.env.PORT ?? 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (BP && !p.startsWith(BP)) return res.writeHead(404).end();
  p = p.slice(BP.length) || "/";
  let file = normalize(join(ROOT, p));
  if (!file.startsWith(normalize(ROOT))) return res.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!p.endsWith("/")) return res.writeHead(301, { Location: `${BP}${p}/` }).end();
    file = join(file, "index.html");
  }
  const found = existsSync(file);
  const body = readFileSync(found ? file : join(ROOT, "404.html"));
  res.writeHead(found ? 200 : 404, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(body);
}).listen(PORT, () => console.log(`http://localhost:${PORT}${BP}/`));
