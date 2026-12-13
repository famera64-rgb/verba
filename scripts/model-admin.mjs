// Operator-only. Run on the host with the same data directory as the deployed instance.
import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const file = resolve(process.env.VERBA_DATA_DIR || "data", "verba.db");
const [, , action, expectedId] = process.argv;
if (!existsSync(file)) throw Error("No existing database at configured path.");
if (action && (action !== "--grant" || !/^[1-9]\d*$/.test(expectedId || "")))
  throw Error("Usage: node scripts/model-admin.mjs [--grant verified-id]");
const db = new DatabaseSync(file, { readOnly: !action });
try {
  const row = db.prepare("SELECT id,username,role,created_at FROM users WHERE username=?").get("sen");
  if (!row) throw Error("No sen account. Do not grant privileges until the owner is verified.");
  console.log(row);
  if (action) {
    if (String(row.id) !== expectedId) throw Error("Verified account ID does not match.");
    db.exec("BEGIN IMMEDIATE");
    try {
      const updated = db
        .prepare("UPDATE users SET role='admin' WHERE id=? AND username='sen'")
        .run(row.id);
      if (updated.changes !== 1) throw Error("Account changed");
      db.prepare("DELETE FROM login_sessions WHERE user_id=?").run(row.id);
      db.exec("COMMIT");
      console.log("Role updated. Sign in again.");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
} finally {
  db.close();
}
