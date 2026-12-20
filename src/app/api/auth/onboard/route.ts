import { InviteError } from "@/lib/beta";
import { cookies } from "next/headers";
import { getCurrentUser, setSessionCookie } from "@/lib/auth";
import { accepts, enroll, enrollmentEnabled, parsePlan, ticketCookie } from "@/lib/enrollment";

export async function POST(req:Request) {
  if(!enrollmentEnabled || !accepts(req))return Response.json({error:"当前未开放新账号"},{status:403});
  const ticket=(await cookies()).get(ticketCookie)?.value;
  if(!ticket || !/^[a-f0-9]{48}$/.test(ticket))return Response.json({error:"请启用浏览器 Cookie，再刷新重试。"},{status:400});
  if(await getCurrentUser())return Response.json({code:"SIGNED_IN",error:"已有登录账号，请刷新页面。"},{status:409});
  const body=await req.json().catch(()=>null);
  const plan=parsePlan(body);
  if(!plan)return Response.json({error:"请检查用户名和学习计划。"},{status:400});
  try{
    const id=await enroll(plan,ticket,body.invite);
    if(id===-1)return Response.json({error:"新账号创建较多，请稍后再试。"},{status:429});
    if(!id)return Response.json({error:"这份计划已提交或过期，请刷新后再试。"},{status:409});
    await setSessionCookie(id);
    (await cookies()).delete(ticketCookie);
    return Response.json({ok:true});
  }catch(e){if(e instanceof InviteError)return Response.json({error:e.message,invite:true},{status:403});return Response.json({error:"学习计划未能准备好，请保留页面重试。"},{status:503})}
}
