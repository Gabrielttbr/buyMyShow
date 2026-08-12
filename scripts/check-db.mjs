import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

try {
  const result = await pool.query("SELECT current_database() AS database, version()");
  const { database, version } = result.rows[0];

  console.log(`Connected to PostgreSQL database "${database}"`);
  console.log(version);
} finally {
  await pool.end();
}
