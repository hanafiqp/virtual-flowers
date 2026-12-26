import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import EditLoader from "@/components/editor/EditLoader";
import { getLocale } from "@/i18n/server";
import { DICTS } from "@/i18n/dict";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = DICTS[await getLocale()];
  return { title: `${t.editTitle} · ${t.appName}`, robots: { index: false, follow: false } };
}

export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  return (
    <div className="min-h-dvh bg-gradient-to-br from-pink-50 via-white to-violet-50">
      <SiteHeader locale={locale} />
      <EditLoader slug={slug} uiLocale={locale} />
    </div>
  );
}
