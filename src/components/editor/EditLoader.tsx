"use client";

import { useEffect, useState } from "react";
import Editor from "./Editor";
import { loadForEditAction } from "@/app/actions";
import type { Locale } from "@/lib/bouquet/catalog";
import type { Bouquet } from "@/lib/bouquet/schema";
import { DICTS } from "@/i18n/dict";

// The edit token sits in the URL fragment (#t=...), which browsers never send
// to the server or in Referer headers. Read it here and send it to the action.
export default function EditLoader({ slug, uiLocale }: { slug: string; uiLocale: Locale }) {
  const t = DICTS[uiLocale];
  const [state, setState] = useState<{ status: "loading" } | { status: "bad" } | { status: "ok"; b: Bouquet; token: string }>({ status: "loading" });

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("t") ?? "";
    let alive = true;
    loadForEditAction(slug, token)
      .then((b) => alive && setState(b ? { status: "ok", b, token } : { status: "bad" }))
      .catch(() => alive && setState({ status: "bad" }));
    return () => {
      alive = false;
    };
  }, [slug]);

  if (state.status === "loading") return <p className="py-20 text-center text-slate-500">…</p>;
  if (state.status === "bad") return <p className="mx-auto max-w-md px-4 py-20 text-center text-slate-600">{t.editInvalid}</p>;

  const { b, token } = state;
  return (
    <Editor
      uiLocale={uiLocale}
      edit={{ slug, token }}
      initial={{ locale: b.locale, theme: b.theme, recipient: b.recipient, sender: b.sender, message: b.message, wrap: b.wrap, ribbon: b.ribbon, stems: b.stems }}
    />
  );
}
