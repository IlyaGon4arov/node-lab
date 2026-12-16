import { Pool } from "pg";

export function createTestDb() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });

  return {
    truncate: (...tables: string[]) =>
      pool.query(`TRUNCATE ${tables.map((t) => `"${t}"`).join(", ")} CASCADE`),
    close: () => pool.end(),
  };
}
