import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { pool, query } from "./db.js";

/** Apply every .sql file in /migrations in lexical order (idempotent). */
export async function runMigrations(): Promise<void> {
  const dir = path.resolve("migrations");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    const sql = await readFile(path.join(dir, file), "utf8");
    await query(sql);
    // eslint-disable-next-line no-console
    console.log(`[migrate] applied ${file}`);
  }
}

const isDirect = process.argv[1]?.endsWith("migrate.ts") || process.argv[1]?.endsWith("migrate.js");
if (isDirect) {
  runMigrations()
    .then(() => {
      // eslint-disable-next-line no-console
      console.log("[migrate] done");
      return pool.end();
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error("[migrate] failed:", err.message);
      process.exit(1);
    });
}
