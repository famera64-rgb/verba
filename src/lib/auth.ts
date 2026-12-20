import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuthDb, runWithUserDbId } from "./db";
import { fingerprint, idleMs, lifetime, requireAuth, secureCookies } from "./session-policy";

const COOKIE_NAME = "verba_session";
import {memberState,seen} from "./beta";
export interface AuthUser {
  id: number;
  username: string;
  displayName: string;
  role: string;
  expiresAt:number;
}

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  return salt + ":" + crypto.scryptSync(password, salt, 64).toString("hex");
}
export function verifyPassword(password: string, stored: string) {
  const [salt, key] = stored.split(":");
  const actual = crypto.scryptSync(password, salt || "unknown", 64);
  const expected = Buffer.from(key || "", "hex");
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

const failureLimit = 8;
const windowMs = 15 * 60_000;
export function loginDelay(username: string) {
  const row = getAuthDb()
    .prepare("SELECT attempts,until_ms FROM login_failures WHERE account=?")
    .get(fingerprint("login:" + username));
  return row && Number(row.attempts) >= failureLimit
    ? Math.max(0, Math.ceil((Number(row.until_ms) - Date.now()) / 1000))
    : 0;
}
export function recordLogin(username: string, success: boolean) {
  const db = getAuthDb();
  const key = fingerprint("login:" + username);
  const now = Date.now();
  db.prepare("DELETE FROM login_failures WHERE until_ms<=?").run(now);
  if (success) db.prepare("DELETE FROM login_failures WHERE account=?").run(key);
  else
    db.prepare(
      "INSERT INTO login_failures VALUES(?,1,?) ON CONFLICT(account) DO UPDATE SET attempts=attempts+1",
    ).run(key, now + windowMs);
}

function revoke(token: string | undefined) {
  if (token) getAuthDb().prepare("DELETE FROM login_sessions WHERE digest=?").run(fingerprint(token));
}

export async function setSessionCookie(userId: number) {
  if(memberState(userId)==="blocked")throw Error("账号已停用");
  seen(userId);
  const store = await cookies();
  const token = crypto.randomBytes(32).toString("base64url");
  const now = Date.now(),
    db = getAuthDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    revoke(store.get(COOKIE_NAME)?.value);
    db.prepare("DELETE FROM login_sessions WHERE expires<=? OR (last_seen<=? AND user_id NOT IN (SELECT user_id FROM first_use WHERE protected=0))").run(now, now - idleMs);
    db.prepare(
      "INSERT INTO login_sessions(digest,user_id,issued,last_seen,expires) VALUES(?,?,?,?,?)",
    ).run(fingerprint(token), userId, now, now, now + lifetime * 1000);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: secureCookies,
    sameSite: "lax",
    path: "/",
    maxAge: lifetime,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  const user=resolveUser(store.get(COOKIE_NAME)?.value,false);
  if(user)getAuthDb().prepare("UPDATE first_use SET ticket=NULL WHERE user_id=?").run(user.id);
  revoke(store.get(COOKIE_NAME)?.value);
  store.delete(COOKIE_NAME);
  store.delete("verba_start");
}

function resolveUser(token: string | undefined, touch: boolean): AuthUser | null {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const db = getAuthDb(),
    digest = fingerprint(token),
    now = Date.now();
  const row = db
    .prepare(
      `SELECT u.id,u.username,u.display_name,u.role,s.last_seen,s.expires
    FROM login_sessions s JOIN users u ON u.id=s.user_id
    WHERE s.digest=? AND s.expires>? AND (s.last_seen>? OR EXISTS (SELECT 1 FROM first_use f WHERE f.user_id=u.id AND f.protected=0))`,
    )
    .get(digest, now, now - idleMs);
  if (!row || memberState(Number(row.id))==="blocked") {
    revoke(token);
    return null;
  }
  if(touch && now-Number(row.last_seen)>=60000)seen(Number(row.id));
  if (touch && now - Number(row.last_seen) >= 60_000)
    db.prepare("UPDATE login_sessions SET last_seen=? WHERE digest=? AND last_seen<?").run(
      now,
      digest,
      now,
    );
  return {
    id: Number(row.id),
    username: String(row.username),
    displayName: String(row.display_name || row.username),
    role: String(row.role),
    expiresAt:Number(row.expires),
  };
}

export async function getCurrentUser() {
  return resolveUser((await cookies()).get(COOKIE_NAME)?.value, false);
}

export async function withUserDb<T extends Response>(fn: () => Promise<T>): Promise<Response> {
  const [store, meta] = await Promise.all([cookies(), headers()]);
  const token = store.get(COOKIE_NAME)?.value;
  const user = resolveUser(token, meta.get("X-Verba-Passive") !== "1");
  const expected = meta.get("X-Verba-Account");
  if ((!user && (requireAuth || token)) || (expected !== null && expected !== String(user?.id ?? 0))) {
    const res = NextResponse.json(
      { error: "登录状态已变化，请重新登录", code: "SESSION_CHANGED" },
      { status: 401 },
    );
    res.headers.set("X-Verba-Session", "changed");
    if (!requireAuth && !user && token) res.cookies.delete(COOKIE_NAME);
    return res;
  }
  return runWithUserDbId(user?.id ?? 1, fn);
}

export function mayManageModels(user: AuthUser | null) {
  return user?.role === "admin" && user.username === "sen";
}

export function withModelAdmin(fn: () => Promise<Response>) {
  return withUserDb(async () => {
    const user = await getCurrentUser();
    if (!mayManageModels(user)) return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
    return fn();
  });
}
