import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { withUserDb } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const AUDIO_DIR = path.join(process.cwd(), "data", "user-audio");
const MAX_BYTES = 2 * 1024 * 1024; // 2MB limit

export async function POST(request: NextRequest) {
  return withUserDb(async () => {
    try {
      const formData = await request.formData();
      const file = formData.get("audio") as Blob | null;
      const messageId = Number(formData.get("messageId") || 0);

      if (!file || file.size === 0) {
        return NextResponse.json({ error: "缺少音频数据" }, { status: 400 });
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json({ error: "单条录音不能超过 2MB" }, { status: 400 });
      }

      if (!fs.existsSync(AUDIO_DIR)) {
        fs.mkdirSync(AUDIO_DIR, { recursive: true });
      }

      const ext = file.type.includes("mp4") ? "m4a" : "webm";
      const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(path.join(AUDIO_DIR, fileName), buffer);

      const audioUrl = `/api/speaking/audio?file=${fileName}`;
      if (messageId > 0) {
        const db = getDb();
        db.prepare("UPDATE speaking_messages SET audio_url = ? WHERE id = ?").run(
          audioUrl,
          messageId
        );
      }

      return NextResponse.json({ audioUrl });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "保存录音失败" },
        { status: 500 }
      );
    }
  });
}

export async function GET(request: NextRequest) {
  return withUserDb(async () => {
    const file = (request.nextUrl.searchParams.get("file") || "").trim();
    // Strict filename validation to prevent path traversal
    if (!/^[a-zA-Z0-9_-]+\.(webm|m4a|ogg)$/.test(file)) {
      return NextResponse.json({ error: "非法文件名" }, { status: 400 });
    }
    const fullPath = path.join(AUDIO_DIR, file);
    if (!fs.existsSync(fullPath)) {
      return NextResponse.json({ error: "录音文件不存在" }, { status: 404 });
    }
    const data = fs.readFileSync(fullPath);
    const contentType = file.endsWith(".m4a") ? "audio/mp4" : "audio/webm";
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=31536000",
      },
    });
  });
}
