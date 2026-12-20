import {memberState} from "@/lib/beta";
import { NextResponse } from "next/server";
import { getAuthDb } from "@/lib/db";
import { enrollmentEnabled, accepts } from "@/lib/enrollment";
import { verifyPassword, setSessionCookie, loginDelay, recordLogin } from "@/lib/auth";

export async function POST(request: Request) {
  if(enrollmentEnabled && !accepts(request))return NextResponse.json({error:"请从本站登录"},{status:403});
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };
    const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
    const password = body.password || "";

    if (!username || username.length > 24 || typeof password !== "string" || !password) {
      return NextResponse.json({ error: "请输入用户名和密码" }, { status: 400 });
    }

    const delay = loginDelay(username);
    if (delay)
      return NextResponse.json(
        { error: "尝试次数过多，请稍后再试" },
        { status: 429, headers: { "Retry-After": String(delay) } },
      );
    const db = getAuthDb();
    const row = db
      .prepare("SELECT id, username, password_hash, display_name, role FROM users WHERE username = ?")
      .get(username) as Record<string, unknown> | undefined;

    const valid = verifyPassword(password, String(row?.password_hash ?? ""));
    recordLogin(username, !!row && valid);
    if (!row || !valid) {
      return NextResponse.json({ error: "用户名或密码错误" }, { status: 401 });
    }

    const userId = Number(row.id);
  if(memberState(userId)==="blocked")return Response.json({error:"账号已暂停，请联系管理员"},{status:403});
    await setSessionCookie(userId);

    return NextResponse.json({
      user: {
        id: userId,
        username: String(row.username),
        displayName: String(row.display_name || row.username),
        role: String(row.role || "user"),
      },
    });
  } catch {
    return NextResponse.json({ error: "登录失败，请稍后重试" }, { status: 500 });
  }
}
