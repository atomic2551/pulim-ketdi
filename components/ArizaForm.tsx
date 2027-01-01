"use client";

import { useEffect, useRef, useState } from "react";
import { cases, ui, type CaseId, type Lang } from "@/content/content";
import { buildAriza, formatAmount, redact, type ArizaInput } from "@/lib/ariza";
import { IconCopy } from "./icons";

const KEY = "pk:ariza";
const empty: ArizaInput = { date: "", time: "", amount: "", kind: "other", desc: "" };

const pad = (n: number) => String(n).padStart(2, "0");
const isKind = (v: unknown): v is ArizaInput["kind"] =>
  v === "other" || cases.some((c) => c.id === v);

const field = "block w-full rounded-xl border-2 border-line bg-surface px-4 text-lg text-ink";

export function ArizaForm({ lang }: { lang: Lang }) {
  const [v, setV] = useState<ArizaInput>(empty);
  const [ready, setReady] = useState(false);
  const [warn, setWarn] = useState(false);
  const [copy, setCopy] = useState<"" | "ok" | "fail">("");
  const out = useRef<HTMLTextAreaElement>(null);
  const mark = ui.redacted[lang];

  // Qoralamani tiklash; bo'lmasa hozirgi sana/vaqt.
  useEffect(() => {
    let next: ArizaInput = { ...empty };
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && typeof s === "object") {
        next = {
          date: String(s.date ?? ""),
          time: String(s.time ?? ""),
          amount: String(s.amount ?? "").replace(/\D/g, ""),
          kind: isKind(s.kind) ? s.kind : "other",
          desc: redact(String(s.desc ?? ""), mark),
        };
      }
    } catch {}
    if (!next.date) {
      const d = new Date();
      next.date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      next.time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }
    const q = new URLSearchParams(window.location.search).get("holat");
    if (isKind(q)) next.kind = q as CaseId;
    setV(next);
    setReady(true);
  }, [mark]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(v));
    } catch {}
  }, [v, ready]);

  const set = (patch: Partial<ArizaInput>) => {
    setCopy("");
    setV((p) => ({ ...p, ...patch }));
  };

  const text = buildAriza(v, lang, mark);

  async function doCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopy("ok");
    } catch {
      // Eski brauzerlar uchun zaxira yo'l.
      const el = out.current;
      el?.select();
      setCopy(el && document.execCommand("copy") ? "ok" : "fail");
    }
  }

  function clearAll() {
    try {
      localStorage.removeItem(KEY);
    } catch {}
    setWarn(false);
    setCopy("");
    setV({ ...empty });
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block font-semibold">{ui.fDate[lang]}</span>
          <input type="date" value={v.date} onChange={(e) => set({ date: e.target.value })} className={`${field} h-14`} />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-semibold">{ui.fTime[lang]}</span>
          <input type="time" value={v.time} onChange={(e) => set({ time: e.target.value })} className={`${field} h-14`} />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block font-semibold">{ui.fAmount[lang]}</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={formatAmount(v.amount)}
          onChange={(e) => set({ amount: e.target.value.replace(/\D/g, "").slice(0, 15) })}
          aria-describedby="amount-hint"
          className={`${field} h-14`}
        />
        <span id="amount-hint" className="mt-1 block text-base text-muted">
          {ui.fAmountHint[lang]}
        </span>
      </label>

      <label className="block">
        <span className="mb-1.5 block font-semibold">{ui.fKind[lang]}</span>
        <select
          value={v.kind}
          onChange={(e) => set({ kind: isKind(e.target.value) ? e.target.value : "other" })}
          className={`${field} h-14`}
        >
          {cases.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title[lang]}
            </option>
          ))}
          <option value="other">{ui.fKindOther[lang]}</option>
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block font-semibold">{ui.fDesc[lang]}</span>
        <textarea
          rows={5}
          autoComplete="off"
          value={v.desc}
          onChange={(e) => {
            const raw = e.target.value;
            const clean = redact(raw, mark);
            if (clean !== raw) setWarn(true);
            set({ desc: clean });
          }}
          aria-describedby="desc-hint desc-warn"
          className={`${field} py-3 leading-snug`}
        />
        <span id="desc-hint" className="mt-1 block text-base text-muted">
          {ui.fDescHint[lang]}
        </span>
      </label>
      <p id="desc-warn" role="alert" className={warn ? "rounded-xl bg-warn-bg p-3 font-semibold text-warn-ink" : "sr-only"}>
        {warn ? ui.sensitiveWarn[lang] : ""}
      </p>

      <section>
        <h2 className="mb-2 text-xl font-bold">{ui.result[lang]}</h2>
        <textarea
          ref={out}
          readOnly
          rows={20}
          value={text}
          aria-label={ui.result[lang]}
          className="block w-full rounded-2xl border-2 border-brand bg-surface p-4 text-base leading-relaxed whitespace-pre-wrap"
        />
      </section>

      {/* Oddiy oqimda, sticky emas: klaviatura ochilganda maydonlarni to'smasligi uchun. */}
      <div>
        <button
          type="button"
          onClick={doCopy}
          className={`flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl px-5 text-lg font-bold text-bg ${
            copy === "ok" ? "bg-done" : "bg-brand"
          }`}
        >
          <IconCopy className="size-6" />
          {copy === "ok" ? ui.copied[lang] : ui.copy[lang]}
        </button>
        <p aria-live="polite" className={copy === "fail" ? "mt-2 font-semibold text-warn-ink" : "sr-only"}>
          {copy === "fail" ? ui.copyFail[lang] : copy === "ok" ? ui.copied[lang] : ""}
        </p>
      </div>

      <p className="text-base text-muted">{ui.storedLocally[lang]}</p>
      <button
        type="button"
        onClick={clearAll}
        className="min-h-12 w-full rounded-xl px-4 font-semibold text-muted underline underline-offset-4"
      >
        {ui.clearAll[lang]}
      </button>
    </div>
  );
}
