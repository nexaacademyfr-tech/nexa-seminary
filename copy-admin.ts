
import "dotenv/config";
import { Pool } from "pg";

const OLD_HOST: string =
  "ep-crimson-bread-booldc3h-pooler.c-11.us-east-2.aws.neon.tech";

const NEW_HOST: string =
  "ep-morning-base-bns59r12-pooler.c-10.us-east-2.aws.neon.tech";

async function main() {
  if (!process.env.DATABASE_URL || !process.env.RENDER_DATABASE_URL) {
    throw new Error("Youn nan koneksyon yo manke.");
  }

  const sourceUrl = new URL(process.env.DATABASE_URL);
  const targetUrl = new URL(process.env.RENDER_DATABASE_URL);

  console.log("ANSYEN HOST:", sourceUrl.hostname);
  console.log("NOUVO HOST:", targetUrl.hostname);

  if (sourceUrl.hostname !== OLD_HOST) {
    throw new Error("DATABASE_URL pa konekte ak ansyen pwojè a.");
  }

  if (targetUrl.hostname !== NEW_HOST) {
    throw new Error("RENDER_DATABASE_URL pa konekte ak nouvo pwojè a.");
  }

  if (sourceUrl.hostname === targetUrl.hostname) {
    throw new Error("De koneksyon yo menm. Transfè anile.");
  }

  const source = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const target = new Pool({
    connectionString: process.env.RENDER_DATABASE_URL,
  });

  try {
    const sourceAdmins = await source.query(`
      SELECT id, name, email, "passwordHash", role, "isActive",
             "lastLoginAt", "createdAt", "updatedAt"
      FROM "AdminUser"
    `);

    if (sourceAdmins.rows.length === 0) {
      throw new Error("Pa gen administratè nan ansyen baz done a.");
    }

    const tableCheck = await target.query(`
      SELECT to_regclass('"public"."AdminUser"') AS table_name
    `);

    if (!tableCheck.rows[0].table_name) {
      throw new Error(
        "Tab AdminUser pa egziste nan nouvo baz done a. Pa gen transfè ki fèt."
      );
    }

    await target.query("BEGIN");

    let copied = 0;

    for (const a of sourceAdmins.rows) {
      const result = await target.query(`
        INSERT INTO "AdminUser"
        ("id", "name", "email", "passwordHash", "role", "isActive",
         "lastLoginAt", "createdAt", "updatedAt")
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        ON CONFLICT ("email") DO NOTHING
      `, [
        a.id,
        a.name,
        a.email,
        a.passwordHash,
        a.role,
        a.isActive,
        a.lastLoginAt,
        a.createdAt,
        a.updatedAt,
      ]);

      copied += result.rowCount ?? 0;
    }

    const verification = await target.query(
      `SELECT email FROM "AdminUser" ORDER BY email`
    );

    const sourceEmails = sourceAdmins.rows.map((a) => a.email);
    const targetEmails = new Set(
      verification.rows.map((a) => a.email)
    );

    const missing = sourceEmails.filter((email) => !targetEmails.has(email));

    if (missing.length > 0) {
      throw new Error(
        "Gen administratè ki pa parèt nan verifikasyon an: " +
        missing.join(", ")
      );
    }

    await target.query("COMMIT");

    console.log("TRANSFÈ REYISI.");
    console.log("Nouvo kont kopye:", copied);
    console.log("Administratè verifye:", verification.rows);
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
