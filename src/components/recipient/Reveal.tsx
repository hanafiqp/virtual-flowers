"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Flag, Gift, Reply, Flower2 } from "lucide-react";
import { BouquetView } from "@/components/bouquet/BouquetView";
import { THEMES, LIMITS } from "@/lib/bouquet/catalog";
import type { Bouquet } from "@/lib/bouquet/schema";
import { DICTS } from "@/i18n/dict";
import { openedAction, reportAction } from "@/app/actions";

// Recipient view: a wrapped gift first, then the bouquet grows in and the
// card appears. UI text follows the bouquet's message language.
export default function Reveal({ bouquet: b }: { bouquet: Bouquet }) {
  const t = DICTS[b.locale];
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const theme = THEMES[b.theme];
  const reply = `/create?theme=${b.theme}&to=${encodeURIComponent(b.sender)}&from=${encodeURIComponent(b.recipient)}`;

  return (
    <main className="relative min-h-dvh overflow-hidden" style={{ background: theme.background }} lang={b.locale}>
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.button
            key="gift"
            onClick={() => {
              setOpen(true);
              countOpenOnce(b.slug);
            }}
            className="flex min-h-dvh w-full flex-col items-center justify-center gap-6 px-6 text-center"
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.4 }}
          >
            <motion.div
              className="flex h-40 w-40 items-center justify-center rounded-[2rem] bg-white/80 shadow-2xl ring-1 ring-black/5"
              animate={reduce ? undefined : { rotate: [0, -4, 4, -2, 0], y: [0, -6, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.8 }}
            >
              <Gift className="h-20 w-20 text-pink-500" strokeWidth={1.5} />
            </motion.div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{t.aGiftFor(b.recipient)}</p>
              <p className="mt-2 text-slate-600">{theme.emoji} {t.tapToOpen}</p>
            </div>
          </motion.button>
        ) : (
          <motion.div key="bouquet" className="mx-auto flex min-h-dvh max-w-5xl flex-col items-center gap-6 px-4 py-8 lg:flex-row lg:items-center lg:justify-center lg:gap-12"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="w-full max-w-[420px]">
              <BouquetView
                stems={b.stems}
                wrap={b.wrap}
                ribbon={b.ribbon}
                className="h-auto w-full drop-shadow-xl"
                title={t.shareText(b.recipient)}
                wrapHead={(node, i, s) =>
                  reduce ? node : (
                    <motion.g
                      initial={{ opacity: 0, scale: 0.2 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + i * 0.07, type: "spring", stiffness: 160, damping: 14 }}
                      style={{ transformOrigin: `${s.x * 300}px ${s.y * 400}px`, transformBox: "view-box" }}
                    >
                      {node}
                    </motion.g>
                  )
                }
              />
            </div>

            <motion.div
              className="w-full max-w-md"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.5 + b.stems.length * 0.07, duration: 0.5 }}
            >
              <article className="rounded-3xl bg-white/90 p-6 shadow-xl ring-1 ring-black/5 backdrop-blur">
                <p className="whitespace-pre-line break-words font-handwriting text-xl leading-relaxed text-slate-800">
                  {b.message || theme.emoji}
                </p>
                {b.sender && <p className="mt-4 text-right font-handwriting text-lg text-slate-600">{t.from(b.sender)}</p>}
              </article>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Link href={reply} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-pink-600 px-4 py-3 font-semibold text-white shadow hover:bg-pink-700">
                  <Reply className="h-4 w-4" /> {t.replyCta}
                </Link>
                <Link href="/create" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-semibold text-slate-700 shadow ring-1 ring-black/5 hover:bg-slate-50">
                  <Flower2 className="h-4 w-4" /> {t.createOwn}
                </Link>
              </div>
              <Report slug={b.slug} locale={b.locale} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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

export function Report({ slug, locale }: { slug: string; locale: Bouquet["locale"] }) {
  const t = DICTS[locale];
  const [state, setState] = useState<"closed" | "open" | "sending" | "done" | "failed">("closed");
  const [reason, setReason] = useState("");

  if (state === "done") return <p className="mt-4 text-center text-xs text-slate-500">{t.reportThanks}</p>;
  if (state === "closed")
    return (
      <p className="mt-4 text-center text-xs text-slate-500">
        {t.disclaimer}{" "}
        <button onClick={() => setState("open")} className="inline-flex items-center gap-1 underline hover:text-slate-700">
          <Flag className="h-3 w-3" /> {t.report}
        </button>
      </p>
    );
  return (
    <form
      className="mt-4 rounded-2xl bg-white/90 p-4 shadow ring-1 ring-black/5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!reason.trim()) return;
        setState("sending");
        const r = await reportAction({ slug, reason }).catch(() => null);
        setState(r?.ok ? "done" : "failed");
      }}
    >
      <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="report-reason">{t.reportTitle}</label>
      <textarea id="report-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={LIMITS.reportReason} rows={3}
        placeholder={t.reportPh} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
      {state === "failed" && <p role="alert" className="mt-2 text-sm text-rose-600">{t.reportFailed}</p>}
      <div className="mt-2 flex justify-end gap-2">
        <button type="button" onClick={() => setState("closed")} className="rounded-xl px-3 py-1.5 text-sm text-slate-600">{t.cancel}</button>
        <button disabled={state === "sending" || !reason.trim()} className="rounded-xl bg-slate-800 px-3 py-1.5 text-sm text-white disabled:opacity-50">{t.reportSend}</button>
      </div>
    </form>
  );
}
