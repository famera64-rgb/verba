import { withModelAdmin } from "@/lib/auth";
import {QuotaError} from "@/lib/ai-usage";
import { NextRequest, NextResponse } from "next/server";
import { modelDraft } from "@/lib/platform-models";
import { callLLM } from "@/lib/llm";
import type { ProviderId } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withModelAdmin(async () => {
    try {
      const body = (await req.json()) as {
        providerId?: ProviderId;
        baseUrl?: string;
        model?: string;
        apiKey?: string;
      };

      const testConfig = modelDraft(body);
      const started = Date.now();
      const reply = await callLLM(
        [
          {
            role: "user",
            content: 'Reply with exactly "VERBA_OK" and nothing else.',
          },
        ],
        {
          providerOverride: testConfig,
          maxTokens: 20,
          temperature: 0,
        },
      );
      const latencyMs = Date.now() - started;

      return NextResponse.json({
        ok: true,
        provider: testConfig.name,
        model: testConfig.model,
        latencyMs,
        reply,
      });
    } catch (error) {
      if(error instanceof QuotaError)return NextResponse.json({ok:false,error:error.message},{status:429});
      const message = "连接失败，请检查地址、模型与密钥";
      return NextResponse.json({ ok: false, error: message }, { status: 400 });
    }
  });
}
