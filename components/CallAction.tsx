import { contacts, ui, type ContactId, type Lang } from "@/content/content";
import { fill } from "@/lib/ariza";
import { CheckBadge } from "./CheckBadge";
import { IconExternal, IconPhone } from "./icons";

const btn =
  "flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl px-5 text-lg font-bold";

export function CallAction({ id, lang }: { id: ContactId; lang: Lang }) {
  const c = contacts[id];
  const badge = <CheckBadge check={c.check} lang={lang} />;

  if (c.tel) {
    return (
      <div className="space-y-2">
        <a href={`tel:${c.tel}`} className={`${btn} bg-call text-bg`}>
          <IconPhone className="size-6 shrink-0" />
          <span>
            {c.label[lang]} — {fill(ui.call[lang], { tel: c.tel })}
          </span>
        </a>
        {badge}
      </div>
    );
  }

  if ("url" in c && c.url) {
    return (
      <div className="space-y-2">
        <a
          href={c.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} border-2 border-brand text-brand`}
        >
          <span>{c.label[lang]}</span>
          <IconExternal className="size-5 shrink-0" />
        </a>
        {badge}
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-2xl bg-call-soft p-4">
      <IconPhone className="mt-0.5 size-6 shrink-0 text-call" />
      <div className="space-y-1">
        <p className="font-bold">{c.label[lang]}</p>
        {"note" in c && c.note ? <p className="text-muted">{c.note[lang]}</p> : null}
        {badge}
      </div>
    </div>
  );
}
