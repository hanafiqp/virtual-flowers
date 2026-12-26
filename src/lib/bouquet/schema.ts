import { z } from "zod";
import {
  FLOWERS,
  FLOWER_IDS,
  LIMITS,
  LOCALES,
  RIBBON_IDS,
  THEME_IDS,
  WRAP_IDS,
} from "./catalog";

// Strip control characters (keep newline), bidirectional overrides and
// invisible characters (used to disguise text, e.g. in link previews), then trim. Text is always rendered
// as plain text by React, so this is about tidiness, not HTML safety.
const cleanText = (max: number) =>
  z
    .string()
    .transform((s) => s.replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u061c\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, "").trim())
    .pipe(z.string().max(max));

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

export const bouquetInputSchema = z.object({
  locale: z.enum(LOCALES),
  theme: z.enum(THEME_IDS),
  recipient: cleanText(LIMITS.name),
  sender: cleanText(LIMITS.name),
  message: cleanText(LIMITS.message),
  wrap: z.enum(WRAP_IDS),
  ribbon: z.enum(RIBBON_IDS),
  stems: z.array(stemSchema).min(LIMITS.minStems).max(LIMITS.maxStems),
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
