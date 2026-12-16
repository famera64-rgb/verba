import { NextRequest, NextResponse } from "next/server";
import {reserveUsage,recordAvatar,QuotaError} from "@/lib/ai-usage";
import { generateIceServers, generateSimliSessionToken } from "simli-client";
import {config,calls} from "@/lib/live-settings";
import { withUserDb,getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const DEFAULT_FACE_ID = "14c60d62-6ebf-424d-b626-1f4f91c33b04";

export async function POST(request: NextRequest) {
  return withUserDb(async () => {
    const apiKey = process.env.SIMLI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { configured: false, error: "尚未配置 SIMLI_API_KEY" },
        { status: 400 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      faceId?: string;token?:string;
    };
    const user=await getCurrentUser()
    const live=calls.get(user?.id??0)
    const settings=config()
    if(!settings.enabled||!settings.avatar||!live||live.token!==body.token||live.avatar||live.faceId!==body.faceId)
      return NextResponse.json({error:"数字人未启用或已连接"},{status:403})
    let hold:ReturnType<typeof reserveUsage>;
    try{hold=reserveUsage(user!.id,"avatar",0);}
    catch(e){return NextResponse.json({error:e instanceof QuotaError?e.message:"额度服务暂不可用"},{status:429});}
    live.avatar=true
    setTimeout(()=>{live.avatar=false},15000)
    const faceId = (body.faceId || "").trim() || DEFAULT_FACE_ID;

    try {
      const [tokenResp, iceServers] = await Promise.all([
        generateSimliSessionToken({
          apiKey,
          config: {
            faceId,
            handleSilence: true,
            maxSessionLength: Math.min(600,settings.minutes*60),
            maxIdleTime: Math.min(60,settings.idle),
          },
        }),
        generateIceServers(apiKey).catch(() => null),
      ]);

      hold.settle(()=>recordAvatar(user!.id));
      return NextResponse.json({
        configured: true,
        session_token: tokenResp.session_token,
        iceServers,
        faceId,
      });
    } catch {
      return NextResponse.json(
        {
          configured: true,
          error: "数字人连接失败，请稍后重试",
        },
        { status: 502 }
      );
    } finally { hold.settle(); }
  });
}
