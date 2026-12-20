import { randomBytes } from "node:crypto";
import { getAuthDb } from "./db";
import { fingerprint } from "./session-policy";

const initialized = new WeakSet();
export function betaDb() {
  const db = getAuthDb();
  if (!initialized.has(db)) {
    db.exec(`
 CREATE TABLE IF NOT EXISTS beta_batches(id INTEGER PRIMARY KEY,name TEXT NOT NULL,note TEXT NOT NULL,expires INTEGER,closed INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS beta_codes(id INTEGER PRIMARY KEY,batch INTEGER NOT NULL,seed TEXT NOT NULL,digest TEXT UNIQUE NOT NULL,revoked INTEGER DEFAULT 0,account INTEGER UNIQUE,used INTEGER);
 CREATE TABLE IF NOT EXISTS beta_members(account INTEGER PRIMARY KEY,state TEXT DEFAULT 'active',limits TEXT DEFAULT '{}',seen INTEGER,source TEXT);
 CREATE TABLE IF NOT EXISTS beta_policy(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 `);
    initialized.add(db);
  }
  return db;
}
export function betaTransaction<T>(fn: () => T) {
  const db = betaDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const value = fn();
    db.exec("COMMIT");
    return value;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
export function policy(key: string) {
  return betaDb().prepare("SELECT value FROM beta_policy WHERE key=?").get(key)
    ?.value as string | undefined;
}
export function savePolicy(key: string, value: string) {
  betaDb()
    .prepare("INSERT OR REPLACE INTO beta_policy VALUES(?,?)")
    .run(key, value);
}
export const registration = () => policy("registration") ?? "open";
export class InviteError extends Error {}
function codeFor(seed: string) {
  const bytes = Buffer.from(fingerprint("invite:" + seed), "hex");
  const code = Array.from(
    bytes.subarray(0, 10),
    (n) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32],
  ).join("");
  return "VB-" + code.slice(0, 5) + "-" + code.slice(5);
}
function digest(code: string) {
  return fingerprint("redeem:" + code.replace(/[-\s]/g, "").toUpperCase());
}
function issue(batch: number) {
  const seed = randomBytes(20).toString("hex");
  betaDb()
    .prepare("INSERT INTO beta_codes(batch,seed,digest) VALUES(?,?,?)")
    .run(batch, seed, digest(codeFor(seed)));
}
export function checkInvite(value: unknown) {
  const mode = registration();
  if (mode === "open") return;
  if (mode !== "invite")
    throw new InviteError("暂未开放注册，已有账号可直接登录。");
  const row =
    typeof value === "string" &&
    value.length <= 64 &&
    betaDb()
      .prepare(
        `SELECT c.id FROM beta_codes c JOIN beta_batches b ON b.id=c.batch
 WHERE c.digest=? AND c.account IS NULL AND NOT c.revoked AND NOT b.closed AND (b.expires IS NULL OR b.expires>?)`,
      )
      .get(digest(value), Date.now());
  if (!row) throw new InviteError("内测码不可用，请核对或联系邀请人。");
  return Number(row.id);
}
// Always called inside the transaction that publishes the new account.
export function redeem(value: unknown, id: number) {
  const code = checkInvite(value);
  betaDb().prepare("INSERT INTO beta_members(account,source) VALUES(?,?) ON CONFLICT(account) DO UPDATE SET source=excluded.source").run(id,code?"invite":"open");
  if (code)
    betaDb()
      .prepare("UPDATE beta_codes SET account=?,used=? WHERE id=?")
      .run(id, Date.now(), code);
}
export function invitations() {
  const db = betaDb();
  const batches = db
    .prepare("SELECT * FROM beta_batches ORDER BY id DESC")
    .all();
  const codes = db
    .prepare(
      `SELECT c.*,b.closed,b.expires,u.display_name AS name FROM beta_codes c JOIN beta_batches b ON b.id=c.batch LEFT JOIN users u ON u.id=c.account ORDER BY c.id DESC`,
    )
    .all()
    .map((r) => {
      const code = codeFor(String(r.seed));
      const status = r.account
        ? "已使用"
        : r.revoked || r.closed || digest(code) !== r.digest
          ? "已停用"
          : r.expires && Number(r.expires) <= Date.now()
            ? "已过期"
            : "可使用";
      return {
        id: r.id,
        batch: r.batch,
        code: digest(code) === r.digest ? code : "旧密钥",
        status,
        name: r.name,
        account: r.account,
        used: r.used,
      };
    });
  return { mode: registration(), batches, codes };
}
export function changeInvites(body: Record<string, unknown>) {
  const db = betaDb(),
    id = Number(body.id);
  switch (body.action) {
    case "mode":
      if (["open", "invite", "closed"].includes(String(body.mode)))
        return savePolicy("registration", String(body.mode));
      break;
    case "batch": {
      const name = String(body.name ?? "").trim(),
        note = String(body.note ?? "").trim(),
        count = Number(body.count),
        expires = Number(body.expires);
      if (
        !name ||
        name.length > 40 ||
        note.length > 150 ||
        !Number.isInteger(count) ||
        count < 1 ||
        count > 200 ||
        !Number.isSafeInteger(expires) ||
        expires < 0 ||
        (expires && expires <= Date.now())
      )
        break;
      const batch = Number(
        db
          .prepare("INSERT INTO beta_batches(name,note,expires) VALUES(?,?,?)")
          .run(name, note, expires || null).lastInsertRowid,
      );
      for (let i = 0; i < count; i++) issue(batch);
      return;
    }
    case "close":
      if (
        db
          .prepare("UPDATE beta_batches SET closed=1 WHERE id=? AND NOT closed")
          .run(id).changes
      )
        return;
      break;
    case "revoke":
    case "replace": {
      const row = db
        .prepare(
          `UPDATE beta_codes SET revoked=1 WHERE id=? AND NOT revoked AND account IS NULL AND batch IN
 (SELECT id FROM beta_batches WHERE NOT closed AND (expires IS NULL OR expires>?)) RETURNING batch`,
        )
        .get(id, Date.now());
      if (!row) break;
      if (body.action === "replace") issue(Number(row.batch));
      return;
    }
  }
  throw new InviteError("请检查批次信息或刷新后重试");
}
export function memberState(id: number) {
  return (
    betaDb().prepare("SELECT state FROM beta_members WHERE account=?").get(id)
      ?.state ?? "active"
  );
}
export function seen(id: number) {
  betaDb()
    .prepare(
      "INSERT INTO beta_members(account,seen) VALUES(?,?) ON CONFLICT(account) DO UPDATE SET seen=excluded.seen WHERE seen IS NULL OR seen<excluded.seen-60000",
    )
    .run(id, Date.now());
}
