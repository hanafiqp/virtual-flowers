import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";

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
 * Every spelling of the same address (brackets, ports, zone ids, IPv4-mapped
 * forms, upper case, leading zeros) gives the same bucket.
 */
export function ipBucket(raw: string, v6Prefix: 48 | 64 = 64): string {
  let ip = raw.trim();
  const bracketed = ip.match(/^\[([^\]]+)\](?::\d+)?$/);
  if (bracketed) ip = bracketed[1];
  const v4port = ip.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);
  if (v4port) ip = v4port[1];
  ip = ip.replace(/%.*$/, ""); // zone id, e.g. fe80::1%eth0

  const kind = isIP(ip);
  if (kind === 4) return ip;
  if (kind !== 6) return `invalid:${raw.slice(0, 64)}`;

  // WHATWG URL parsing gives the canonical, compressed, lower-case form.
  const canon = new URL(`http://[${ip}]`).hostname.slice(1, -1);
  const mapped = canon.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (mapped) {
    const hi = parseInt(mapped[1], 16);
    const lo = parseInt(mapped[2], 16);
    return `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
  }
  const [head, tail = ""] = canon.split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const groups = canon.includes("::") ? [...h, ...Array(8 - h.length - t.length).fill("0"), ...t] : h;
  return groups.slice(0, v6Prefix / 16).join(":") + `::/${v6Prefix}`;
}

const DEV_SALT = "dev-salt-only-for-local-development";

export function saltIsValid(salt: string | undefined): boolean {
  return (salt ?? "").trim().length >= 32;
}

/**
 * Keyed hash of the visitor's IP bucket, for rate limits and reports.
 * Pass 48 to group IPv6 more widely (one home or office network).
 */
export function ipHash(ip: string, v6Prefix: 48 | 64 = 64): string {
  let salt = process.env.IP_HASH_SALT ?? "";
  if (!saltIsValid(salt)) {
    // Without a long secret salt, hashed IPv4 addresses can be reversed by brute force.
    if (process.env.NODE_ENV === "production") throw new Error("IP_HASH_SALT must be set to at least 32 characters");
    salt = DEV_SALT;
  }
  return createHmac("sha256", salt).update(ipBucket(ip, v6Prefix)).digest("hex").slice(0, 32);
}
