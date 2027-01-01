"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cases, ui, type CaseId, type Lang } from "@/content/content";
import { fill } from "@/lib/ariza";
import { CallAction } from "./CallAction";
import { CheckBadge } from "./CheckBadge";
import { IconCheck, IconDoc, IconNext } from "./icons";

const key = (id: CaseId) => `pk:steps:${id}`;

export function StepList({ caseId, lang }: { caseId: CaseId; lang: Lang }) {
  const c = cases.find((x) => x.id === caseId)!;
  const total = c.steps.length;
  const [done, setDone] = useState<boolean[]>(() => Array(total).fill(false));

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key(caseId)) || "[]");
      if (Array.isArray(saved)) setDone(Array.from({ length: total }, (_, i) => saved[i] === true));
    } catch {}
  }, [caseId, total]);

  const save = (next: boolean[]) => {
    setDone(next);
    try {
      localStorage.setItem(key(caseId), JSON.stringify(next));
    } catch {}
  };

  const count = done.filter(Boolean).length;

  return (
    <>
      <section aria-live="polite" className="sticky top-0 z-10 -mx-4 bg-bg/95 px-4 py-3 backdrop-blur">
        <p className="mb-2 font-semibold">
          {count === total ? ui.allDone[lang] : fill(ui.progress[lang], { done: count, total })}
        </p>
        <div className="flex gap-1" aria-hidden>
          {done.map((d, i) => (
            <span key={i} className={`h-2.5 flex-1 rounded-full ${d ? "bg-done" : "bg-line"}`} />
          ))}
        </div>
      </section>

      <ol className="mt-2 space-y-3">
        {c.steps.map((s, i) => {
          const d = done[i];
          return (
            <li
              key={i}
              className={`rounded-2xl border-2 bg-surface p-4 transition-colors ${d ? "border-done" : "border-line"}`}
            >
              <label className="flex cursor-pointer items-start gap-4">
                <span
                  aria-hidden
                  className={`flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${
                    d ? "bg-done text-bg" : "bg-brand-soft text-brand"
                  }`}
                >
                  {d ? <IconCheck className="size-5" /> : i + 1}
                </span>
                <span className={`flex-1 pt-1.5 text-lg leading-snug ${d ? "text-muted" : ""}`}>
                  <span className="sr-only">{i + 1}. </span>
                  {s.text[lang]}
                </span>
                <input
                  type="checkbox"
                  checked={d}
                  onChange={() => save(done.map((v, j) => (j === i ? !v : v)))}
                  className="mt-1.5 size-8 shrink-0 cursor-pointer accent-done"
                />
              </label>

              {s.check || s.call || s.ariza ? (
                <div className="mt-4 space-y-3">
                  {s.check ? <CheckBadge check={s.check} lang={lang} /> : null}
                  {s.call ? <CallAction id={s.call} lang={lang} /> : null}
                  {s.ariza ? (
                    <Link
                      href={`/${lang}/ariza/?holat=${c.id}`}
                      className="flex min-h-16 w-full items-center gap-3 rounded-2xl bg-brand px-5 text-lg font-bold text-bg"
                    >
                      <IconDoc className="size-6 shrink-0" />
                      <span className="flex-1">{ui.arizaLink[lang]}</span>
                      <IconNext className="size-6 shrink-0" />
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {count > 0 ? (
        <button
          type="button"
          onClick={() => save(Array(total).fill(false))}
          className="mt-6 min-h-12 w-full rounded-xl px-4 font-semibold text-muted underline underline-offset-4"
        >
          {ui.resetSteps[lang]}
        </button>
      ) : null}
    </>
  );
}
