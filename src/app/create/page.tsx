import type { Metadata } from "next";
import FloristFlow from "@/components/florist/FloristFlow";
import { SiteHeader } from "@/components/SiteHeader";
import { getLocale } from "@/i18n/server";
import { DICTS } from "@/i18n/dict";
import { THEME_IDS, type ThemeId } from "@/lib/bouquet/catalog";
import { queryName } from "@/lib/bouquet/query";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = DICTS[await getLocale()];
  return { title: `${t.lCta} · ${t.appName}`, description: t.lSub };
}

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function CreatePage({ searchParams }: { searchParams: Search }) {
  const locale = await getLocale();
  const q = await searchParams;
  const theme = typeof q.theme === "string" && THEME_IDS.includes(q.theme as ThemeId) ? (q.theme as ThemeId) : undefined;
  return (
    <div className="vf-page">
      <SiteHeader locale={locale} />
      <FloristFlow uiLocale={locale} prefill={{ to: queryName(q.to), from: queryName(q.from), theme }} />
    </div>
  );
}
