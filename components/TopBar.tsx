"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { LANGS, ui, type Lang } from "@/content/content";
import { IconBack } from "./icons";

export const LANG_KEY = "pk:lang";

export function TopBar({ lang, back }: { lang: Lang; back?: boolean }) {
  const path = usePathname() || `/${lang}/`;

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
  }, [lang]);

  return (
    <header className="flex items-center justify-between gap-3 py-3">
      {back ? (
        <Link
          href={`/${lang}/`}
          className="-ml-2 inline-flex min-h-12 items-center gap-1 rounded-xl px-2 text-lg font-semibold text-brand"
        >
          <IconBack className="size-6" />
          {ui.home[lang]}
        </Link>
      ) : (
        <span className="text-lg font-bold tracking-tight text-brand">{ui.appName[lang]}</span>
      )}

      <nav aria-label={ui.chooseLang[lang]} className="flex rounded-xl border-2 border-line p-1">
        {LANGS.map((l) =>
          l === lang ? (
            <span
              key={l}
              aria-current="true"
              className="min-w-12 rounded-lg bg-brand px-3 py-1.5 text-center font-bold text-bg uppercase"
            >
              {l}
            </span>
          ) : (
            <Link
              key={l}
              href={path.replace(/^\/(uz|ru)(?=\/|$)/, `/${l}`)}
              lang={l}
              className="min-w-12 rounded-lg px-3 py-1.5 text-center font-bold text-muted uppercase"
            >
              {l}
            </Link>
          ),
        )}
      </nav>
    </header>
  );
}
