import "server-only";

import { Pool } from "pg";

import { getDatabaseUrl } from "@/lib/db/getDatabaseUrl";

let pool: Pool | undefined;

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: getDatabaseUrl(),
    });
  }

  return pool;
}
