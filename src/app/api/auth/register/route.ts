import {redeem,InviteError,betaTransaction,checkInvite} from "@/lib/beta";
import { enrollmentEnabled } from "@/lib/enrollment";
import { NextResponse } from "next/server";
import { getAuthDb } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  if(enrollmentEnabled)return NextResponse.json({error:"请从欢迎页创建学习计划"},{status:403});
  try {
    const body = (await request.json()) as {
      invite?:string; username?: string;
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
    if (typeof password !== "string" || password.length < 6) {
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

    const role = "user";

    checkInvite(body.invite);
    const passwordHash = hashPassword(password);
    const userId=betaTransaction(()=>{
    const result = db
      .prepare(
        "INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)"
      )
      .run(username, passwordHash, displayName, role);

    const id=Number(result.lastInsertRowid); redeem(body.invite,id);return id;});
    await setSessionCookie(userId);

    return NextResponse.json({
      user: {
        id: userId,
        username,
        displayName,
        role,
      },
    });
  } catch(e) {
    if(e instanceof InviteError)return NextResponse.json({error:e.message},{status:403});
    return NextResponse.json(
      { error: "注册失败，请稍后重试" },
      { status: 500 }
    );
  }
}
