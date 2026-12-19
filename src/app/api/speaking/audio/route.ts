import { NextRequest, NextResponse } from "next/server";
import { withUserDb } from "@/lib/auth";
import { readRecording, RecordingError, saveRecording } from "@/lib/recordings";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return withUserDb(async () => {
    try {
      if (Number(request.headers.get("content-length")) > 2 * 1024 * 1024 + 65536)
        throw new RecordingError("单条录音不能超过 2MB", 413);
      const data = await request.formData();
      const audio = data.get("audio");
      if (!(audio instanceof Blob)) throw new RecordingError("缺少音频数据");
      const audioUrl = await saveRecording(audio, Number(data.get("messageId")),String(data.get("turnId")??""));
      return NextResponse.json({ audioUrl });
    } catch (err) {
      if (err instanceof RecordingError)
        return NextResponse.json({ error: err.message }, { status: err.status });
      return NextResponse.json({ error: "保存录音失败" }, { status: 500 });
    }
  });
}

export async function GET(request: NextRequest) {
  return withUserDb(async () => {
    const audio = readRecording(request.nextUrl.searchParams.get("file") ?? "");
    if (!audio) return NextResponse.json({ error: "录音不可用" }, { status: 404 });
    return new NextResponse(audio.data, {
      headers: {
        "Content-Type": audio.type,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  });
}
