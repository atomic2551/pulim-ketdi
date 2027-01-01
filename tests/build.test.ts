// Build natijasini tekshiradi: `npm run build` dan keyin ishga tushadi.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const OUT = "out";
const walk = (d: string): string[] =>
  readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

describe.runIf(existsSync(OUT))("build (out/)", () => {
  const files = walk(OUT);
  const html = files.filter((f) => f.endsWith(".html"));
  const js = files.filter((f) => f.endsWith(".js"));

  it("asosiy sahifalar bor", () => {
    for (const p of ["index.html", "404.html", "uz/index.html", "ru/index.html", "uz/ariza/index.html", "ru/holat/telegram/index.html", "sw.js", ".nojekyll", "manifest.webmanifest"]) {
      expect(existsSync(join(OUT, p)), p).toBe(true);
    }
  });

  it("har bir HTML'da CSP <head> boshida va inline skriptlar hash bilan ruxsat etilgan", () => {
    for (const f of html) {
      const s = readFileSync(f, "utf8");
      const m = /<head[^>]*><meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(s);
      expect(m, f).not.toBeNull();
      const csp = m![1];
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("connect-src 'self'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).not.toContain("unsafe-inline");
      expect(csp).not.toContain("unsafe-eval");
      for (const sm of s.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
        if (!sm[1]) continue;
        const h = createHash("sha256").update(sm[1], "utf8").digest("base64");
        expect(csp, `${f}: inline skript hash yo'q`).toContain(`'sha256-${h}'`);
      }
    }
  });

  it("tashqi skript, uslub, rasm yoki shrift yo'q; inline style atributi yo'q", () => {
    for (const f of html) {
      const s = readFileSync(f, "utf8");
      expect(s, f).not.toMatch(/<(script|img|iframe)[^>]+src="(https?:)?\/\//i);
      expect(s, f).not.toMatch(/<link[^>]+href="(https?:)?\/\//i);
      expect(s, f).not.toMatch(/\sstyle="/i);
    }
  });

  it("JS'da analitika yoki tashqi so'rov manzillari yo'q", () => {
    const bad = /google-analytics|googletagmanager|gtag\(|yandex\.ru\/metrika|mc\.yandex|facebook\.net|sentry\.io|hotjar|mixpanel|segment\.io|plausible/i;
    for (const f of js) expect(readFileSync(f, "utf8"), f).not.toMatch(bad);
  });

  it("sw.js barcha fayllarni oldindan keshlaydi", () => {
    const sw = readFileSync(join(OUT, "sw.js"), "utf8");
    const list: string[] = JSON.parse(/const FILES = (\[.*\]);/.exec(sw)![1]);
    for (const p of ["/", "/uz/", "/ru/", "/uz/ariza/", "/ru/holat/apk/", "/404.html", "/manifest.webmanifest"]) {
      expect(list.some((u) => u.endsWith(p)), p).toBe(true);
    }
    const bp = JSON.parse(/const BP = (".*");/.exec(sw)![1]) as string;
    for (const u of list) {
      const rel = u.slice(bp.length).replace(/\/$/, "/index.html").replace(/^\//, "");
      expect(existsSync(join(OUT, rel)), u).toBe(true);
    }
  });
});
