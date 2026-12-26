import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { makeRng } from "@/lib/rng";
import { surprise } from "@/lib/bouquet/arrange";
import {
  REPORTS_TO_HIDE,
  countView,
  createBouquet,
  getBouquet,
  getBouquetForEdit,
  hitRateLimit,
  reportBouquet,
  updateBouquet,
} from "@/lib/bouquet/repo";
import { bouquetInputSchema } from "@/lib/bouquet/schema";

// Runs against a throwaway local database, never DATABASE_URL.
const url = process.env.TEST_DATABASE_URL ?? "postgres://localhost:5432/virtual_flowers_test";
const sql = postgres(url, { max: 2, onnotice: () => {} });
const data = () => bouquetInputSchema.parse(surprise(makeRng(11), "id", { recipient: "Sari", sender: "Budi" }));

beforeAll(async () => {
  const [{ db }] = await sql`SELECT current_database() AS db`;
  if (!String(db).endsWith("_test")) throw new Error(`refusing to run on ${db}`);
});
beforeEach(async () => {
  await sql`TRUNCATE bouquets, reports, rate_limits RESTART IDENTITY CASCADE`;
});
afterAll(() => sql.end());

describe("bouquet repo", () => {
  it("creates and reads back the same bouquet, storing only the token hash", async () => {
    const d = data();
    const { slug, editToken } = await createBouquet(sql, d);
    const b = await getBouquet(sql, slug);
    expect(b).toMatchObject({ ...d, slug, views: 0 });
    const [row] = await sql`SELECT edit_token_hash FROM bouquets WHERE slug = ${slug}`;
    expect(row.edit_token_hash).not.toContain(editToken);
    expect(row.edit_token_hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("edits only with the right token", async () => {
    const { slug, editToken } = await createBouquet(sql, data());
    const changed = { ...data(), message: "baru" };
    expect(await getBouquetForEdit(sql, slug, "wrong")).toBeNull();
    expect(await updateBouquet(sql, slug, "wrong", changed)).toBe(false);
    expect((await getBouquet(sql, slug))!.message).not.toBe("baru");
    expect(await getBouquetForEdit(sql, slug, editToken)).toMatchObject({ hidden: false });
    expect(await updateBouquet(sql, slug, editToken, changed)).toBe(true);
    expect((await getBouquet(sql, slug))!.message).toBe("baru");
  });

  it("stores and returns the style of photo bouquets", async () => {
    const { slotStems } = await import("@/lib/bouquet/photo");
    const d = bouquetInputSchema.parse({ style: "photo", locale: "id", theme: "love", recipient: "Sari", sender: "Budi", message: "Halo",
      wrap: "tissue", ribbon: "satin-pink", stems: slotStems(["p-rose-deep", "p-peony-red", "p-rose-pink"]) });
    const { slug, editToken } = await createBouquet(sql, d);
    expect((await getBouquet(sql, slug))!).toMatchObject({ style: "photo", wrap: "tissue", ribbon: "satin-pink" });
    expect((await getBouquetForEdit(sql, slug, editToken))!.bouquet.style).toBe("photo");
  });

  it("counts views", async () => {
    const { slug } = await createBouquet(sql, data());
    await countView(sql, slug);
    await countView(sql, slug);
    expect((await getBouquet(sql, slug))!.views).toBe(2);
  });

  it("hides a bouquet after enough different visitors report it, ignoring repeats", async () => {
    const { slug, editToken } = await createBouquet(sql, data());
    for (let i = 0; i < REPORTS_TO_HIDE + 2; i++) await reportBouquet(sql, slug, "spam", "same-visitor");
    expect(await getBouquet(sql, slug)).not.toBeNull();
    for (let i = 1; i < REPORTS_TO_HIDE; i++) await reportBouquet(sql, slug, "spam", `visitor-${i}`);
    expect(await getBouquet(sql, slug)).toBeNull();
    // The owner can still open it, and is told it is hidden.
    expect(await getBouquetForEdit(sql, slug, editToken)).toMatchObject({ hidden: true });
    expect(await reportBouquet(sql, "zzzzzzzzzz", "spam", "x")).toBe("not-found");
  });

  it("rate limits per key and window", async () => {
    const t = new Date("2026-12-26T10:00:05Z");
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await hitRateLimit(sql, "create:a", 3, 600, t));
    expect(results).toEqual([true, true, true, false]);
    expect(await hitRateLimit(sql, "create:b", 3, 600, t)).toBe(true);
    expect(await hitRateLimit(sql, "create:a", 3, 600, new Date("2026-12-26T10:10:01Z"))).toBe(true);
  });
});
