"use client";

import Link from "next/link";
import { useEffect } from "react";
import { LANGS, ui } from "@/content/content";
import { IconNext, IconShield } from "./icons";
import { LANG_KEY } from "./TopBar";

const names = { uz: "O'zbekcha", ru: "Русский" } as const;

export function LangChooser() {
  // Avval tanlangan til bo'lsa, darhol o'sha tilga o'tamiz.
  useEffect(() => {
    try {
      const l = localStorage.getItem(LANG_KEY);
      if (l === "uz" || l === "ru") {
        window.location.replace(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/${l}/`);
      }
    } catch {}
  }, []);

  return (
    <main className="flex min-h-dvh flex-col justify-center py-10">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-brand text-bg">
        <IconShield className="size-9" />
      </span>
      <h1 className="mt-5 text-4xl font-extrabold tracking-tight">{ui.appName.uz}</h1>
      <p className="mt-2 text-lg text-muted">{ui.appDescription.uz}</p>
      <p lang="ru" className="mt-1 text-lg text-muted">{ui.appDescription.ru}</p>

      <p className="mt-8 font-semibold">
        {ui.chooseLang.uz} / <span lang="ru">{ui.chooseLang.ru}</span>
      </p>
      <ul className="mt-3 space-y-3">
        {LANGS.map((l) => (
          <li key={l}>
            <Link
              href={`/${l}/`}
              lang={l}
              className="flex min-h-20 items-center gap-4 rounded-3xl border-2 border-line bg-surface px-5 text-2xl font-bold active:border-brand"
            >
              <span className="flex-1">{names[l]}</span>
              <IconNext className="size-7 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
