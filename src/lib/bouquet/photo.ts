import { FLOWERS, PHOTO_LIMITS, type FlowerId } from "./catalog";
import type { Stem } from "./schema";

// Florist flow layout. The photo canvas is 340 x 460; stems store x/y as
// fractions of that box (style "photo" only).
export const PHOTO_W = 340;
export const PHOTO_H = 460;

// Slots in fill order: centre back first, then the sides, then the front row.
// Any number of flowers (3..9) therefore always looks like a tidy dome.
export const SLOTS = [
  { x: 175, y: 122, r: 4 },
  { x: 105, y: 140, r: -10 },
  { x: 250, y: 150, r: 12 },
  { x: 140, y: 222, r: -6 },
  { x: 237, y: 222, r: 8 },
  { x: 178, y: 244, r: 2 },
  { x: 72, y: 206, r: -18 },
  { x: 290, y: 200, r: 18 },
  { x: 205, y: 72, r: 10 },
] as const;

const round4 = (n: number) => Math.round(n * 1e4) / 1e4;

/** Turns the chosen flowers (in the order picked) into stems on the slots. */
export function slotStems(flowerIds: readonly FlowerId[]): Stem[] {
  return flowerIds.slice(0, PHOTO_LIMITS.maxStems).map((flowerId, i) => {
    const s = SLOTS[i];
    return {
      flowerId,
      color: FLOWERS[flowerId].colors[0],
      x: round4(s.x / PHOTO_W),
      y: round4(s.y / PHOTO_H),
      rot: s.r,
      // The two outer side slots are smaller, like flowers further back.
      scale: i === 6 || i === 7 ? 0.78 : 1,
      z: i,
    };
  });
}

/** The flowers of a saved photo bouquet, in their original pick order. */
export function flowersOf(stems: readonly Stem[]): FlowerId[] {
  return [...stems].sort((a, b) => a.z - b.z).map((s) => s.flowerId);
}

/** Text for the little tag: whole characters only, with an ellipsis when cut. */
export function tagText(text: string, max = 18): string {
  // Grapheme clusters, so emoji sequences (ZWJ, flags, skin tones) stay whole.
  const chars = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].map((s) => s.segment);
  return chars.length <= max ? text : chars.slice(0, max).join("").trimEnd() + "…";
}
