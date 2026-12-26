import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

const SLUG_ALPHABET = "abcdefghijkmnopqrstuvwxyz23456789"; // no l, 0, 1 (easy to misread)
// The DB check also allows those characters; we just never generate them.

/** 10 random characters, about 50 bits: unguessable for a share link. */
export function newSlug(): string {
  let s = "";
  for (let i = 0; i < 10; i++) s += SLUG_ALPHABET[randomInt(SLUG_ALPHABET.length)];
  return s;
}

/** Secret edit token (256 bits). Only its hash is stored. */
export function newEditToken(): string {
  return randomBytes(32).toString("base64url");
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function tokenMatches(token: string, storedHash: string): boolean {
  const a = Buffer.from(sha256(token), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * The part of an IP that identifies one visitor. IPv6 users usually control a
 * whole /64 (and phones rotate addresses inside it), so IPv6 is cut to /64.
 */
export function ipBucket(ip: string): string {
  const v4 = ip.match(/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i);
  if (v4) return v4[1];
  if (!ip.includes(":")) return ip;
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const full = ip.includes("::") ? [...h, ...Array(8 - h.length - t.length).fill("0"), ...t] : h;
  return full.slice(0, 4).map((g) => (parseInt(g, 16) || 0).toString(16)).join(":") + "::/64";
}

const DEV_SALT = "dev-salt-only-for-local-development";

/** Keyed hash of the visitor's IP bucket, for rate limits and reports. */
export function ipHash(ip: string): string {
  let salt = process.env.IP_HASH_SALT ?? "";
  if (salt.length < 32) {
    // Without a long secret salt, hashed IPv4 addresses can be reversed by brute force.
    if (process.env.NODE_ENV === "production") throw new Error("IP_HASH_SALT must be set to at least 32 characters");
    salt = DEV_SALT;
  }
  return createHmac("sha256", salt).update(ipBucket(ip)).digest("hex").slice(0, 32);
}
