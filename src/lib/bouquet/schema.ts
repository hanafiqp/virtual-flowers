import { z } from "zod";
import {
  FLOWERS,
  FLOWER_IDS,
  LIMITS,
  LOCALES,
  PHOTO_LIMITS,
  PHOTO_WRAP_IDS,
  RIBBONS,
  RIBBON_IDS,
  STYLES,
  THEME_IDS,
  WRAPS,
  WRAP_IDS,
} from "./catalog";

// Strip control characters (keep newline), bidirectional overrides and
// invisible characters (used to disguise text, e.g. in link previews), then trim. Text is always rendered
// as plain text by React, so this is about tidiness, not HTML safety.
/** What the server keeps of a text field. The browser uses it too, so both agree on "empty". */
export const visibleText = (s: string) =>
  s.replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u061c\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, "").trim();

const cleanText = (max: number) => z.string().transform(visibleText).pipe(z.string().max(max));

// "|| 0" turns -0 into 0 so saved JSON is stable.
const round = (n: number, places = 4) => Math.round(n * 10 ** places) / 10 ** places || 0;

export const stemSchema = z
  .object({
    flowerId: z.enum(FLOWER_IDS),
    color: z.string().regex(/^#[0-9a-f]{6}$/),
    x: z.number().min(0).max(1).transform((n) => round(n)),
    y: z.number().min(0).max(1).transform((n) => round(n)),
    rot: z.number().min(-180).max(180).transform((n) => round(n, 1)),
    scale: z.number().min(0.5).max(1.6).transform((n) => round(n, 3)),
    z: z.number().int().min(0).max(999),
  })
  .refine((s) => FLOWERS[s.flowerId].colors.includes(s.color), {
    message: "color not allowed for this flower",
    path: ["color"],
  });

export type Stem = z.infer<typeof stemSchema>;

export const bouquetInputSchema = z
  .object({
    // "svg": classic drawn bouquet. "photo": florist flow with cut-out photos.
    // Missing means "svg", so bouquets and clients from before this field keep working.
    style: z.enum(STYLES).default("svg"),
    locale: z.enum(LOCALES),
    theme: z.enum(THEME_IDS),
    recipient: cleanText(LIMITS.name),
    sender: cleanText(LIMITS.name),
    message: cleanText(LIMITS.message),
    wrap: z.enum(WRAP_IDS),
    ribbon: z.enum(RIBBON_IDS),
    stems: z.array(stemSchema).min(LIMITS.minStems).max(LIMITS.maxStems),
  })
  .superRefine((b, ctx) => {
    // Each style only uses its own parts, so each renderer always knows what it draws.
    const photo = b.style === "photo";
    if (b.stems.some((s) => !!FLOWERS[s.flowerId].photo !== photo))
      ctx.addIssue({ code: "custom", path: ["stems"], message: "flower does not match style" });
    if (photo ? !(PHOTO_WRAP_IDS as readonly string[]).includes(b.wrap) : !!WRAPS[b.wrap].photo)
      ctx.addIssue({ code: "custom", path: ["wrap"], message: "wrap does not match style" });
    if (!!RIBBONS[b.ribbon].photo !== photo)
      ctx.addIssue({ code: "custom", path: ["ribbon"], message: "ribbon does not match style" });
    if (photo && (!b.recipient || !b.message))
      ctx.addIssue({ code: "custom", path: ["message"], message: "photo bouquet needs a recipient and a message" });
    if (photo && (b.stems.length < PHOTO_LIMITS.minStems || b.stems.length > PHOTO_LIMITS.maxStems))
      ctx.addIssue({ code: "custom", path: ["stems"], message: "photo bouquet needs 3-9 flowers" });
  });

export type BouquetInput = z.input<typeof bouquetInputSchema>;
export type BouquetData = z.output<typeof bouquetInputSchema>;

export interface Bouquet extends BouquetData {
  slug: string;
  views: number;
  createdAt: string;
}

export const reportSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]{10}$/),
  reason: cleanText(LIMITS.reportReason).pipe(z.string().min(1)),
});
