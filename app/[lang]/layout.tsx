import type { Metadata } from "next";
import "../globals.css";
import { LANGS, ui, type Lang } from "@/content/content";
import { SwRegister } from "@/components/SwRegister";
import { baseMeta } from "@/lib/meta";

export { viewport } from "@/lib/meta";
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  return {
    ...baseMeta,
    title: { default: ui.appName[lang], template: `%s — ${ui.appName[lang]}` },
    description: ui.appDescription[lang],
  };
}

export default async function LangLayout({ children, params }: Props & { children: React.ReactNode }) {
  const lang = (await params).lang as Lang;
  return (
    <html lang={lang}>
      <body className="min-h-dvh font-sans antialiased">
        <div className="mx-auto max-w-xl px-4 pb-10">{children}</div>
        <SwRegister />
      </body>
    </html>
  );
}
