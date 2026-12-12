// One-off CLI to bootstrap or reset a user's username+password directly in the DB.
// Needed because the admin panel doesn't have a "create driver" UI yet (tracked separately) --
// use this once to create the first admin account, then manage the rest from the admin panel.
//
// Usage: DATABASE_URL=postgres://... node scripts/set-password.mjs <display_name> <username> <password> [role]
import pg from "pg";
import bcrypt from "bcryptjs";

const [, , displayName, username, password, role = "admin"] = process.argv;
if (!displayName || !username || !password) {
  console.error("Usage: node scripts/set-password.mjs <display_name> <username> <password> [role]");
  process.exit(1);
}
if (password.length < 8) {
  console.error("Passwort muss mindestens 8 Zeichen haben.");
  process.exit(1);
}
if (!["admin", "driver"].includes(role)) {
  console.error('role muss "admin" oder "driver" sein.');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL, max: 1 });
const password_hash = await bcrypt.hash(password, 10);
const existing = await pool.query("select id from users where username=$1", [username.toLowerCase()]);
if (existing.rows[0]) {
  await pool.query("update users set password_hash=$1, display_name=$2, role=$3 where id=$4", [password_hash, displayName, role, existing.rows[0].id]);
  console.log(`Passwort aktualisiert für "${username}" (id ${existing.rows[0].id}).`);
} else {
  const r = await pool.query(
    "insert into users(display_name, username, password_hash, role) values($1,$2,$3,$4) returning id",
    [displayName, username.toLowerCase(), password_hash, role]
  );
  console.log(`Account angelegt: "${username}" (id ${r.rows[0].id}, role ${role}).`);
}
await pool.end();
