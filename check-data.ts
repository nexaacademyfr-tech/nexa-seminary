
import "dotenv/config";
import { Pool } from "pg";

async function main() {
  const oldDb = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const newDb = new Pool({
    connectionString: process.env.RENDER_DATABASE_URL,
  });

  const tables = [
    "Seminar",
    "SeminarSession",
    "Registration",
    "Payment",
    "AdminUser",
  ];

  try {
    for (const table of tables) {
      const oldResult = await oldDb.query(
        `SELECT COUNT(*)::int AS total FROM "${table}"`
      );

      const newResult = await newDb.query(
        `SELECT COUNT(*)::int AS total FROM "${table}"`
      );

      console.log(
        `${table}: ANSYEN = ${oldResult.rows[0].total} | NOUVO = ${newResult.rows[0].total}`
      );
    }
  } finally {
    await oldDb.end();
    await newDb.end();
  }
}

main().catch((error) => {
  console.error("ERÈ:", error.message);
  process.exitCode = 1;
});
