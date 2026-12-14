import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { DB_DIR } from "@/lib/db";
import { catalog } from "@/lib/speech-catalog";
import { ensureClip, speechKey } from "@/lib/speech-library";

import { speechCache as CACHE_DIR, trimSpeechCache } from "@/lib/storage-maintenance";

export const dynamic = "force-dynamic";

const VOICE_MAP: Record<string, string> = {
  "en-GB": "en-GB-LibbyNeural",
  "en-US": "en-US-AvaMultilingualNeural",
};

const ALLOWED_VOICES = new Set([
  "en-US-EmmaMultilingualNeural",
  "en-GB-LibbyNeural",
  "en-GB-SoniaNeural",
  "en-GB-RyanNeural",
  "en-US-AvaMultilingualNeural",
  "en-US-AndrewMultilingualNeural",
  "en-US-BrianMultilingualNeural",
  "en-US-AriaNeural",
  "en-US-GuyNeural",
]);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawText = searchParams.get("text")?.trim() ?? "";
    const accent = searchParams.get("accent") === "en-US" ? "en-US" : "en-GB";
    const requestedVoice = searchParams.get("voice")?.trim() ?? "";

    if (!rawText) {
      return NextResponse.json({ error: "Missing text" }, { status: 400 });
    }

    const text = rawText.slice(0, 1200);
    const voice =
      requestedVoice && ALLOWED_VOICES.has(requestedVoice)
        ? requestedVoice
        : (VOICE_MAP[accent] ?? VOICE_MAP["en-GB"]);
    const hash = speechKey(voice, text);

    // 0. Permanent fixed speech library hit (never evicted, silence-trimmed & loudnorm-mastered)
    const fixedClip = catalog.get(hash);
    if (fixedClip) {
      const fixedBuf = await ensureClip(DB_DIR, fixedClip);
      return new NextResponse(new Uint8Array(fixedBuf), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-TTS-Cache": "FIXED",
        },
      });
    }

    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }

    const cacheFile = path.join(CACHE_DIR, `${hash}.mp3`);

    // 1. Instant disk cache hit (0ms)
    if (fs.existsSync(cacheFile)) {
      const buf = fs.readFileSync(cacheFile);
      return new NextResponse(buf, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-TTS-Cache": "HIT",
        },
      });
    }

    // 2. Synthesize via Microsoft Edge Neural TTS
    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(text);
    const chunks: Buffer[] = [];

    await new Promise<void>((resolve, reject) => {
      audioStream.on("data", (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
      audioStream.on("end", () => resolve());
      audioStream.on("error", (err: Error) => reject(err));
    });

    const audioBuffer = Buffer.concat(chunks);
    if (audioBuffer.length === 0) {
      return NextResponse.json({ error: "Empty TTS audio" }, { status: 502 });
    }

    // Persist to local disk cache
    try {
      fs.writeFileSync(cacheFile, audioBuffer);
      void trimSpeechCache();
    } catch {
      // ignore disk write error
    }

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-TTS-Cache": "MISS",
      },
    });
  } catch (err) {
    console.error("GET /api/tts error:", err);
    return NextResponse.json({ error: "TTS synthesis failed" }, { status: 502 });
  }
}
