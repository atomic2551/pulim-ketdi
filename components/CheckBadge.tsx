import { ui, type Check, type Lang } from "@/content/content";

/** Tasdiqlanmagan raqam yoki tartib yonida ko'rinadigan belgi. */
export function CheckBadge({ check, lang }: { check?: Check; lang: Lang }) {
  if (!check || check.status !== "TEKSHIRILSIN") return null;
  return (
    <span className="inline-flex items-center rounded-md bg-warn-bg px-2 py-0.5 text-sm font-bold tracking-wide text-warn-ink">
      {ui.needsCheck[lang]}
      <span className="sr-only">. {ui.needsCheckHint[lang]}</span>
    </span>
  );
}
