import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { cache } from "react";
import { db } from "@/lib/db";
import { countView, getBouquet } from "@/lib/bouquet/repo";
import { DICTS } from "@/i18n/dict";
import Reveal from "@/components/recipient/Reveal";

export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9]{10}$/;
const load = cache(async (slug: string) => (SLUG_RE.test(slug) ? getBouquet(db(), slug) : null));

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const b = await load(slug);
  const t = DICTS[b?.locale ?? "en"];
  const title = b ? t.shareText(b.recipient) : t.appName;
  return {
    title,
    description: b?.sender ? t.from(b.sender) : t.tagline,
    // Personal links: keep them out of search engines.
    robots: { index: false, follow: false },
    openGraph: { title, type: "website" },
  };
}

export default async function BouquetPage({ params }: { params: Params }) {
  const { slug } = await params;
  const b = await load(slug);
  if (!b) notFound();

  // Link previews (WhatsApp, Telegram, …) should not count as views.
  const ua = (await headers()).get("user-agent") ?? "";
  if (!/bot|crawl|spider|preview|whatsapp|telegram|facebookexternalhit|slack|discord/i.test(ua)) {
    await countView(db(), slug).catch(() => {});
  }

  return <Reveal bouquet={b} />;
}
