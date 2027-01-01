// Oflayn rejimni haqiqiy brauzerda tekshiradi:
// 1) out/ ni serverda ochadi, service worker keshni to'ldirishini kutadi;
// 2) serverni TO'XTATADI (internet yo'q holat);
// 3) barcha sahifalarni qayta ochadi, klik orqali o'tadi, katakcha holatini tekshiradi.
// Shuningdek: CSP buzilishi va tashqi so'rovlar bo'lmasligi tekshiriladi.
// Ishga tushirish: npm run build && npm run test:offline
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import puppeteer from "puppeteer-core";

const PORT = 4174;
const BP = process.env.BASE_PATH ?? "";
const ORIGIN = `http://localhost:${PORT}`;
const BROWSER =
  process.env.CHROME_PATH ||
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].find(existsSync);
if (!BROWSER) throw new Error("Chrome/Edge topilmadi. CHROME_PATH ni bering.");

const fails = [];
const ok = (cond, msg) => {
  console.log(`${cond ? "  ✓" : "  ✗"} ${msg}`);
  if (!cond) fails.push(msg);
};

const server = spawn(process.execPath, ["scripts/serve.mjs"], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: ["ignore", "pipe", "inherit"],
});
await new Promise((r) => server.stdout.once("data", r));

const browser = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ["--no-first-run"] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

  const external = [];
  const cspErrors = [];
  page.on("request", (r) => {
    const u = r.url();
    if (!u.startsWith(ORIGIN) && !u.startsWith("data:")) external.push(u);
  });
  page.on("console", (m) => {
    if (/Content Security Policy|Refused to/i.test(m.text())) cspErrors.push(m.text());
  });

  console.log("1) Onlayn: birinchi ochilish");
  await page.goto(`${ORIGIN}${BP}/uz/`, { waitUntil: "networkidle0" });
  const cached = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    // install tugashini (kesh to'lishini) kutamiz
    for (let i = 0; i < 50 && !reg.active; i++) await new Promise((r) => setTimeout(r, 100));
    const keys = await caches.keys();
    return keys.length ? (await (await caches.open(keys[0])).keys()).length : 0;
  });
  ok(cached > 20, `service worker faol, keshda ${cached} ta fayl`);
  await page.reload({ waitUntil: "networkidle0" });
  ok(await page.evaluate(() => !!navigator.serviceWorker.controller), "sahifa service worker nazoratida");

  console.log("2) Server to'xtatildi — internet yo'q");
  server.kill();
  await new Promise((r) => setTimeout(r, 300));
  const down = await fetch(`${ORIGIN}${BP}/`).then(() => false, () => true);
  ok(down, "server haqiqatan javob bermayapti");

  const pages = [
    // "/" — til avval tanlangani uchun /uz/ ga yo'naltiradi.
    ["/", "Nima bo'ldi?"],
    ["/uz/", "Nima bo'ldi?"],
    ["/ru/", "Что случилось?"],
    ["/uz/holat/apk/", "APK fayl ochdim"],
    ["/uz/holat/karta/", "Kod yoki karta"],
    ["/ru/holat/telegram/", "Угнали Telegram"],
    ["/uz/ariza/", "Ariza matni"],
    ["/ru/ariza/?holat=apk", "Текст заявления"],
  ];
  for (const [p, text] of pages) {
    const res = await page.goto(`${ORIGIN}${BP}${p}`, { waitUntil: "load" });
    await page
      .waitForFunction((t) => document.querySelector("h1")?.textContent?.includes(t), { timeout: 5000 }, text)
      .catch(() => {});
    const h1 = await page.$eval("h1", (e) => e.textContent).catch(() => "");
    ok(res?.ok() && h1.includes(text), `oflayn ochildi: ${p} → "${h1}"`);
  }

  console.log("3) Oflayn: klik bilan o'tish va katakcha");
  await page.goto(`${ORIGIN}${BP}/uz/`, { waitUntil: "load" });
  await page.click(`a[href="${BP}/uz/holat/telegram/"]`);
  await page.waitForFunction(() => document.querySelector("h1")?.textContent?.includes("Telegram"), { timeout: 5000 });
  ok(true, "bosh sahifadan Telegram holatiga o'tildi");
  await page.click("ol li:first-child input[type=checkbox]");
  await page.waitForFunction(() => document.body.innerText.includes("1 / 8"), { timeout: 3000 }).catch(() => {});
  await page.reload({ waitUntil: "load" });
  await page.waitForFunction(() => document.querySelector("ol li input:checked"), { timeout: 3000 }).catch(() => {});
  ok(await page.$eval("ol li:first-child input", (e) => e.checked), "belgilangan qadam qayta yuklashdan keyin saqlandi");

  console.log("4) Oflayn: ariza");
  await page.goto(`${ORIGIN}${BP}/uz/ariza/?holat=karta`, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelector("select")?.value === "karta", { timeout: 3000 });
  await page.type("input[inputmode=numeric]", "1500000");
  await page.type("textarea:not([readonly])", "Bank xodimi deb qo'ng'iroq qildi, karta 8600 1234 5678 9012");
  const out = await page.$eval("textarea[readonly]", (e) => e.value);
  ok(out.includes("1 500 000 so'm"), "summa ariza matnida");
  ok(!out.includes("8600") && out.includes("[O'CHIRILDI]"), "karta raqami matndan olib tashlandi");
  ok(await page.$eval("[role=alert]", (e) => e.textContent.length > 0), "ogohlantirish ko'rsatildi");

  ok(cspErrors.length === 0, `CSP buzilishi yo'q${cspErrors.length ? ": " + cspErrors.join(" | ") : ""}`);
  ok(external.length === 0, `tashqi so'rov yo'q${external.length ? ": " + external.join(", ") : ""}`);
} finally {
  await browser.close();
  server.kill();
}

if (fails.length) {
  console.error(`\nXATO: ${fails.length} ta tekshiruv o'tmadi`);
  process.exit(1);
}
console.log("\nOflayn tekshiruv: hammasi o'tdi");
