import type { Metadata } from "next";
import { randomInt } from "node:crypto";
import Editor from "@/components/editor/Editor";
import { SiteHeader } from "@/components/SiteHeader";
import { getLocale } from "@/i18n/server";
import { DICTS } from "@/i18n/dict";
import { surprise } from "@/lib/bouquet/arrange";
import { THEME_IDS, LIMITS, type ThemeId } from "@/lib/bouquet/catalog";
import { makeRng } from "@/lib/rng";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = DICTS[await getLocale()];
  return { title: `${t.ctaCreate} · ${t.appName}`, description: t.tagline };
}

type Search = Promise<{ theme?: string; to?: string; from?: string }>;

export default async function CreatePage({ searchParams }: { searchParams: Search }) {
  const locale = await getLocale();
  const q = await searchParams;
  const theme = THEME_IDS.includes(q.theme as ThemeId) ? (q.theme as ThemeId) : undefined;
  const cut = (s?: string) => (s ?? "").slice(0, LIMITS.name);
  // The seed is picked here so server and browser render the same starting bouquet.
  const initial = surprise(makeRng(randomInt(2 ** 31)), locale, { theme, recipient: cut(q.to), sender: cut(q.from) });

  return (
    <div className="min-h-dvh bg-gradient-to-br from-pink-50 via-white to-violet-50">
      <SiteHeader locale={locale} />
      <Editor uiLocale={locale} initial={initial} />
    </div>
  );
}
