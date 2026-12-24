
import "dotenv/config";
import { Pool } from "pg";

const OLD_HOST =
  "ep-crimson-bread-booldc3h-pooler.c-11.us-east-2.aws.neon.tech";

const NEW_HOST =
  "ep-morning-base-bns59r12-pooler.c-10.us-east-2.aws.neon.tech";

async function main() {
  if (!process.env.DATABASE_URL || !process.env.RENDER_DATABASE_URL) {
    throw new Error("Koneksyon baz done yo manke.");
  }

  const oldUrl = new URL(process.env.DATABASE_URL);
  const newUrl = new URL(process.env.RENDER_DATABASE_URL);

  if (oldUrl.hostname !== OLD_HOST || newUrl.hostname !== NEW_HOST) {
    throw new Error("HOST yo pa koresponn ak ansyen ak nouvo pwojè yo.");
  }

  const source = new Pool({ connectionString: process.env.DATABASE_URL });
  const target = new Pool({ connectionString: process.env.RENDER_DATABASE_URL });

  try {
    const seminars = await source.query(
      `SELECT * FROM "Seminar" ORDER BY "createdAt", id`
    );

    const sessions = await source.query(
      `SELECT * FROM "SeminarSession" ORDER BY "createdAt", id`
    );

    const targetSeminars = await target.query(
      `SELECT COUNT(*)::int AS total FROM "Seminar"`
    );

    const targetSessions = await target.query(
      `SELECT COUNT(*)::int AS total FROM "SeminarSession"`
    );

    if (
      targetSeminars.rows[0].total !== 0 ||
      targetSessions.rows[0].total !== 0
    ) {
      throw new Error(
        "Nouvo baz done a pa vid. Transfè anile pou pwoteje done ki deja la."
      );
    }

    await target.query("BEGIN");

    const seminarColumns = [
      "id", "title", "slug", "category", "description",
      "imageUrl", "isArchived", "createdAt", "updatedAt",
    ];

    for (const row of seminars.rows) {
      const values = seminarColumns.map((column) => row[column]);
      const placeholders = values.map((_, i) => `$${i + 1}`);

      await target.query(
        `INSERT INTO "Seminar" (${seminarColumns.map(c => `"${c}"`).join(",")})
         VALUES (${placeholders.join(",")})`,
        values
      );
    }

    const sessionColumns = [
      "id", "seminarId", "title", "startsAt", "endsAt",
      "location", "address", "price", "currency", "capacity",
      "registrationDeadline", "registrationOpen", "isActive",
      "status", "posterUrl", "monCashEnabled", "monCashNumber",
      "monCashAccountName", "natCashEnabled", "natCashNumber",
      "natCashAccountName", "bankTransferEnabled", "bankName",
      "bankAccountName", "bankAccountNumber", "bankBranch",
      "bankInstructions", "createdAt", "updatedAt",
    ];

    for (const row of sessions.rows) {
      const values = sessionColumns.map((column) => row[column]);
      const placeholders = values.map((_, i) => `$${i + 1}`);

      await target.query(
        `INSERT INTO "SeminarSession" (${sessionColumns.map(c => `"${c}"`).join(",")})
         VALUES (${placeholders.join(",")})`,
        values
      );
    }

    const verifySeminars = await target.query(
      `SELECT COUNT(*)::int AS total FROM "Seminar"`
    );

    const verifySessions = await target.query(
      `SELECT COUNT(*)::int AS total FROM "SeminarSession"`
    );

    if (
      verifySeminars.rows[0].total !== seminars.rows.length ||
      verifySessions.rows[0].total !== sessions.rows.length
    ) {
      throw new Error("Verifikasyon transfè a pa reyisi.");
    }

    await target.query("COMMIT");

    console.log("TRANSFÈ REYISI!");
    console.log("Seminè transfere:", verifySeminars.rows[0].total);
    console.log("Sesyon transfere:", verifySessions.rows[0].total);
  } catch (error) {
    await target.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    await source.end();
    await target.end();
  }
}

main().catch((error) => {
  console.error("ERÈ:", error.message);
  process.exitCode = 1;
});
