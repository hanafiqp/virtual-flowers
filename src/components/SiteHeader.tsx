import Link from "next/link";
import type { Locale } from "@/lib/bouquet/catalog";
import { LangToggle } from "./LangToggle";

export function SiteHeader({ locale }: { locale: Locale }) {
  return (
    <header className="mx-auto flex w-full max-w-[1100px] items-center justify-between px-4 py-3.5">
      <Link href="/" className="text-lg font-extrabold tracking-tight text-[var(--vf-ink)]">
        virtual<span className="text-[var(--vf-accent)]">·</span>flowers
      </Link>
      <LangToggle locale={locale} />
    </header>
  );
}
