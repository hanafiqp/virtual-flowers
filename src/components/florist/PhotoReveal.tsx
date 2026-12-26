"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PhotoBouquet } from "./PhotoBouquet";
import { Report } from "@/components/recipient/Reveal";
import type { Bouquet } from "@/lib/bouquet/schema";
import { DICTS } from "@/i18n/dict";
import { openedAction } from "@/app/actions";

// Recipient view for photo bouquets: a sealed envelope first, then the bouquet
// rises in and the handwritten card follows. Text follows the bouquet's language.
export default function PhotoReveal({ bouquet: b }: { bouquet: Bouquet }) {
  const t = DICTS[b.locale];
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLElement>(null);
  // The envelope button disappears on open: move focus to the card so it is not lost.
  useEffect(() => { if (open) card.current?.focus({ preventScroll: true }); }, [open]);
  const reply = `/create?theme=${b.theme}&to=${encodeURIComponent(b.sender)}&from=${encodeURIComponent(b.recipient)}`;

  if (!open)
    return (
      <main className="vf-page flex flex-col items-center px-4" lang={b.locale}>
        <button
          onClick={() => {
            setOpen(true);
            countOpenOnce(b.slug);
          }}
          className="mt-[28vh] text-center"
        >
          <div className="relative mx-auto mb-4 h-[140px] w-[220px] overflow-hidden rounded-md bg-[#fbf6ec] shadow-[0_18px_30px_-18px_rgba(90,60,40,.5)]">
            <div className="absolute inset-x-0 top-0 h-20 bg-[linear-gradient(160deg,transparent_49.5%,#eee3d3_50%),linear-gradient(200deg,transparent_49.5%,#eee3d3_50%)] bg-[length:50%_100%] bg-[position:left_top,right_top] bg-no-repeat" />
            <div className="absolute left-1/2 top-[62px] h-[34px] w-[34px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#c9574a,#8f2f25)] shadow-[0_2px_3px_rgba(0,0,0,.25)]" />
          </div>
          <p className="text-xl font-extrabold text-[var(--vf-ink)]">{t.envelope(b.recipient)}</p>
          <p className="text-sm text-[var(--vf-muted)]">{t.tapEnvelope}</p>
        </button>
      </main>
    );

  return (
    <main className="vf-page flex flex-col items-center px-4 pb-10" lang={b.locale}>
      <div className="vf-rise mt-6 aspect-[340/460] w-full max-w-[400px]">
        <PhotoBouquet stems={b.stems} wrap={b.wrap} ribbon={b.ribbon} tag={t.tagFor(b.recipient)} className="h-full w-full" title={t.envelope(b.recipient)} />
      </div>
      <article ref={card} tabIndex={-1} className="vf-card vf-rise vf-rise-late w-full max-w-[380px] -rotate-1 outline-none">
        {b.recipient && <div className="vf-hand">{t.dear(b.recipient)}</div>}
        <div className="vf-hand mt-1.5">{b.message}</div>
        {b.sender && <div className="vf-hand mt-1.5 text-right">{t.from(b.sender)}</div>}
      </article>
      <div className="vf-rise vf-rise-late mt-5 grid w-full max-w-[380px] grid-cols-2 gap-2">
        <Link href={reply} className="vf-btn text-center">{t.replyCta}</Link>
        <Link href="/create" className="vf-btn-soft text-center">{t.createOwn}</Link>
      </div>
      <div className="w-full max-w-[380px]">
        <Report slug={b.slug} locale={b.locale} />
        <p className="mt-2 text-center text-xs"><a href="/credits" className="text-[var(--vf-muted)] underline">{t.credits}</a></p>
      </div>
    </main>
  );
}

// One view per browser per bouquet. If storage is blocked we still count.
function countOpenOnce(slug: string) {
  const key = `vf_opened_${slug}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {
    /* storage blocked */
  }
  openedAction(slug).catch(() => {});
}
