import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { getLocale } from "@/i18n/server";
import { DICTS } from "@/i18n/dict";
import { PHOTO_CREDITS } from "@/lib/credits";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = DICTS[await getLocale()];
  return { title: `${t.credits} · ${t.appName}` };
}

export default async function CreditsPage() {
  const locale = await getLocale();
  const t = DICTS[locale];
  return (
    <div className="vf-page">
      <SiteHeader locale={locale} />
      <main className="mx-auto max-w-[760px] px-4 pb-16">
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">{t.credits}</h1>
        <p className="mt-2 text-[var(--vf-muted)]">{t.creditsIntro}</p>
        <ul className="mt-6 space-y-3">
          {PHOTO_CREDITS.map((c) => (
            <li key={c.files.join()} className="rounded-2xl bg-[var(--vf-panel)] p-4 text-sm leading-relaxed">
              <a href={c.source} className="font-bold underline" target="_blank" rel="noopener noreferrer">{c.title}</a>
              {" · "}{c.author}{" · "}
              <a href={c.licenceUrl} className="underline" target="_blank" rel="noopener noreferrer">{c.licence}</a>
              <div className="text-[var(--vf-muted)]">{c.changes} · {c.files.join(", ")}</div>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-[var(--vf-muted)]">{t.creditsShareAlike}</p>
      </main>
    </div>
  );
}
