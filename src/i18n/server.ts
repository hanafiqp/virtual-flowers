import "server-only";
import { cookies, headers } from "next/headers";
import type { Locale } from "@/lib/bouquet/catalog";
import { LOCALE_COOKIE } from "./dict";

/** Interface language: saved choice, else the browser's language, else English. */
export async function getLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (saved === "id" || saved === "en") return saved;
  const accept = (await headers()).get("accept-language") ?? "";
  return /^\s*(id|ms)\b/i.test(accept) ? "id" : "en";
}

/**
 * Visitor IP. On Vercel the platform overwrites x-forwarded-for, so the first
 * entry is trustworthy there. On other hosts a client can set this header:
 * put a proxy in front that overwrites it before relying on rate limits.
 */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
