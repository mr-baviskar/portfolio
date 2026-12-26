import bcrypt from "bcryptjs";

const password = process.argv[2] ?? process.env.ADMIN_PASSWORD;

if (!password) {
  console.error('Usage: npm run hash-password -- "your-password"');
  process.exit(1);
}
if (password.length < 8) {
  console.error("Choose a password of at least 8 characters.");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
console.log("\nAdd this to your environment as ADMIN_PASSWORD_HASH:\n");
console.log(hash);
console.log("");
