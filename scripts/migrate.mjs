// Applies db/migrations/*.sql in name order, once each.
// Usage: DATABASE_URL=postgres://... node scripts/migrate.mjs
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
const dir = join(import.meta.dirname, "..", "db", "migrations");

try {
  // Serialise concurrent runs (e.g. two deploys at once).
  await sql`SELECT pg_advisory_lock(727001)`;
  const [{ exists }] = await sql`
    SELECT to_regclass('public.schema_migrations') IS NOT NULL AS exists`;
  const done = new Set(
    exists ? (await sql`SELECT name FROM schema_migrations`).map((r) => r.name) : [],
  );
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    if (done.has(file)) continue;
    const body = await readFile(join(dir, file), "utf8");
    await sql.begin(async (tx) => {
      await tx.unsafe(body);
      await tx`INSERT INTO schema_migrations (name) VALUES (${file})`;
    });
    console.log(`applied ${file}`);
  }
  console.log("migrations up to date");
} finally {
  await sql.end();
}
