import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { PhotoBouquet } from "@/components/florist/PhotoBouquet";
import OldKeyForm from "@/components/OldKeyForm";
import { getLocale } from "@/i18n/server";
import { DICTS } from "@/i18n/dict";
import { slotStems } from "@/lib/bouquet/photo";

export const dynamic = "force-dynamic";

// A fixed bouquet for the front page.
const hero = slotStems(["p-peony-red", "p-rose-cabbage", "p-rose-pink", "p-rose-deep", "p-rose-peach", "p-anemone-red", "p-rose-pink"]);

export default async function Home() {
  const locale = await getLocale();
  const t = DICTS[locale];
  return (
    <div className="vf-page">
      <SiteHeader locale={locale} />
      <main className="mx-auto grid max-w-[1000px] items-center gap-6 px-4 pb-14 pt-2 md:grid-cols-2">
        <section className="order-2 text-center md:order-1 md:text-left">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">{t.lTitle}</h1>
          <p className="mt-3 text-[var(--vf-muted)]">{t.lSub}</p>
          <div className="mt-6">
            <Link href="/create" className="vf-btn inline-block">{t.lCta}</Link>
          </div>
          <div className="mx-auto mt-10 max-w-sm md:mx-0">
            <OldKeyForm label={t.oldKeyLabel} placeholder={t.oldKeyPlaceholder} button={t.open} />
          </div>
        </section>
        <section className="order-1 mx-auto aspect-[340/460] w-full max-w-[380px] md:order-2">
          <PhotoBouquet stems={hero} wrap="kraft" ribbon="satin-red" tag={t.tagFor("")} className="h-full w-full" title={t.appName} />
        </section>
      </main>
      <footer className="pb-6 text-center text-xs"><a href="/credits" className="text-[var(--vf-muted)] underline">{t.credits}</a></footer>
    </div>
  );
}
