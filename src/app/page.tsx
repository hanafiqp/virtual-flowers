import Link from "next/link";
import { Dices, Flower2, Link2, PenLine } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { BouquetView } from "@/components/bouquet/BouquetView";
import OldKeyForm from "@/components/OldKeyForm";
import { getLocale } from "@/i18n/server";
import { DICTS } from "@/i18n/dict";
import { autoArrange } from "@/lib/bouquet/arrange";
import type { FlowerId } from "@/lib/bouquet/catalog";
import { makeRng } from "@/lib/rng";

export const dynamic = "force-dynamic";

// Fixed bouquet and seed: the hero looks the same on every visit.
const heroPicks: [FlowerId, string][] = [
  ["rose", "#e11d48"], ["peony", "#f9a8d4"], ["rose", "#e11d48"], ["tulip", "#f43f5e"], ["peony", "#f9a8d4"],
  ["rose", "#e11d48"], ["peony", "#f9a8d4"], ["babys-breath", "#ffffff"], ["eucalyptus", "#86a789"],
  ["babys-breath", "#ffffff"], ["eucalyptus", "#86a789"], ["babys-breath", "#ffffff"],
];
const hero = {
  wrap: "cream" as const,
  ribbon: "red" as const,
  stems: autoArrange(heroPicks.map(([flowerId, color]) => ({ flowerId, color })), makeRng(20250817)),
};

export default async function Home() {
  const locale = await getLocale();
  const t = DICTS[locale];
  const steps = [
    { icon: Flower2, text: t.how1 },
    { icon: PenLine, text: t.how2 },
    { icon: Link2, text: t.how3 },
  ];

  return (
    <div className="min-h-dvh bg-gradient-to-br from-pink-50 via-white to-violet-50">
      <SiteHeader locale={locale} />
      <main className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-6 lg:grid-cols-2">
        <section className="text-center lg:text-left">
          <h1 className="text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
            {t.appName} <span className="inline-block">💐</span>
          </h1>
          <p className="mt-4 text-lg text-slate-600">{t.tagline}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link href="/create" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-pink-600 px-6 py-3 font-semibold text-white shadow-lg hover:bg-pink-700">
              <Flower2 className="h-5 w-5" /> {t.ctaCreate}
            </Link>
            <Link href="/create" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 font-semibold text-slate-700 shadow ring-1 ring-black/5 hover:bg-slate-50">
              <Dices className="h-5 w-5" /> {t.ctaSurprise}
            </Link>
          </div>
          <p className="mt-3 text-sm text-slate-500">{t.free}</p>

          <h2 className="mt-12 text-sm font-semibold uppercase tracking-wide text-slate-500">{t.howTitle}</h2>
          <ol className="mt-4 space-y-3 text-left">
            {steps.map(({ icon: Icon, text }, i) => (
              <li key={i} className="flex items-start gap-3 rounded-2xl bg-white/80 p-3 shadow-sm ring-1 ring-black/5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pink-100 text-pink-600"><Icon className="h-4 w-4" /></span>
                <span className="pt-1 text-sm text-slate-700">{text}</span>
              </li>
            ))}
          </ol>
          <OldKeyForm label={t.oldKeyLabel} placeholder={t.oldKeyPlaceholder} button={t.open} />
        </section>

        <section className="mx-auto w-full max-w-[420px]">
          <div className="rounded-[2rem] p-4 shadow-2xl ring-1 ring-black/5" style={{ background: "linear-gradient(135deg,#fff1f2 0%,#fce7f3 50%,#fbcfe8 100%)" }}>
            <BouquetView stems={hero.stems} wrap={hero.wrap} ribbon={hero.ribbon} className="h-auto w-full" title={t.appName} />
          </div>
        </section>
      </main>
    </div>
  );
}
