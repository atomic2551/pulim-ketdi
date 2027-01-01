import type { Metadata } from "next";
import "../globals.css";
import { ui } from "@/content/content";
import { SwRegister } from "@/components/SwRegister";
import { baseMeta } from "@/lib/meta";

export { viewport } from "@/lib/meta";

export const metadata: Metadata = {
  ...baseMeta,
  title: ui.appName.uz,
  description: ui.appDescription.uz,
};

export default function ChooserLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <body className="min-h-dvh font-sans antialiased">
        <div className="mx-auto max-w-xl px-4 pb-10">{children}</div>
        <SwRegister />
      </body>
    </html>
  );
}
