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

describe("review fixes (florist flow)", () => {
  it("photo bouquets need a recipient and a message on the server too", async () => {
    expect(bouquetInputSchema.safeParse({ ...photo(), recipient: "" }).success).toBe(false);
    expect(bouquetInputSchema.safeParse({ ...photo(), message: "   " }).success).toBe(false);
  });

  it("tag text keeps whole characters and marks cut names", async () => {
    const { tagText } = await import("@/lib/bouquet/photo");
    expect(tagText("untuk Sari")).toBe("untuk Sari");
    expect(tagText("for Alexandra Maximiliana")).toBe("for Alexandra Maxi…");
    expect(tagText("untuk 👩‍❤️‍👨👩‍❤️‍👨👩‍❤️‍👨👩‍❤️‍👨").endsWith("\uD83D")).toBe(false);
  });

  it("every photo asset has a credit with a licence link", async () => {
    const { PHOTO_CREDITS } = await import("@/lib/credits");
    const fs = await import("node:fs");
    const files = fs.readdirSync("public/flowers").filter((f) => f.endsWith(".webp"));
    for (const f of files) {
      const c = PHOTO_CREDITS.find((x) => x.files.includes(f));
      expect(c, f).toBeTruthy();
      expect(c!.licenceUrl).toMatch(/^https:\/\/(creativecommons\.org|commons\.wikimedia\.org)/);
      expect(c!.author).not.toMatch(/<|see source|@/);
    }
  });
});

describe("second review fixes", () => {
  it("tag text never splits an emoji sequence", async () => {
    const { tagText } = await import("@/lib/bouquet/photo");
    const couple = "👩‍❤️‍👨";
    const out = tagText(`for Ana ${couple}${couple}${couple}`, 10);
    const graphemes = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(out.replace(/…$/, ""))].map((s) => s.segment);
    for (const g of graphemes) if (/\p{Extended_Pictographic}/u.test(g)) expect(g).toBe(couple);
  });

  it("the browser uses the same cleanup as the server for required fields", async () => {
    const { visibleText } = await import("@/lib/bouquet/schema");
    expect(visibleText("​ ‎")).toBe("");
    expect(visibleText("  Sari​ ")).toBe("Sari");
  });
});
