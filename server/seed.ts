import { pool, query } from "./db.js";
import { runMigrations } from "./migrate.js";
import { defaultContent } from "../src/content/defaultContent.js";
import { CONTENT_KEYS } from "../src/content/types.js";

/**
 * Seed any content keys that are not yet present. Existing rows are left
 * untouched so re-running never overwrites edits made in the dashboard.
 */
export async function seed(): Promise<void> {
  await runMigrations();
  for (const key of CONTENT_KEYS) {
    const res = await query(
      "insert into content (key, value) values ($1, $2) on conflict (key) do nothing",
      [key, JSON.stringify(defaultContent[key])],
    );
    if (res.rowCount === 1) {
      // eslint-disable-next-line no-console
      console.log(`[seed] inserted ${key}`);
    }
  }
}

const isDirect = process.argv[1]?.endsWith("seed.ts") || process.argv[1]?.endsWith("seed.js");
if (isDirect) {
  seed()
    .then(() => {
      // eslint-disable-next-line no-console
      console.log("[seed] done");
      return pool.end();
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error("[seed] failed:", err.message);
      process.exit(1);
    });
}
