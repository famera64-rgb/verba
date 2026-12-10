import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getRawSettings } from "@/lib/db";
import { callLLM } from "@/lib/llm";
import type { ProviderConfig, ProviderId } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  return withUserDb(async () => {
  try {
    const body = (await req.json()) as {
      providerId?: ProviderId;
      baseUrl?: string;
      model?: string;
      apiKey?: string;
    };

    const settings = getRawSettings();
    const id = body.providerId ?? settings.activeProvider;
    const saved = settings.providers[id];

    const effectiveKey =
      body.apiKey && body.apiKey.trim() && !body.apiKey.includes("••••")
        ? body.apiKey.trim()
        : saved.apiKey ?? "";

    const testConfig: ProviderConfig = {
      ...saved,
      baseUrl: body.baseUrl?.trim() || saved.baseUrl,
      model: body.model?.trim() || saved.model,
      apiKey: effectiveKey,
    };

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
      }
    );
    const latencyMs = Date.now() - started;

    return NextResponse.json({
      ok: true,
      provider: testConfig.name,
      model: testConfig.model,
      latencyMs,
      reply,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "连接测试失败，请检查 Base URL 和 API Key";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }

  });
}
