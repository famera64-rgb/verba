import {
  withUserDb,
  getCurrentUser,
  verifyPassword,
  hashPassword,
  setSessionCookie,
  loginDelay,
  recordLogin,
} from "@/lib/auth";
import { identity, validHandle } from "@/lib/enrollment";
import { getAuthDb } from "@/lib/db";
export function PUT(req: Request) {
  return withUserDb(async () => {
    const body = await req.json().catch(() => null);
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "请先登录" }, { status: 401 });
    const name = typeof body?.displayName === "string" ? body.displayName.trim() : "";
    const passwordOnly = !!body?.newPassword && body.displayName === undefined;
    if(!passwordOnly && identity(user.id)&&!validHandle(name))return Response.json({error:"用户名需以英文字母开头，限 1–20 位英文字母、数字或下划线"},{status:400});
    if (!passwordOnly && (!name || name.length > 40))
      return Response.json({ error: "昵称需为 1–40 个字符" }, { status: 400 });
    const db = getAuthDb();
    if (body.newPassword) {
      if (
        typeof body.newPassword !== "string" ||
        body.newPassword.length < 8 ||
        body.newPassword.length > 128 ||
        typeof body.password !== "string" ||
        body.password.length > 256
      )
        return Response.json({ error: "请填写当前密码和 8–128 位新密码" }, { status: 400 });
      if (loginDelay(user.username))
        return Response.json({ error: "尝试次数过多，请稍后再试" }, { status: 429 });
      const row = db.prepare("SELECT password_hash FROM users WHERE id=?").get(user.id);
      const ok = !!row && verifyPassword(body.password, String(row.password_hash));
      recordLogin(user.username, ok);
      if (!ok) return Response.json({ error: "当前密码有误" }, { status: 400 });
      db.prepare("UPDATE users SET display_name=COALESCE(?,display_name),password_hash=? WHERE id=?").run(
        passwordOnly ? null : name,
        hashPassword(body.newPassword),
        user.id,
      );
      db.prepare("UPDATE first_use SET recovery=NULL,ticket=NULL WHERE user_id=?").run(user.id);
      await setSessionCookie(user.id);
    } else db.prepare("UPDATE users SET display_name=? WHERE id=?").run(name, user.id);
    return Response.json({ ok: true });
  });
}
