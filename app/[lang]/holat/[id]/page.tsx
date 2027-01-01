import type { Metadata } from "next";
import { cases, LANGS, ui, type Lang } from "@/content/content";
import { TopBar } from "@/components/TopBar";
import { StepList } from "@/components/StepList";
import { CallAction } from "@/components/CallAction";

export const dynamicParams = false;
export const generateStaticParams = () =>
  LANGS.flatMap((lang) => cases.map((c) => ({ lang, id: c.id })));

type Props = { params: Promise<{ lang: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: l, id } = await params;
  const lang = l as Lang;
  return { title: cases.find((c) => c.id === id)!.title[lang] };
}

export default async function CasePage({ params }: Props) {
  const { lang: l, id } = await params;
  const lang = l as Lang;
  const c = cases.find((x) => x.id === id)!;
  return (
    <>
      <TopBar lang={lang} back />
      <main>
        <h1 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight">{c.title[lang]}</h1>
        <p className="mt-2 text-lg text-muted">{ui.calm[lang]}</p>
        <StepList caseId={c.id} lang={lang} />
        {/* Pastki doimiy panel oxirgi qadamni to'smasligi uchun joy. */}
        <div aria-hidden className="h-32" />
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-line bg-bg/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto max-w-xl">
          <CallAction id="police" lang={lang} />
        </div>
      </div>
    </>
  );
}
