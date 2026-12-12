import "dotenv/config";
import bcrypt from "bcrypt";
import pool from "./src/config/db.js";

const [name, email, password] = process.argv.slice(2);

if (!name || !email || !password) {
  console.log('Usage: npm run create-admin -- "Your Name" you@example.com YourPassword');
  process.exit(1);
}

const run = async () => {
  const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
  if (existing[0]) {
    console.log("That email already exists");
    await pool.end();
    return;
  }
  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
    [name, email.toLowerCase(), hash]
  );
  console.log(`Admin created: ${email}`);
  await pool.end();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
