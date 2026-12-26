import { afterEach, describe, expect, it, vi } from "vitest";
import { makeRng } from "@/lib/rng";
import { surprise, normalizeZ } from "@/lib/bouquet/arrange";
import { bouquetInputSchema } from "@/lib/bouquet/schema";
import { ipHash, ipBucket } from "@/lib/tokens";

describe("z order stays saveable (review finding: z only grows)", () => {
  it("renumbers z to 0..n-1 keeping the stacking order", () => {
    const b = surprise(makeRng(3), "en");
    // Simulate ~700 bring-to-front taps: z climbs past the 999 limit.
    const stems = b.stems.map((s, i) => ({ ...s, z: 900 + i * 50 }));
    expect(bouquetInputSchema.safeParse({ ...b, stems }).success).toBe(false);
    const fixed = normalizeZ(stems);
    expect(fixed.map((s) => s.z)).toEqual(stems.map((_, i) => i));
    expect(bouquetInputSchema.safeParse({ ...b, stems: fixed }).success).toBe(true);
  });

  it("keeps relative order when z values are shuffled", () => {
    const b = surprise(makeRng(4), "en");
    const stems = b.stems.map((s, i) => ({ ...s, z: (b.stems.length - i) * 10 }));
    const fixed = normalizeZ(stems);
    expect(fixed[0].z).toBe(stems.length - 1);
    expect(fixed[stems.length - 1].z).toBe(0);
  });
});

describe("visitor bucket for rate limits and reports (review finding: IPv6)", () => {
  it("groups IPv6 addresses by their /64 network", () => {
    expect(ipBucket("2001:db8:1:2:aaaa::1")).toBe(ipBucket("2001:db8:1:2:ffff:1:2:3"));
    expect(ipBucket("2001:db8:1:2::1")).not.toBe(ipBucket("2001:db8:1:3::1"));
    expect(ipBucket("2001:db8::1")).toBe(ipBucket("2001:0db8:0000:0000:9::1"));
  });

  it("keeps IPv4 addresses as they are", () => {
    expect(ipBucket("203.0.113.7")).toBe("203.0.113.7");
    expect(ipBucket("::ffff:203.0.113.7")).toBe("203.0.113.7");
  });
});

describe("IP hash salt (review finding: empty salt)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("refuses to hash in production without a real salt", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("IP_HASH_SALT", "");
    expect(() => ipHash("203.0.113.7")).toThrow(/IP_HASH_SALT/);
    vi.stubEnv("IP_HASH_SALT", "short");
    expect(() => ipHash("203.0.113.7")).toThrow(/IP_HASH_SALT/);
    vi.stubEnv("IP_HASH_SALT", "x".repeat(32));
    expect(ipHash("203.0.113.7")).toMatch(/^[0-9a-f]{32}$/);
  });
});

describe("text cleaning (review finding: bidi controls)", () => {
  it("strips bidirectional override characters from names and messages", () => {
    const b = surprise(makeRng(5), "id");
    const r = bouquetInputSchema.parse({ ...b, recipient: "Sari‮gnp.exe", message: "hi⁦there⁩" });
    expect(r.recipient).toBe("Sarignp.exe");
    expect(r.message).toBe("hithere");
  });
});

describe("greeting follows the recipient name (e2e finding)", () => {
  it("updates the greeting line when the name changes", async () => {
    const { retargetGreeting } = await import("@/lib/bouquet/messages");
    expect(retargetGreeting("Untuk Sari,\n\nHalo", "id", "Sari", "Dewi")).toBe("Untuk Dewi,\n\nHalo");
    expect(retargetGreeting("Dear Sam,\n\nHi", "en", "Sam", "")).toBe("Hi");
    expect(retargetGreeting("Hi there", "en", "", "Sam")).toBe("Hi there");
    expect(retargetGreeting("My own words for Sari", "en", "Sari", "Dewi")).toBe("My own words for Sari");
  });
});
