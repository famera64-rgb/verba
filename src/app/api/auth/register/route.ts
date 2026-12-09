import { NextResponse } from "next/server";
import { getAuthDb } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
      displayName?: string;
    };
    const username = (body.username || "").trim().toLowerCase();
    const password = body.password || "";
    const displayName = (body.displayName || "").trim() || username;

    if (!/^[a-z0-9_-]{3,24}$/.test(username)) {
      return NextResponse.json(
        { error: "用户名需为 3-24 位字母、数字、下划线或短横线" },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "密码长度至少 6 位" },
        { status: 400 }
      );
    }

    const db = getAuthDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE username = ?")
      .get(username) as { id: number } | undefined;
    if (existing) {
      return NextResponse.json({ error: "该用户名已被注册" }, { status: 409 });
    }

    const countRow = db
      .prepare("SELECT COUNT(*) as total FROM users")
      .get() as { total: number };
    const role = Number(countRow?.total || 0) === 0 ? "admin" : "user";

    const passwordHash = hashPassword(password);
    const result = db
      .prepare(
        "INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)"
      )
      .run(username, passwordHash, displayName, role);

    const userId = Number(result.lastInsertRowid);
    await setSessionCookie(userId);

    return NextResponse.json({
      user: {
        id: userId,
        username,
        displayName,
        role,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "注册失败" },
      { status: 500 }
    );
  }
}
