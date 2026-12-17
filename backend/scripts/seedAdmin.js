import "dotenv/config";
import bcrypt from "bcryptjs";
import pool from "../db.js";

const [, , argEmail, argPassword, argName] = process.argv;
const email = argEmail || process.env.SEED_ADMIN_EMAIL;
const password = argPassword || process.env.SEED_ADMIN_PASSWORD;
const name = argName || process.env.SEED_ADMIN_NAME || "Admin";

if (!email || !password) {
  console.error("Usage: node scripts/seedAdmin.js <email> <password> [name]");
  process.exit(1);
}

const salt = await bcrypt.genSalt(10);
const hash = await bcrypt.hash(password, salt);

try {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role, division)
     VALUES ($1, $2, $3, 'Admin', COALESCE($4, 'Engineering'))
     ON CONFLICT (email)
     DO UPDATE SET password = EXCLUDED.password, role = 'Admin'
     RETURNING id, name, email, role`,
    [name, email, hash, process.env.SEED_ADMIN_DIVISION || null],
  );
  console.log("Seed admin OK:", result.rows[0]);
} catch (err) {
  console.error("Seed admin gagal:", err);
  process.exitCode = 1;
} finally {
  await pool.end();
}
