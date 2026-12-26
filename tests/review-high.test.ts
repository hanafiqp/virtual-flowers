import { describe, expect, it } from "vitest";
import { ipBucket } from "@/lib/tokens";
import { bouquetInputSchema, reportSchema } from "@/lib/bouquet/schema";
import { queryName } from "@/lib/bouquet/query";
import { surprise } from "@/lib/bouquet/arrange";
import { makeRng } from "@/lib/rng";

describe("ipBucket canonical forms (high review #2)", () => {
  it("turns every IPv4-mapped form back into the IPv4 address", () => {
    expect(ipBucket("0:0:0:0:0:ffff:1.2.3.4")).toBe("1.2.3.4");
    expect(ipBucket("::ffff:0102:0304")).toBe("1.2.3.4");
    expect(ipBucket("::FFFF:1.2.3.4")).toBe("1.2.3.4");
  });
  it("strips zone ids, brackets and ports", () => {
    expect(ipBucket("fe80::1%eth0")).toBe(ipBucket("fe80::2"));
    expect(ipBucket("[2001:db8:1:2::1]")).toBe("2001:db8:1:2::/64");
    expect(ipBucket("1.2.3.4:5678")).toBe("1.2.3.4");
    expect(ipBucket("[2001:db8:1:2::1]:443")).toBe("2001:db8:1:2::/64");
  });
  it("does not throw on malformed input and keeps it out of shared buckets", () => {
    expect(() => ipBucket("1:2:3:4:5:6:7:8::9")).not.toThrow();
    expect(ipBucket("garbage")).toBe("invalid:garbage");
    expect(ipBucket("1:2:3:4:5:6:7:8::9")).toMatch(/^invalid:/);
  });
});

describe("query names on /create (high review #3)", () => {
  it("accepts only a single string and cuts it to the name limit", () => {
    expect(queryName("Sari")).toBe("Sari");
    expect(queryName(["a", "b"])).toBe("");
    expect(queryName(undefined)).toBe("");
    expect(queryName("x".repeat(100))).toHaveLength(40);
  });
});

describe("invisible characters (high review #6)", () => {
  it("strips zero-width and direction marks, so blank-looking text is empty", () => {
    const b = surprise(makeRng(1), "en");
    const r = bouquetInputSchema.parse({ ...b, recipient: "​‎‏", message: "a b؜" });
    expect(r.recipient).toBe("");
    expect(r.message).toBe("ab");
    expect(reportSchema.safeParse({ slug: "abcdefghij", reason: "​" }).success).toBe(false);
  });
});

describe("wider IPv6 networks and salt quality (high review B)", async () => {
  const { ipBucket: bucket, ipHash } = await import("@/lib/tokens");
  const { vi } = await import("vitest");
  it("can group IPv6 by /48 for reports", () => {
    expect(bucket("2001:db8:1:2::1", 48)).toBe(bucket("2001:db8:1:ffff::1", 48));
    expect(bucket("2001:db8:1:2::1", 48)).toBe("2001:db8:1::/48");
    expect(bucket("203.0.113.7", 48)).toBe("203.0.113.7");
  });
  it("rejects a salt made of spaces", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("IP_HASH_SALT", " ".repeat(40));
    expect(() => ipHash("203.0.113.7")).toThrow(/IP_HASH_SALT/);
    vi.unstubAllEnvs();
  });
});
