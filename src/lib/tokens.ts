import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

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

/** Hash of the visitor's IP with a server-side salt, for rate limits and reports. */
export function ipHash(ip: string): string {
  const salt = process.env.IP_HASH_SALT ?? "dev-salt-change-me";
  return sha256(`${salt}:${ip}`).slice(0, 32);
}
