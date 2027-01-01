import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { ui } from "@/content/content";
import { baseMeta } from "@/lib/meta";

export { viewport } from "@/lib/meta";
export const metadata: Metadata = { ...baseMeta, title: ui.notFound.uz };

export default function GlobalNotFound() {
  return (
    <html lang="uz">
      <body className="min-h-dvh font-sans antialiased">
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-4">
          <h1 className="text-3xl font-extrabold">{ui.notFound.uz}</h1>
          <p lang="ru" className="text-xl text-muted">{ui.notFound.ru}</p>
          <Link href="/" className="flex min-h-16 items-center justify-center rounded-2xl bg-brand px-5 text-lg font-bold text-bg">
            {ui.home.uz} / <span lang="ru">{ui.home.ru}</span>
          </Link>
        </main>
      </body>
    </html>
  );
}
