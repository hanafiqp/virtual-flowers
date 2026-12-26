"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { setLocaleAction } from "@/app/actions";
import type { Locale } from "@/lib/bouquet/catalog";
import { DICTS } from "@/i18n/dict";

export function LangToggle({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const next: Locale = locale === "id" ? "en" : "id";
  return (
    <button
      disabled={pending}
      onClick={() =>
        start(async () => {
          await setLocaleAction(next);
          router.refresh();
        })
      }
      className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-sm text-slate-700 shadow-sm ring-1 ring-black/5 hover:bg-white disabled:opacity-60"
    >
      <Languages className="h-4 w-4" />
      {DICTS[locale].language}
    </button>
  );
}
