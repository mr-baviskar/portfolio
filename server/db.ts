import pg from "pg";
import { env } from "./env.js";
import type { ContentKey, ContentMap } from "../src/content/types.js";

const { Pool } = pg;

const isLocal = /localhost|127\.0\.0\.1|::1/.test(env.databaseUrl);

export const pool = new Pool({
  connectionString: env.databaseUrl,
  // Hosted Postgres (Neon, Supabase, …) requires TLS.
  ssl: isLocal ? undefined : { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

pool.on("error", (err) => {
  // eslint-disable-next-line no-console
  console.error("[db] unexpected idle client error", err);
});

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<pg.QueryResult<T>> {
  return pool.query<T>(text, params as never);
}

export async function getAllContent(): Promise<Partial<ContentMap>> {
  const { rows } = await query<{ key: string; value: unknown }>(
    "select key, value from content",
  );
  const out: Record<string, unknown> = {};
  for (const row of rows) out[row.key] = row.value;
  return out as Partial<ContentMap>;
}

export async function getContent<K extends ContentKey>(key: K): Promise<ContentMap[K] | null> {
  const { rows } = await query<{ value: ContentMap[K] }>(
    "select value from content where key = $1",
    [key],
  );
  return rows[0]?.value ?? null;
}

export async function setContent<K extends ContentKey>(
  key: K,
  value: ContentMap[K],
): Promise<void> {
  await query(
    `insert into content (key, value, updated_at) values ($1, $2, now())
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, JSON.stringify(value)],
  );
}

/**
 * Admin credential stored in the database (bcrypt hash only). Returns null when
 * no row exists or the table is unreachable, so callers fall back to env vars.
 */
export async function getAdminPasswordHash(): Promise<string | null> {
  try {
    const { rows } = await query<{ password_hash: string }>(
      "select password_hash from admin_credentials where id = 1",
    );
    return rows[0]?.password_hash ?? null;
  } catch {
    return null;
  }
}

export async function setAdminPasswordHash(hash: string): Promise<void> {
  await query(
    `insert into admin_credentials (id, password_hash, updated_at) values (1, $1, now())
     on conflict (id) do update set password_hash = excluded.password_hash, updated_at = now()`,
    [hash],
  );
}

export async function isDbHealthy(): Promise<boolean> {
  try {
    await query("select 1");
    return true;
  } catch {
    return false;
  }
}
