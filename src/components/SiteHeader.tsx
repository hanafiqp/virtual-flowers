import Link from "next/link";
import { Flower2 } from "lucide-react";
import type { Locale } from "@/lib/bouquet/catalog";
import { DICTS } from "@/i18n/dict";
import { LangToggle } from "./LangToggle";

export function SiteHeader({ locale }: { locale: Locale }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
      <Link href="/" className="inline-flex items-center gap-2 font-semibold text-slate-800">
        <Flower2 className="h-6 w-6 text-pink-500" />
        {DICTS[locale].appName}
      </Link>
      <LangToggle locale={locale} />
    </header>
  );
}
