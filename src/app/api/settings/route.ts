import {validSpelling} from "@/lib/spelling-preferences";
import { validProfile } from "@/lib/learning-profile";
import { withUserDb } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { getRawSettings, saveSettings } from "@/lib/db";
import type { AppSettings } from "@/lib/types";

function personal({
  dailyWordGoal,
  reviewLimit,
  reviewMode,
  spelling,
  repeats,
  gap,
  speechAccent,
  speechRate,
  autoSpeak,
  englishLevel,
  learningGoal,
  targetBand,
}: AppSettings) {
  return {
    dailyWordGoal,
    reviewLimit,
    reviewMode,
    spelling,
    repeats,
    gap,
    speechAccent,
    speechRate,
    autoSpeak,
    englishLevel,
    learningGoal,
    targetBand,
  };
}

export const dynamic = "force-dynamic";

export async function GET() {
  return withUserDb(async () => {
    try {
      return NextResponse.json(personal(getRawSettings()));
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

      if ("activeProvider" in body || "providers" in body)
        return NextResponse.json({ error: "请使用管理员入口配置模型" }, { status: 403 });
      if (!validProfile(body))
        return NextResponse.json({ error: "无效的英语水平或学习目标" }, { status: 400 });
      if (body.spelling !== undefined && !validSpelling(body.spelling))
        return NextResponse.json({error:"无效的拼写偏好"}, {status:400});
      const updated: AppSettings = {
        ...current,
        spelling: body.spelling ?? current.spelling,
        englishLevel: body.englishLevel === undefined ? current.englishLevel : body.englishLevel,
        learningGoal: body.learningGoal === undefined ? current.learningGoal : body.learningGoal,

        dailyWordGoal: Math.min(
          50,
          Math.max(3, Number.isInteger(body.dailyWordGoal) ? body.dailyWordGoal! : current.dailyWordGoal),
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
      return NextResponse.json(personal(publicResult));
    } catch (err) {
      console.error("PUT /api/settings error:", err);
      return NextResponse.json({ error: "保存设置失败" }, { status: 500 });
    }
  });
}
