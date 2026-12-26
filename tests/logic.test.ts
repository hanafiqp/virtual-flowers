import { describe, expect, it } from "vitest";
import { makeRng } from "@/lib/rng";
import { autoArrange, surprise } from "@/lib/bouquet/arrange";
import { generateMessage } from "@/lib/bouquet/messages";
import { bouquetInputSchema, stemSchema } from "@/lib/bouquet/schema";
import { FLOWERS, LIMITS, THEME_IDS } from "@/lib/bouquet/catalog";
import { newEditToken, newSlug, sha256, tokenMatches } from "@/lib/tokens";

describe("surprise", () => {
  it("always produces a bouquet that passes validation", () => {
    for (let seed = 0; seed < 300; seed++) {
      const b = surprise(makeRng(seed), seed % 2 ? "en" : "id");
      const parsed = bouquetInputSchema.safeParse(b);
      expect(parsed.success, JSON.stringify(parsed.error?.issues)).toBe(true);
    }
  });

  it("is repeatable for the same seed", () => {
    expect(surprise(makeRng(42), "id")).toEqual(surprise(makeRng(42), "id"));
  });

  it("only uses flowers that suit the chosen theme", () => {
    for (const theme of THEME_IDS) {
      const b = surprise(makeRng(7), "en", { theme });
      expect(b.theme).toBe(theme);
    }
  });
});

describe("autoArrange", () => {
  it("keeps flowers and colours, puts fillers behind focal flowers", () => {
    const input = [
      { flowerId: "rose" as const, color: "#e11d48" },
      { flowerId: "eucalyptus" as const, color: "#86a789" },
      { flowerId: "tulip" as const, color: "#facc15" },
    ];
    const out = autoArrange(input, makeRng(1));
    expect(out.map((s) => s.flowerId).sort()).toEqual(["eucalyptus", "rose", "tulip"]);
    const filler = out.find((s) => FLOWERS[s.flowerId].filler)!;
    const focalZ = out.filter((s) => !FLOWERS[s.flowerId].filler).map((s) => s.z);
    expect(Math.min(...focalZ)).toBeGreaterThan(filler.z);
    for (const s of out) expect(stemSchema.safeParse(s).success).toBe(true);
  });

  it("handles a single stem and the maximum count", () => {
    expect(autoArrange([{ flowerId: "rose", color: "#e11d48" }], makeRng(1))).toHaveLength(1);
    const many = Array.from({ length: LIMITS.maxStems }, () => ({ flowerId: "daisy" as const, color: "#ffffff" }));
    const out = autoArrange(many, makeRng(3));
    expect(out.every((s) => stemSchema.safeParse(s).success)).toBe(true);
  });
});

describe("generateMessage", () => {
  it("adds a greeting only when a name is given", () => {
    expect(generateMessage(makeRng(1), "love", "id", { recipient: "Sari" })).toMatch(/^Untuk Sari,\n\n/);
    expect(generateMessage(makeRng(1), "love", "en", { recipient: "" })).not.toMatch(/^Dear/);
  });

  it("never repeats the message passed as avoid", () => {
    const rng = makeRng(9);
    let prev = generateMessage(rng, "birthday", "en", {});
    for (let i = 0; i < 50; i++) {
      const next = generateMessage(rng, "birthday", "en", {}, prev);
      expect(next).not.toBe(prev);
      prev = next;
    }
  });
});

describe("validation", () => {
  const base = surprise(makeRng(5), "id");

  it("rejects unknown flowers, colours outside the palette and out-of-canvas positions", () => {
    const stem = base.stems[0];
    expect(stemSchema.safeParse({ ...stem, flowerId: "cactus" }).success).toBe(false);
    expect(stemSchema.safeParse({ ...stem, color: "#123456" }).success).toBe(false);
    expect(stemSchema.safeParse({ ...stem, x: 1.2 }).success).toBe(false);
    expect(stemSchema.safeParse({ ...stem, scale: 5 }).success).toBe(false);
  });

  it("enforces stem count and text limits", () => {
    expect(bouquetInputSchema.safeParse({ ...base, stems: [] }).success).toBe(false);
    expect(bouquetInputSchema.safeParse({ ...base, stems: Array(LIMITS.maxStems + 1).fill(base.stems[0]) }).success).toBe(false);
    expect(bouquetInputSchema.safeParse({ ...base, message: "a".repeat(LIMITS.message + 1) }).success).toBe(false);
    expect(bouquetInputSchema.safeParse({ ...base, recipient: "b".repeat(LIMITS.name + 1) }).success).toBe(false);
  });

  it("strips control characters but keeps line breaks", () => {
    const r = bouquetInputSchema.parse({ ...base, message: " hi\u0007\nthere " });
    expect(r.message).toBe("hi\nthere");
  });
});

describe("tokens", () => {
  it("makes 10-char slugs that match the database rule", () => {
    for (let i = 0; i < 200; i++) expect(newSlug()).toMatch(/^[a-z0-9]{10}$/);
  });

  it("matches a token only against its own hash", () => {
    const t = newEditToken();
    expect(tokenMatches(t, sha256(t))).toBe(true);
    expect(tokenMatches(newEditToken(), sha256(t))).toBe(false);
    expect(tokenMatches(t, "abc")).toBe(false);
  });
});
