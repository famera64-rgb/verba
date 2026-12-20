import {memberState} from "@/lib/beta";
import { getAuthDb } from "@/lib/db";
import { getCurrentUser, hashPassword, recordLogin } from "@/lib/auth";
import { accepts, recoveryDigest } from "@/lib/enrollment";

export async function POST(req: Request) {
  if(!accepts(req) || await getCurrentUser())return Response.json({error:"请先退出当前账号"},{status:403});
  const body=await req.json().catch(()=>null);
  if(typeof body?.password!=="string"||body.password.length<8||body.password.length>128||
     typeof body.code!=="string"||body.code.length>80)
    return Response.json({error:"请填写恢复码和 8–128 位新密码"},{status:400});
  const code=body.code.trim().toLowerCase();
  const digest=recoveryDigest(code);
  const db=getAuthDb();
  const row=db.prepare("SELECT user_id,username FROM first_use JOIN users ON users.id=user_id WHERE ready=1 AND recovery=?").get(digest);
  if(!row)return Response.json({error:"恢复码无效或已使用"},{status:400});
  if(memberState(Number(row.user_id))==="blocked")return Response.json({error:"账号已暂停，请联系管理员"},{status:403});
  db.exec("BEGIN IMMEDIATE");
  try{
    const consumed=db.prepare("UPDATE first_use SET recovery=NULL,protected=1,ticket=NULL WHERE user_id=? AND recovery=?").run(row.user_id,digest);
    if(!consumed.changes){
      db.exec("ROLLBACK");
      return Response.json({error:"恢复码无效或已使用"},{status:400});
    }
    db.prepare("UPDATE users SET password_hash=? WHERE id=?").run(hashPassword(body.password),row.user_id);
    db.exec("COMMIT");
  }catch(e){db.exec("ROLLBACK");throw e}
  recordLogin(String(row.username),true);
  return Response.json({username:row.username},{headers:{"Cache-Control":"no-store"}});
}
