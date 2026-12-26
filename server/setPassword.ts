import bcrypt from "bcryptjs";
import { pool, setAdminPasswordHash } from "./db.js";

/**
 * Sets (or rotates) the admin password in the database.
 *   npm run set-password -- "your-new-password"
 * The plaintext is hashed with bcrypt; only the hash is stored.
 */
const password = process.argv[2] ?? process.env.ADMIN_PASSWORD;

if (!password) {
  console.error('Usage: npm run set-password -- "your-new-password"');
  process.exit(1);
}
if (password.length < 8) {
  console.error("Choose a password of at least 8 characters.");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);

setAdminPasswordHash(hash)
  .then(() => {
    // eslint-disable-next-line no-console
    console.log("[set-password] admin password updated in the database.");
    return pool.end();
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error("[set-password] failed:", err.message);
    process.exit(1);
  });
