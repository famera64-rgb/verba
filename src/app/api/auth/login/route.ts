import { NextResponse } from "next/server";
import { getAuthDb } from "@/lib/db";
import { verifyPassword, setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };
    const username = (body.username || "").trim().toLowerCase();
    const password = body.password || "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "请输入用户名和密码" },
        { status: 400 }
      );
    }

    const db = getAuthDb();
    const row = db
      .prepare(
        "SELECT id, username, password_hash, display_name, role FROM users WHERE username = ?"
      )
      .get(username) as Record<string, unknown> | undefined;

    if (!row || !verifyPassword(password, String(row.password_hash || ""))) {
      return NextResponse.json(
        { error: "用户名或密码错误" },
        { status: 401 }
      );
    }

    const userId = Number(row.id);
    await setSessionCookie(userId);

    return NextResponse.json({
      user: {
        id: userId,
        username: String(row.username),
        displayName: String(row.display_name || row.username),
        role: String(row.role || "user"),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "登录失败" },
      { status: 500 }
    );
  }
}
