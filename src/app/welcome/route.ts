import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { enrollmentEnabled, ticketCookie } from "@/lib/enrollment";
import { getCurrentUser } from "@/lib/auth";
import { secureCookies } from "@/lib/session-policy";

export async function GET(req:NextRequest) {
  if(!enrollmentEnabled)return new Response(null,{status:404});
  if(await getCurrentUser())return new Response(null,{status:303,headers:{Location:"/"}});
  const sample=req.nextUrl.searchParams.has("sample");
  const dir=process.cwd()+"/docs/brand-onboarding/";
  const html=await readFile(dir+(sample?"Verba-Start.html":"Entry.html"),"utf8");
  const response=new NextResponse(html,{headers:{
    "Content-Type":"text/html; charset=utf-8","Cache-Control":"private, no-store","X-Frame-Options":"DENY",
    "Referrer-Policy":"no-referrer",
  }});
  if(!sample&&!/^[a-f0-9]{48}$/.test(req.cookies.get(ticketCookie)?.value||""))
    response.cookies.set(ticketCookie,randomBytes(24).toString("hex"),{httpOnly:true,sameSite:"lax",secure:secureCookies,path:"/",maxAge:3600});
  return response;
}
