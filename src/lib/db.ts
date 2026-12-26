import "server-only";
import postgres from "postgres";

declare global {
  var __vfSql: postgres.Sql | undefined;
}

function connect(): postgres.Sql {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return postgres(url, {
    max: 3,
    idle_timeout: 20,
    // Neon's pooled URL runs PgBouncer in transaction mode: no prepared statements.
    prepare: false,
    onnotice: () => {},
  });
}

// One client per server process; reused across hot reloads in dev.
export function db(): postgres.Sql {
  globalThis.__vfSql ??= connect();
  return globalThis.__vfSql;
}
