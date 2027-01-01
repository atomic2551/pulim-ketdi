// Build'dan keyin: 1) har bir HTML'ga CSP meta teg, 2) sw.js (oflayn kesh), 3) .nojekyll.
import { createHash } from "node:crypto";
import { copyFileSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";
const BP = process.env.BASE_PATH ?? "";

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("base64");

// Inline <script> (src'siz) — CSP hash uchun.
const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;

export function buildCsp(html) {
  const hashes = new Set();
  for (const m of html.matchAll(INLINE_SCRIPT)) if (m[1]) hashes.add(`'sha256-${sha256(m[1])}'`);
  return [
    "default-src 'self'",
    `script-src 'self' ${[...hashes].join(" ")}`.trim(),
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join("; ");
}

// Next 16 segment fayllarini `__next.a/b/c.txt` ko'rinishida yozadi, lekin klient
// `__next.a.b.c.txt` deb so'raydi. Statik hostingda 404 bo'lmasligi uchun tekis nusxa.
for (const f of walk(OUT)) {
  const m = /^(.*[\\/])(__next\.[^\\/]+)[\\/](.+\.txt)$/.exec(f);
  if (m && !m[1].includes(`${sep}_next${sep}`)) {
    copyFileSync(f, m[1] + [m[2], ...m[3].split(/[\\/]/)].join("."));
  }
}

const files = walk(OUT).filter((f) => !f.endsWith(`${sep}sw.js`) && !f.endsWith(".nojekyll"));

let pages = 0;
for (const f of files.filter((f) => f.endsWith(".html"))) {
  let html = readFileSync(f, "utf8").replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/i, "");
  const meta = `<meta http-equiv="Content-Security-Policy" content="${buildCsp(html)}">`;
  if (!/<head[^>]*>/i.test(html)) throw new Error(`<head> topilmadi: ${f}`);
  html = html.replace(/<head[^>]*>/i, (h) => h + meta);
  writeFileSync(f, html);
  pages++;
}

// Service worker: barcha fayllar oldindan keshlanadi.
const urls = files.map((f) => {
  const rel = relative(OUT, f).split(sep).join("/");
  return `${BP}/${rel.replace(/(^|\/)index\.html$/, "$1")}`;
});
const version = createHash("sha256")
  .update(files.map((f) => readFileSync(f)).join("\n"))
  .digest("hex")
  .slice(0, 12);

const sw = `// Avtomatik yaratilgan (scripts/postbuild.mjs). Qo'lda tahrirlamang.
const CACHE = "pk-${version}";
const BP = ${JSON.stringify(BP)};
const FILES = ${JSON.stringify(urls)};

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const opts = { ignoreSearch: true, ignoreVary: true };
    const hit = (await cache.match(req, opts)) ||
      (req.mode === "navigate" && !url.pathname.endsWith("/") && (await cache.match(url.pathname + "/", opts)));
    if (hit) return hit;
    try {
      return await fetch(req);
    } catch (err) {
      if (req.mode === "navigate") return (await cache.match(BP + "/404.html")) || (await cache.match(BP + "/"));
      throw err;
    }
  })());
});
`;
writeFileSync(join(OUT, "sw.js"), sw);
writeFileSync(join(OUT, ".nojekyll"), "");

console.log(`postbuild: CSP ${pages} ta sahifaga qo'yildi, sw.js ${urls.length} ta fayl, versiya ${version}`);
