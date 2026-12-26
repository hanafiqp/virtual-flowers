"use client";

import { useEffect, useState } from "react";
import Editor from "./Editor";
import FloristFlow from "@/components/florist/FloristFlow";
import { loadForEditAction } from "@/app/actions";
import type { Locale } from "@/lib/bouquet/catalog";
import type { Bouquet } from "@/lib/bouquet/schema";
import { DICTS } from "@/i18n/dict";

// The edit token sits in the URL fragment (#t=...), which browsers never send
// to the server or in Referer headers. Read it here and send it to the action.
// Classic (svg) bouquets keep their original page look; photo bouquets use the florist look.
const CLASSIC_PAGE = "min-h-dvh bg-gradient-to-br from-pink-50 via-white to-violet-50";

export default function EditLoader({ slug, uiLocale, header }: { slug: string; uiLocale: Locale; header: React.ReactNode }) {
  const t = DICTS[uiLocale];
  const [state, setState] = useState<
    { status: "loading" } | { status: "bad"; message: string } | { status: "ok"; b: Bouquet; token: string; hidden: boolean }
  >({ status: "loading" });

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("t") ?? "";
    let alive = true;
    loadForEditAction(slug, token)
      .then((r) => {
        if (!alive) return;
        if (r.ok) setState({ status: "ok", b: r.bouquet, token, hidden: r.hidden });
        else setState({ status: "bad", message: r.error === "auth" ? t.editInvalid : r.error === "rate" ? t.errorRate : t.errorGeneric });
      })
      .catch(() => alive && setState({ status: "bad", message: t.errorGeneric }));
    return () => {
      alive = false;
    };
  }, [slug, t]);

  if (state.status === "loading") return <div className="vf-page">{header}<p className="py-20 text-center text-[var(--vf-muted)]">…</p></div>;
  if (state.status === "bad") return <div className="vf-page">{header}<p className="mx-auto max-w-md px-4 py-20 text-center">{state.message}</p></div>;

  const { b, token, hidden } = state;
  const initial = { style: b.style, locale: b.locale, theme: b.theme, recipient: b.recipient, sender: b.sender, message: b.message, wrap: b.wrap, ribbon: b.ribbon, stems: b.stems };
  return (
    <div className={b.style === "photo" ? "vf-page" : CLASSIC_PAGE}>
    {header}
    {hidden && <p role="status" className="mx-auto max-w-3xl px-4 pb-2 text-center text-sm text-amber-800"><span className="inline-block rounded-xl bg-amber-50 px-3 py-2">{t.hiddenNotice}</span></p>}
    {b.style === "photo" ? (
      <FloristFlow uiLocale={uiLocale} edit={{ slug, token }} initial={initial} />
    ) : (
      <Editor uiLocale={uiLocale} edit={{ slug, token }} initial={initial} />
    )}
    </div>
  );
}
