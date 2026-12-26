import { LIMITS } from "./catalog";

/** A name from the URL (?to=, ?from=). Repeated keys arrive as arrays: ignore them. */
export function queryName(v: unknown): string {
  return typeof v === "string" ? v.slice(0, LIMITS.name) : "";
}
