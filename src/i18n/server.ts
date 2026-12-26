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

/** Visitor IP as seen by Vercel (first x-forwarded-for entry). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
