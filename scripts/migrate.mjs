// Applies db/migrations/*.sql in name order, once each.
// Usage: DATABASE_URL=postgres://... node scripts/migrate.mjs
// Use a direct (non-pooled) connection: PgBouncer transaction pooling breaks locks.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
if (new URL(url).hostname.includes("-pooler")) {
  console.error("Refusing to migrate through the Neon pooler. Use the direct (non-pooled) connection string.");
  process.exit(1);
}

const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
const dir = join(import.meta.dirname, "..", "db", "migrations");

try {
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  // One transaction: the advisory lock serialises concurrent runs and is
  // released automatically at commit or rollback.
  await sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(727001)`;
    await tx`CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`;
    const done = new Set((await tx`SELECT name FROM schema_migrations`).map((r) => r.name));
    for (const file of files) {
      if (done.has(file)) continue;
      await tx.unsafe(await readFile(join(dir, file), "utf8"));
      await tx`INSERT INTO schema_migrations (name) VALUES (${file})`;
      console.log(`applied ${file}`);
    }
  });
  console.log("migrations up to date");
} finally {
  await sql.end();
}
