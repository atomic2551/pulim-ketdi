import { ariza, cases, type CaseId, type Lang, type T } from "@/content/content";

export const t = (v: T, lang: Lang) => v[lang];

/** "{a} va {b}" ichidagi o'rinbosarlarni to'ldiradi. */
export function fill(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

// 13–19 raqam (bo'sh joy yoki chiziqcha bilan) — karta raqamiga o'xshash.
const CARD_RE = /(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g;
// "kod 123456", "PIN: 1234", "код 4821", "parol 99881" kabi.
const CODE_RE =
  /(?<![\p{L}\d])(sms[- ]?kod|sms[- ]?код|kod|код|code|pin|пин|parol|пароль|password|cvv2|cvv|cvc)(\s*[:\-=]?\s*)\d{3,8}(?!\d)/giu;

/** Matnda karta raqami yoki kod bor-yo'qligi. */
export function hasSensitive(text: string): boolean {
  CARD_RE.lastIndex = 0;
  CODE_RE.lastIndex = 0;
  return CARD_RE.test(text) || CODE_RE.test(text);
}

/** Karta raqami va kodlarni belgi bilan almashtiradi. */
export function redact(text: string, mark: string): string {
  return text
    .replace(CARD_RE, mark)
    .replace(CODE_RE, (_m, word: string, sep: string) => `${word}${sep}${mark}`);
}

/** "1500000" -> "1 500 000" */
export function formatAmount(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** "2027-01-31" -> "31.01.2027" */
export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "__.__.____";
}

export type ArizaInput = {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  amount: string;
  kind: CaseId | "other";
  desc: string;
};

export function buildAriza(input: ArizaInput, lang: Lang, redactMark: string): string {
  const c = cases.find((x) => x.id === input.kind);
  const amount = formatAmount(input.amount);
  const desc = redact(input.desc.trim(), redactMark);
  return fill(ariza.template[lang], {
    addressee: ariza.addressee[lang],
    date: formatDate(input.date),
    time: /^\d{2}:\d{2}$/.test(input.time) ? input.time : "__:__",
    kind: c ? c.arizaKind[lang] : "",
    amount: amount ? fill(ariza.amountLine[lang], { amount }) : ariza.noAmount[lang],
    desc: desc || "______________________",
  });
}
