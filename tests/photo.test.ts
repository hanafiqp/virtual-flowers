import { describe, expect, it } from "vitest";
import { bouquetInputSchema } from "@/lib/bouquet/schema";
import { slotStems, flowersOf, SLOTS } from "@/lib/bouquet/photo";
import { PHOTO_FLOWER_IDS, SVG_FLOWER_IDS, FLOWER_IDS, FLOWERS } from "@/lib/bouquet/catalog";
import { surprise } from "@/lib/bouquet/arrange";
import { makeRng } from "@/lib/rng";

const photo = (flowers = ["p-rose-deep", "p-peony-red", "p-rose-pink"] as const) => ({
  style: "photo" as const, locale: "id" as const, theme: "love" as const,
  recipient: "Sari", sender: "Budi", message: "Halo", wrap: "kraft" as const, ribbon: "satin-red" as const,
  stems: slotStems([...flowers]),
});

describe("photo bouquets", () => {
  it("accept photo flowers, photo wraps and photo ribbons", () => {
    expect(bouquetInputSchema.safeParse(photo()).success).toBe(true);
    expect(bouquetInputSchema.safeParse({ ...photo(), wrap: "tissue" }).success).toBe(true);
    expect(bouquetInputSchema.safeParse({ ...photo(), wrap: "kraft-dark", ribbon: "satin-cream" }).success).toBe(true);
  });

  it("reject mixing parts from the other style", () => {
    expect(bouquetInputSchema.safeParse({ ...photo(), ribbon: "red" }).success).toBe(false);
    expect(bouquetInputSchema.safeParse({ ...photo(), wrap: "blush" }).success).toBe(false);
    const svg = surprise(makeRng(1), "id");
    expect(bouquetInputSchema.safeParse({ ...svg, ribbon: "satin-red" }).success).toBe(false);
    expect(bouquetInputSchema.safeParse({ ...svg, wrap: "tissue" }).success).toBe(false);
    expect(bouquetInputSchema.safeParse({ ...svg, stems: [...svg.stems.slice(1), slotStems(["p-dahlia"])[0]] }).success).toBe(false);
  });

  it("need 3 to 9 flowers", () => {
    expect(bouquetInputSchema.safeParse({ ...photo(), stems: slotStems(["p-rose-deep", "p-dahlia"]) }).success).toBe(false);
    const nine = Array.from({ length: 9 }, (_, i) => PHOTO_FLOWER_IDS[i % PHOTO_FLOWER_IDS.length]);
    expect(bouquetInputSchema.safeParse({ ...photo(), stems: slotStems(nine) }).success).toBe(true);
  });

  it("old bouquets without a style still parse as svg", () => {
    const svg = surprise(makeRng(2), "en");
    const withoutStyle: Record<string, unknown> = { ...svg };
    delete withoutStyle.style;
    const r = bouquetInputSchema.parse(withoutStyle);
    expect(r.style).toBe("svg");
  });

  it("slots keep pick order and round-trip back to the same flowers", () => {
    const picked = ["p-aster-yellow", "p-rose-pink", "p-lily-orange", "p-dahlia"] as const;
    const stems = slotStems([...picked]);
    expect(stems).toHaveLength(4);
    expect(flowersOf(stems)).toEqual(picked);
    expect(slotStems(Array(20).fill("p-dahlia"))).toHaveLength(SLOTS.length);
  });

  it("catalog: every ID is either photo or drawn, and photo ones have an image", () => {
    expect(PHOTO_FLOWER_IDS.length + SVG_FLOWER_IDS.length).toBe(FLOWER_IDS.length);
    for (const id of PHOTO_FLOWER_IDS) expect(FLOWERS[id].photo!.src).toMatch(/^\/flowers\/[a-z-]+\.webp$/);
  });
});
