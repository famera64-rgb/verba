import { getCurrentUser, withUserDb, setSessionCookie, verifyPassword, hashPassword, loginDelay, recordLogin } from "@/lib/auth";
import { getAuthDb } from "@/lib/db";
import { accepts, identity, recoveryDigest, newCode } from "@/lib/enrollment";

export function POST(req: Request) {
  return withUserDb(async()=>{
    const data=await req.json().catch(()=>null);
    const user=await getCurrentUser();
    if(!data || !user || !accepts(req) || req.headers.get("X-Verba-Account")!==String(user.id))
      return Response.json({error:"请刷新后再试"},{status:403});
    const account=identity(user.id), db=getAuthDb();
    if(!account)return Response.json({error:"请在个人资料中修改密码"},{status:400});
    if(data.action==="tour" && ["study","read","live","done"].includes(data.phase)){
      // A late request from a different tab may not rewind a completed tour.
      db.prepare("UPDATE first_use SET phase=? WHERE user_id=? AND instr('study read live done',phase)<instr('study read live done',?)").run(data.phase,user.id,data.phase);
      return Response.json({ok:true});
    }
    if(data.action!=="code"&&data.action!=="password")return Response.json({error:"未知操作"},{status:400});
    if(account.passwordSet){
      if(data.action==="password")return Response.json({error:"请在个人资料中修改密码"},{status:409});
      if(loginDelay(user.username))return Response.json({error:"请稍后重试"},{status:429});
      const hash=db.prepare("SELECT password_hash FROM users WHERE id=?").get(user.id)?.password_hash;
      const ok=typeof data.password==="string"&&data.password.length<=128&&verifyPassword(data.password,String(hash));
      recordLogin(user.username,ok);
      if(!ok)return Response.json({error:"请先验证当前密码"},{status:400});
    }
    if(data.action==="code"){
      const code=newCode();
      db.prepare("UPDATE first_use SET recovery=?,ticket=NULL WHERE user_id=?").run(recoveryDigest(code),user.id);
      return Response.json({code},{headers:{"Cache-Control":"no-store"}});
    }
    if(typeof data.password!=="string"||data.password.length<8||data.password.length>128)
      return Response.json({error:"请设置 8–128 位密码"},{status:400});
    db.exec("BEGIN IMMEDIATE");
    try{
      const changed=db.prepare("UPDATE users SET password_hash=? WHERE id=? AND password_hash='!'").run(hashPassword(data.password),user.id);
      if(!changed.changes){
        db.exec("ROLLBACK");
        return Response.json({error:"密码已设置，请刷新查看。"},{status:409});
      }
      db.prepare("UPDATE first_use SET protected=1,ticket=NULL WHERE user_id=?").run(user.id);
      db.exec("COMMIT");
    }catch(e){db.exec("ROLLBACK");throw e}
    await setSessionCookie(user.id);
    return Response.json({ok:true});
  });
}
