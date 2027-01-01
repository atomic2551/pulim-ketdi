import Link from "next/link";
import { cases, ui, type CaseId, type Lang } from "@/content/content";
import { TopBar } from "@/components/TopBar";
import { CallAction } from "@/components/CallAction";
import { IconApk, IconCard, IconChat, IconDoc, IconNext, IconShield } from "@/components/icons";

const icons: Record<CaseId, typeof IconApk> = { apk: IconApk, karta: IconCard, telegram: IconChat };

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  return (
    <>
      <TopBar lang={lang} />

      <main>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{ui.question[lang]}</h1>
        <p className="mt-2 text-lg text-muted">{ui.questionHint[lang]}</p>

        <ul className="mt-6 space-y-4">
          {cases.map((c) => {
            const Icon = icons[c.id];
            return (
              <li key={c.id}>
                <Link
                  href={`/${lang}/holat/${c.id}/`}
                  className="flex min-h-24 items-center gap-4 rounded-3xl border-2 border-line bg-surface p-5 shadow-sm active:scale-[0.99] active:border-brand"
                >
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Icon className="size-8" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-xl leading-tight font-bold">{c.title[lang]}</span>
                    <span className="mt-1 block text-base text-muted">{c.hint[lang]}</span>
                  </span>
                  <IconNext className="size-7 shrink-0 text-muted" />
                </Link>
              </li>
            );
          })}
        </ul>

        <Link
          href={`/${lang}/ariza/`}
          className="mt-4 flex min-h-16 items-center gap-3 rounded-2xl px-2 text-lg font-bold text-brand"
        >
          <IconDoc className="size-6 shrink-0" />
          <span className="flex-1 underline underline-offset-4">{ui.arizaLink[lang]}</span>
        </Link>

        <div className="mt-4">
          <CallAction id="police" lang={lang} />
        </div>

        <aside className="mt-8 flex gap-3 rounded-2xl bg-brand-soft p-4">
          <IconShield className="size-7 shrink-0 text-brand" />
          <div>
            <p className="font-bold">{ui.privacyTitle[lang]}</p>
            <p className="mt-1 text-base">{ui.privacy[lang]}</p>
            <p className="mt-1 text-base text-muted">{ui.offline[lang]}</p>
          </div>
        </aside>
      </main>
    </>
  );
}
