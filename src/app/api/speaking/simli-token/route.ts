import { NextRequest, NextResponse } from "next/server";
import { generateIceServers, generateSimliSessionToken } from "simli-client";
import { withUserDb } from "@/lib/auth";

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
      faceId?: string;
    };
    const faceId = (body.faceId || "").trim() || DEFAULT_FACE_ID;

    try {
      const [tokenResp, iceServers] = await Promise.all([
        generateSimliSessionToken({
          apiKey,
          config: {
            faceId,
            handleSilence: true,
            maxSessionLength: 600,
            maxIdleTime: 180,
          },
        }),
        generateIceServers(apiKey).catch(() => null),
      ]);

      return NextResponse.json({
        configured: true,
        session_token: tokenResp.session_token,
        iceServers,
        faceId,
      });
    } catch (err) {
      return NextResponse.json(
        {
          configured: true,
          error: err instanceof Error ? err.message : "连接 Simli 服务失败",
        },
        { status: 502 }
      );
    }
  });
}
