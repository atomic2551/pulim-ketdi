import type { Metadata } from "next";
import { ariza, ui, type Lang } from "@/content/content";
import { TopBar } from "@/components/TopBar";
import { ArizaForm } from "@/components/ArizaForm";
import { CheckBadge } from "@/components/CheckBadge";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  return { title: ui.arizaTitle[lang] };
}

export default async function ArizaPage({ params }: Props) {
  const lang = (await params).lang as Lang;
  return (
    <>
      <TopBar lang={lang} back />
      <main>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{ui.arizaTitle[lang]}</h1>
        <p className="mt-2 text-lg text-muted">{ui.arizaIntro[lang]}</p>
        <div className="mt-3">
          <CheckBadge check={ariza.check} lang={lang} />
        </div>
        <div className="mt-5">
          <ArizaForm lang={lang} />
        </div>
      </main>
    </>
  );
}
