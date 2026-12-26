"use server";

import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { ipHash } from "@/lib/tokens";
import { clientIp } from "@/i18n/server";
import { LOCALE_COOKIE } from "@/i18n/dict";
import { bouquetInputSchema, reportSchema, type Bouquet } from "@/lib/bouquet/schema";
import {
  countView,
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

// Per visitor (hashed IP bucket), per 10 minutes.
const LIMITS = { create: 10, update: 40, report: 5, edit: 30, view: 60 } as const;
const WINDOW = 600;
// Per IPv6 /48 (one home/office network holds many /64s), per 10 minutes.
const CREATES_PER_NETWORK = 30;
// Across all visitors, per hour: protects the free database from scripted floods.
const GLOBAL_CREATES_PER_HOUR = 500;

const isStr = (v: unknown): v is string => typeof v === "string";

async function allowed(action: keyof typeof LIMITS): Promise<boolean> {
  const key = `${action}:${ipHash(await clientIp())}`;
  return hitRateLimit(db(), key, LIMITS[action], WINDOW);
}

export async function createBouquetAction(input: unknown): Promise<SaveResult> {
  const parsed = bouquetInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    if (!(await allowed("create"))) return { ok: false, error: "rate" };
    const net = `create48:${ipHash(await clientIp(), 48)}`;
    if (!(await hitRateLimit(db(), net, CREATES_PER_NETWORK, WINDOW))) return { ok: false, error: "rate" };
    if (!(await hitRateLimit(db(), "create:global", GLOBAL_CREATES_PER_HOUR, 3600))) return { ok: false, error: "rate" };
    const { slug, editToken } = await createBouquet(db(), parsed.data);
    return { ok: true, slug, editToken };
  } catch (e) {
    console.error("createBouquetAction", e);
    return { ok: false, error: "server" };
  }
}

export async function updateBouquetAction(slug: unknown, token: unknown, input: unknown): Promise<SaveResult> {
  if (!isStr(slug) || !isStr(token) || !SLUG_RE.test(slug) || !TOKEN_RE.test(token)) return { ok: false, error: "auth" };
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

export type LoadResult =
  | { ok: true; bouquet: Bouquet; hidden: boolean }
  | { ok: false; error: "auth" | "rate" | "server" };

/** The edit token travels in the URL fragment, so the page sends it here. */
export async function loadForEditAction(slug: unknown, token: unknown): Promise<LoadResult> {
  if (!isStr(slug) || !isStr(token) || !SLUG_RE.test(slug) || !TOKEN_RE.test(token)) return { ok: false, error: "auth" };
  try {
    if (!(await allowed("edit"))) return { ok: false, error: "rate" };
    const r = await getBouquetForEdit(db(), slug, token);
    return r ? { ok: true, bouquet: r.bouquet, hidden: r.hidden } : { ok: false, error: "auth" };
  } catch (e) {
    console.error("loadForEditAction", e);
    return { ok: false, error: "server" };
  }
}

/** Called once when the recipient opens the gift (the browser remembers it). */
export async function openedAction(slug: unknown): Promise<void> {
  if (!isStr(slug) || !SLUG_RE.test(slug)) return;
  try {
    if (await allowed("view")) await countView(db(), slug);
  } catch (e) {
    console.error("openedAction", e);
  }
}

export async function reportAction(input: unknown): Promise<{ ok: boolean }> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  try {
    const ip = ipHash(await clientIp());
    if (!(await hitRateLimit(db(), `report:${ip}`, LIMITS.report, WINDOW))) return { ok: false };
    // Reporters are counted per IPv6 /48, so one network cannot hide a bouquet alone.
    const r = await reportBouquet(db(), parsed.data.slug, parsed.data.reason, ipHash(await clientIp(), 48));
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
