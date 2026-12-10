import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAuthDb, runWithUserDbId } from "./db";

const COOKIE_NAME = "verba_session";
const AUTH_SECRET =
  process.env.VERBA_AUTH_SECRET || "verba-local-dev-secret-change-in-prod";

export interface AuthUser {
  id: number;
  username: string;
  displayName: string;
  role: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signSessionToken(userId: number): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): number | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(payload)
    .digest("base64url");
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as { uid?: number };
    return typeof parsed.uid === "number" ? parsed.uid : null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: number) {
  const token = signSessionToken(userId);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function withUserDb<T extends Response>(
  fn: () => Promise<T>
): Promise<Response> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  const uid = token ? verifySessionToken(token) : null;

  if (process.env.VERBA_REQUIRE_AUTH === "true" && !uid) {
    return NextResponse.json({ error: "请先登录账号" }, { status: 401 });
  }

  const resolved = uid && uid > 1 ? uid : 1;
  return runWithUserDbId(resolved, fn);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const uid = verifySessionToken(token);
  if (!uid) return null;
  const db = getAuthDb();
  const row = db
    .prepare("SELECT id, username, display_name, role FROM users WHERE id = ?")
    .get(uid) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    username: String(row.username),
    displayName: String(row.display_name || row.username),
    role: String(row.role || "user"),
  };
}
