import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getPublicSettings, getRawSettings, saveSettings } from "@/lib/db";
import type { AppSettings, ProviderId } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return withUserDb(async () => {
    try {
      return NextResponse.json(getPublicSettings());
    } catch (err) {
      console.error("GET /api/settings error:", err);
      return NextResponse.json({ error: "读取设置失败" }, { status: 500 });
    }
  });
}

export async function PUT(req: NextRequest) {
  return withUserDb(async () => {
    try {
      const body = (await req.json()) as Partial<AppSettings>;
      const current = getRawSettings();

      const nextProviders = { ...current.providers };
      if (body.providers) {
        (Object.keys(body.providers) as ProviderId[]).forEach((id) => {
          const incoming = body.providers?.[id];
          if (!incoming || !nextProviders[id]) return;

          // Preserve existing API key if incoming apiKey is undefined (not edited)
          // If incoming apiKey is explicitly "" (empty string when clearKey is true), clear it
          const existingKey = current.providers[id].apiKey ?? "";
          let nextKey = existingKey;
          if (typeof incoming.apiKey === "string") {
            const trimmed = incoming.apiKey.trim();
            if (trimmed.length > 0 && !trimmed.includes("••••")) {
              nextKey = trimmed;
            } else if (trimmed === "__CLEAR__") {
              nextKey = "";
            }
          }

          nextProviders[id] = {
            ...nextProviders[id],
            name: incoming.name?.trim() || nextProviders[id].name,
            baseUrl: incoming.baseUrl?.trim() || nextProviders[id].baseUrl,
            model: incoming.model?.trim() || nextProviders[id].model,
            availableModels:
              Array.isArray(incoming.availableModels) && incoming.availableModels.length > 0
                ? incoming.availableModels
                : nextProviders[id].availableModels,
            apiKey: nextKey,
          };
        });
      }

      const updated: AppSettings = {
        ...current,
        activeProvider: body.activeProvider ?? current.activeProvider,
        providers: nextProviders,
        dailyWordGoal: Math.min(
          50,
          Math.max(
            3,
            Number.isInteger(body.dailyWordGoal) ? body.dailyWordGoal! : current.dailyWordGoal,
          ),
        ),
        reviewLimit: Number.isInteger(body.reviewLimit)
          ? Math.min(10000, Math.max(0, body.reviewLimit!))
          : current.reviewLimit,
        reviewMode:
          body.reviewMode && ["dictation", "spelling", "cards"].includes(body.reviewMode)
            ? body.reviewMode
            : current.reviewMode,
        repeats: [1, 2, 3].includes(body.repeats ?? 0) ? body.repeats! : current.repeats,
        gap: [1, 1.5, 2, 3].includes(body.gap ?? 0) ? body.gap! : current.gap,
        speechAccent:
          body.speechAccent === "en-US" || body.speechAccent === "en-GB"
            ? body.speechAccent
            : current.speechAccent,
        speechRate: Math.min(1.4, Math.max(0.7, Number(body.speechRate ?? current.speechRate))),
        autoSpeak: typeof body.autoSpeak === "boolean" ? body.autoSpeak : current.autoSpeak,
        targetBand: body.targetBand ?? current.targetBand,
      };

      const publicResult = saveSettings(updated);
      return NextResponse.json(publicResult);
    } catch (err) {
      console.error("PUT /api/settings error:", err);
      return NextResponse.json({ error: "保存设置失败" }, { status: 500 });
    }
  });
}
