import { readFileSync } from "node:fs";
import { parse } from "dotenv";
import { Pool } from "pg";

async function check(file: string) {
  const env = parse(readFileSync(file));
  const pool = new Pool({ connectionString: env.DATABASE_URL });

  try {
    const r = await pool.query(
      'SELECT name, email, role, "isActive" FROM "AdminUser"'
    );
    console.log(file, "→", r.rows);
  } catch (e: any) {
    console.log(file, "→ ERÈ:", e.message);
  } finally {
    await pool.end();
  }
}

async function main() {
  await check(".env");
  await check("src/.env");
}

main();
