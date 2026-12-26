"use server";

import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { ipHash } from "@/lib/tokens";
import { clientIp } from "@/i18n/server";
import { LOCALE_COOKIE } from "@/i18n/dict";
import { bouquetInputSchema, reportSchema, type Bouquet } from "@/lib/bouquet/schema";
import {
  createBouquet,
  getBouquetForEdit,
  hitRateLimit,
  reportBouquet,
  updateBouquet,
} from "@/lib/bouquet/repo";

export type SaveResult =
  | { ok: true; slug: string; editToken?: string }
  | { ok: false; error: "invalid" | "rate" | "auth" | "server" };

const SLUG_RE = /^[a-z0-9]{10}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

// Per visitor (hashed IP), per 10 minutes.
const LIMITS = { create: 10, update: 40, report: 5, edit: 30 } as const;
const WINDOW = 600;

async function allowed(action: keyof typeof LIMITS): Promise<boolean> {
  const key = `${action}:${ipHash(await clientIp())}`;
  return hitRateLimit(db(), key, LIMITS[action], WINDOW);
}

export async function createBouquetAction(input: unknown): Promise<SaveResult> {
  const parsed = bouquetInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    if (!(await allowed("create"))) return { ok: false, error: "rate" };
    const { slug, editToken } = await createBouquet(db(), parsed.data);
    return { ok: true, slug, editToken };
  } catch (e) {
    console.error("createBouquetAction", e);
    return { ok: false, error: "server" };
  }
}

export async function updateBouquetAction(slug: string, token: string, input: unknown): Promise<SaveResult> {
  if (!SLUG_RE.test(slug) || !TOKEN_RE.test(token)) return { ok: false, error: "auth" };
  const parsed = bouquetInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    if (!(await allowed("update"))) return { ok: false, error: "rate" };
    const ok = await updateBouquet(db(), slug, token, parsed.data);
    return ok ? { ok: true, slug } : { ok: false, error: "auth" };
  } catch (e) {
    console.error("updateBouquetAction", e);
    return { ok: false, error: "server" };
  }
}

/** The edit token travels in the URL fragment, so the page sends it here. */
export async function loadForEditAction(slug: string, token: string): Promise<Bouquet | null> {
  if (!SLUG_RE.test(slug) || !TOKEN_RE.test(token)) return null;
  if (!(await allowed("edit"))) return null;
  return getBouquetForEdit(db(), slug, token);
}

export async function reportAction(input: unknown): Promise<{ ok: boolean }> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  try {
    const ip = ipHash(await clientIp());
    if (!(await hitRateLimit(db(), `report:${ip}`, LIMITS.report, WINDOW))) return { ok: false };
    const r = await reportBouquet(db(), parsed.data.slug, parsed.data.reason, ip);
    return { ok: r === "ok" };
  } catch (e) {
    console.error("reportAction", e);
    return { ok: false };
  }
}

export async function setLocaleAction(locale: string): Promise<void> {
  if (locale !== "id" && locale !== "en") return;
  (await cookies()).set(LOCALE_COOKIE, locale, { maxAge: 60 * 60 * 24 * 365, sameSite: "lax", path: "/" });
}
