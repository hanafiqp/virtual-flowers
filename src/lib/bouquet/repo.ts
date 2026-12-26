import type postgres from "postgres";
import { newEditToken, newSlug, sha256, tokenMatches } from "../tokens";
import type { Bouquet, BouquetData, Stem } from "./schema";

// Data access for bouquets. Every function takes the SQL client so tests can
// run against a separate database. Inputs must already be validated.

export const REPORTS_TO_HIDE = 3;

type Row = {
  slug: string;
  style: BouquetData["style"];
  locale: BouquetData["locale"];
  theme: BouquetData["theme"];
  recipient: string;
  sender: string;
  message: string;
  wrap: BouquetData["wrap"];
  ribbon: BouquetData["ribbon"];
  stems: Stem[];
  views: number;
  created_at: Date;
};

const toBouquet = (r: Row): Bouquet => ({
  slug: r.slug,
  style: r.style,
  locale: r.locale,
  theme: r.theme,
  recipient: r.recipient,
  sender: r.sender,
  message: r.message,
  wrap: r.wrap,
  ribbon: r.ribbon,
  stems: r.stems,
  views: r.views,
  createdAt: r.created_at.toISOString(),
});

/** Saves a new bouquet. Returns the slug and the plain edit token (shown once). */
export async function createBouquet(
  sql: postgres.Sql,
  data: BouquetData,
): Promise<{ slug: string; editToken: string }> {
  const editToken = newEditToken();
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = newSlug();
    const rows = await sql`
      INSERT INTO bouquets (slug, edit_token_hash, style, locale, theme, recipient, sender, message, wrap, ribbon, stems)
      VALUES (${slug}, ${sha256(editToken)}, ${data.style}, ${data.locale}, ${data.theme}, ${data.recipient},
              ${data.sender}, ${data.message}, ${data.wrap}, ${data.ribbon}, ${sql.json(data.stems)})
      ON CONFLICT (slug) DO NOTHING
      RETURNING slug`;
    if (rows.length) return { slug, editToken };
  }
  throw new Error("could not allocate a unique slug");
}

/** Public read. Hidden (reported) bouquets return null. */
export async function getBouquet(sql: postgres.Sql, slug: string): Promise<Bouquet | null> {
  const rows = await sql<Row[]>`
    SELECT slug, style, locale, theme, recipient, sender, message, wrap, ribbon, stems, views, created_at
    FROM bouquets WHERE slug = ${slug} AND NOT hidden`;
  return rows.length ? toBouquet(rows[0]) : null;
}

/** Read for the edit page; null unless the token matches. Includes hidden ones. */
export async function getBouquetForEdit(
  sql: postgres.Sql,
  slug: string,
  token: string,
): Promise<{ bouquet: Bouquet; hidden: boolean } | null> {
  const rows = await sql<(Row & { edit_token_hash: string; hidden: boolean })[]>`
    SELECT slug, style, locale, theme, recipient, sender, message, wrap, ribbon, stems, views, created_at, edit_token_hash, hidden
    FROM bouquets WHERE slug = ${slug}`;
  if (!rows.length || !tokenMatches(token, rows[0].edit_token_hash)) return null;
  return { bouquet: toBouquet(rows[0]), hidden: rows[0].hidden };
}

/** Replaces the bouquet's content. Returns false if the slug or token is wrong. */
export async function updateBouquet(
  sql: postgres.Sql,
  slug: string,
  token: string,
  data: BouquetData,
): Promise<boolean> {
  const rows = await sql`
    UPDATE bouquets SET
      style = ${data.style}, locale = ${data.locale}, theme = ${data.theme}, recipient = ${data.recipient},
      sender = ${data.sender}, message = ${data.message}, wrap = ${data.wrap},
      ribbon = ${data.ribbon}, stems = ${sql.json(data.stems)}, updated_at = now()
    WHERE slug = ${slug} AND edit_token_hash = ${sha256(token)}
    RETURNING slug`;
  return rows.length > 0;
}

export async function countView(sql: postgres.Sql, slug: string): Promise<void> {
  await sql`UPDATE bouquets SET views = views + 1 WHERE slug = ${slug} AND NOT hidden`;
}

/**
 * Records a report (one per visitor per bouquet). Hides the bouquet once
 * REPORTS_TO_HIDE different visitors have reported it.
 */
// To un-hide after a manual check (Neon SQL editor):
//   UPDATE bouquets SET hidden = false WHERE slug = '...';
//   DELETE FROM reports WHERE slug = '...';
export async function reportBouquet(
  sql: postgres.Sql,
  slug: string,
  reason: string,
  ipHash: string,
): Promise<"ok" | "not-found"> {
  return sql.begin(async (tx) => {
    const exists = await tx`SELECT 1 FROM bouquets WHERE slug = ${slug} FOR UPDATE`;
    if (!exists.length) return "not-found" as const;
    await tx`
      INSERT INTO reports (slug, reason, ip_hash) VALUES (${slug}, ${reason}, ${ipHash})
      ON CONFLICT (slug, ip_hash) DO NOTHING`;
    await tx`
      UPDATE bouquets SET hidden = true
      WHERE slug = ${slug}
        AND (SELECT count(*) FROM reports WHERE slug = ${slug}) >= ${REPORTS_TO_HIDE}`;
    return "ok" as const;
  });
}

/**
 * Fixed-window rate limit. Returns true if the action is allowed.
 * Also deletes windows older than a day, now and then.
 */
export async function hitRateLimit(
  sql: postgres.Sql,
  key: string,
  limit: number,
  windowSeconds: number,
  now: Date = new Date(),
): Promise<boolean> {
  const windowStart = new Date(Math.floor(now.getTime() / (windowSeconds * 1000)) * windowSeconds * 1000);
  const [row] = await sql<{ count: number }[]>`
    INSERT INTO rate_limits (key, window_start, count) VALUES (${key}, ${windowStart}, 1)
    ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limits.count + 1
    RETURNING count`;
  if (Math.random() < 0.02) {
    await sql`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`;
  }
  return row.count <= limit;
}
