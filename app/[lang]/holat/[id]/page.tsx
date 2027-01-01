import type { Metadata } from "next";
import { cases, LANGS, ui, type Lang } from "@/content/content";
import { TopBar } from "@/components/TopBar";
import { StepList } from "@/components/StepList";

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
      </main>
    </>
  );
}
