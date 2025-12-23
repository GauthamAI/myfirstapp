import { Pool } from "pg";

declare global {
  // allow storing the pool on the global object so HMR doesn't recreate it
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

export function getPool() {
  if (global.__pgPool) return global.__pgPool;

  const { PGHOST, PGUSER, PGPASSWORD, PGDATABASE, PGPORT } = process.env;
  if (!PGHOST || !PGUSER || !PGPASSWORD || !PGDATABASE) {
    throw new Error(
      "Missing one or more required PG env variables: PGHOST, PGUSER, PGPASSWORD, PGDATABASE"
    );
  }

  global.__pgPool = new Pool({
    host: PGHOST,
    user: PGUSER,
    password: PGPASSWORD,
    database: PGDATABASE,
    port: parseInt(PGPORT || "5432"),
    ssl: { rejectUnauthorized: false },
  });

  return global.__pgPool;
}
