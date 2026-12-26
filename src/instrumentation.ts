// Runs once when a server instance starts. Fail loudly on a missing secret
// instead of letting every save and report fail quietly later.
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // Same rule as saltIsValid() in lib/tokens.ts (kept inline: this file must stay tiny).
  if (process.env.NODE_ENV === "production" && (process.env.IP_HASH_SALT ?? "").trim().length < 32) {
    throw new Error(
      "IP_HASH_SALT must be set to at least 32 characters (Vercel: Production and Preview environments).",
    );
  }
}
