import { describe, expect, it } from "vitest";
import { buildAriza, formatAmount, formatDate, hasSensitive, redact } from "@/lib/ariza";

const M = "[X]";

describe("sezgir ma'lumotni aniqlash", () => {
  it.each([
    "karta 8600 1234 5678 9012",
    "8600123456789012",
    "4276-1234-5678-9012",
    "kod 123456",
    "SMS-kod: 4821",
    "PIN 1234",
    "мой код 482193",
    "пароль: 99881",
    "CVV 123",
  ])("topadi: %s", (s) => {
    expect(hasSensitive(s)).toBe(true);
    expect(redact(s, M)).toContain(M);
    expect(redact(s, M)).not.toMatch(/\d{3,}/);
  });

  it.each([
    "+998 90 123 45 67 raqamidan qo'ng'iroq qilishdi",
    "1 500 000 so'm yechildi",
    "soat 14:30 da",
    "2027-01-01",
    "kodni aytmadim",
  ])("tegmaydi: %s", (s) => {
    expect(hasSensitive(s)).toBe(false);
    expect(redact(s, M)).toBe(s);
  });
});

describe("formatlash", () => {
  it("summa", () => {
    expect(formatAmount("1500000")).toBe("1 500 000");
    expect(formatAmount("00120")).toBe("120");
    expect(formatAmount("abc")).toBe("");
  });
  it("sana", () => {
    expect(formatDate("2027-01-31")).toBe("31.01.2027");
    expect(formatDate("")).toBe("__.__.____");
  });
});

describe("ariza matni", () => {
  const base = { date: "2027-01-01", time: "09:15", amount: "2500000", kind: "karta" as const, desc: "Bank xodimi deb qo'ng'iroq qilishdi." };

  it("uz: barcha maydonlar matnga tushadi, o'rinbosar qolmaydi", () => {
    const s = buildAriza(base, "uz", M);
    expect(s).toContain("01.01.2027");
    expect(s).toContain("09:15");
    expect(s).toContain("2 500 000 so'm");
    expect(s).toContain("SMS-kodni aytib qo'ydim");
    expect(s).toContain("Bank xodimi deb");
    expect(s).toContain("TEKSHIRILSIN");
    expect(s).not.toMatch(/\{\w+\}/);
  });

  it("ru: rus tilida", () => {
    const s = buildAriza(base, "ru", M);
    expect(s).toContain("ЗАЯВЛЕНИЕ");
    expect(s).toContain("2 500 000 сум");
  });

  it("summasiz va tavsifsiz ham ishlaydi", () => {
    const s = buildAriza({ ...base, amount: "", desc: "", kind: "other" }, "uz", M);
    expect(s).toContain("summa hozircha aniq emas");
    expect(s).not.toMatch(/\{\w+\}/);
  });

  it("tavsifdagi karta raqami matnga tushmaydi", () => {
    const s = buildAriza({ ...base, desc: "kartam 8600 1234 5678 9012 edi" }, "uz", M);
    expect(s).not.toContain("8600");
    expect(s).toContain(M);
  });
});
