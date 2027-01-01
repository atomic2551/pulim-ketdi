import { describe, expect, it } from "vitest";
import { ariza, cases, contacts, LANGS, ui, type Check } from "@/content/content";

// Obyekt ichidagi barcha {uz, ru} juftlari va check'larni yig'ish.
function walk(v: unknown, path: string, out: { t: [string, Record<string, unknown>][]; c: [string, Check][] }) {
  if (!v || typeof v !== "object") return out;
  const o = v as Record<string, unknown>;
  if ("uz" in o && "ru" in o) out.t.push([path, o]);
  else if ("status" in o && "source" in o) out.c.push([path, o as Check]);
  else for (const [k, x] of Object.entries(o)) walk(x, `${path}.${k}`, out);
  return out;
}

const all = walk({ contacts, cases, ariza, ui }, "content", { t: [], c: [] });

describe("content.ts", () => {
  it("har bir matn ikkala tilda bor va bo'sh emas", () => {
    for (const [path, t] of all.t) {
      for (const l of LANGS) expect(String(t[l] ?? "").trim(), `${path}.${l}`).not.toBe("");
    }
  });

  it("check maydonlari to'g'ri: TASDIQLANGAN bo'lsa manba majburiy", () => {
    expect(all.c.length).toBeGreaterThan(0);
    for (const [path, c] of all.c) {
      expect(["TEKSHIRILSIN", "TASDIQLANGAN"], path).toContain(c.status);
      expect(typeof c.source, path).toBe("string");
      if (c.status === "TASDIQLANGAN") expect(c.source.trim(), `${path}: manba bo'sh`).not.toBe("");
    }
  });

  it("har bir kontaktda check bor; raqam faqat raqam va belgilardan iborat", () => {
    for (const [id, c] of Object.entries(contacts)) {
      expect(c.check, id).toBeDefined();
      if (c.tel) expect(c.tel, id).toMatch(/^\+?[0-9 ]{2,20}$/);
      else expect("url" in c || "note" in c, `${id}: raqam ham, izoh ham yo'q`).toBe(true);
    }
  });

  it("qadamlar mavjud kontaktga ishora qiladi va qisqa", () => {
    for (const c of cases) {
      expect(c.steps.length, c.id).toBeGreaterThanOrEqual(5);
      for (const s of c.steps) {
        if (s.call) expect(Object.keys(contacts)).toContain(s.call);
        for (const l of LANGS) {
          // "Har qadam bitta qisqa gap".
          expect(s.text[l].length, `${c.id}: ${s.text[l]}`).toBeLessThanOrEqual(90);
          expect(s.text[l].replace(/\.$/, "").includes(". "), `${c.id}: bir nechta gap`).toBe(false);
        }
      }
    }
  });

  it("qadamlar tartibi: APK'da dalil o'chirishdan oldin, Telegram'da seans 1-qadam", () => {
    const steps = (id: string) => cases.find((c) => c.id === id)!.steps.map((s) => s.text);
    const apk = steps("apk");
    const evidence = apk.findIndex((t) => t.uz.includes("skrinshot") && t.ru.includes("скриншот"));
    const remove = apk.findIndex((t) => t.uz.includes("Ilovalar") && t.ru.includes("Приложения"));
    expect(evidence).toBeGreaterThanOrEqual(0);
    expect(evidence).toBeLessThan(remove);

    const tg = steps("telegram");
    expect(tg[0].uz).toContain("seanslarni tugating");
    expect(tg[0].ru).toContain("завершите другие сеансы");
    expect(tg[1].uz).toContain("SMS-kod bilan qayta kiring");
    expect(tg[1].ru).toContain("по SMS-коду");
  });

  it("ilova sezgir ma'lumot so'ramaydi (matnlarda so'rov yo'q)", () => {
    const askRe = /(kiriting|kiritig|введите)\s.*(karta raqam|pin|parol|sms|номер карты|пароль|код)/i;
    for (const [path, t] of all.t) for (const l of LANGS) expect(String(t[l]), path).not.toMatch(askRe);
  });

  it("TEKSHIRILSIN ro'yxati (ogohlantirish)", () => {
    const todo = all.c.filter(([, c]) => c.status === "TEKSHIRILSIN").map(([p]) => p);
    if (todo.length) console.warn(`TEKSHIRILSIN: ${todo.length} ta yozuv\n  ${todo.join("\n  ")}`);
    // Chiqarishdan oldin: STRICT_CONTENT=1 npm test — hammasi tasdiqlangan bo'lishi shart.
    if (process.env.STRICT_CONTENT === "1") expect(todo).toEqual([]);
  });
});
