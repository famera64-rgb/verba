import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

export const dynamic = "force-dynamic";

const CACHE_DIR = path.join(process.cwd(), "data", "tts-cache");

const VOICE_MAP: Record<string, string> = {
  "en-GB": "en-GB-SoniaNeural",
  "en-US": "en-US-AriaNeural",
};

const ALLOWED_VOICES = new Set<string>([
  "en-GB-SoniaNeural",
  "en-GB-RyanNeural",
  "en-GB-LibbyNeural",
  "en-GB-ThomasNeural",
  "en-US-AriaNeural",
  "en-US-GuyNeural",
  "en-US-JennyNeural",
  "en-US-ChristopherNeural",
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
        : VOICE_MAP[accent] ?? VOICE_MAP["en-GB"];
    const hash = crypto
      .createHash("sha256")
      .update(`${voice}:${text}`)
      .digest("hex");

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
          "Content-Length": String(buf.length),
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-TTS-Cache": "HIT",
          "X-TTS-Voice": voice,
        },
      });
    }

    // 2. Stream via Microsoft Edge Neural TTS while caching to disk
    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(text);
    const chunks: Buffer[] = [];

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        audioStream.on("data", (chunk: Buffer) => {
          const buf = Buffer.from(chunk);
          chunks.push(buf);
          try {
            controller.enqueue(new Uint8Array(buf));
          } catch {
            // client closed connection
          }
        });
        audioStream.on("end", () => {
          const audioBuffer = Buffer.concat(chunks);
          if (audioBuffer.length > 0) {
            try {
              fs.writeFileSync(cacheFile, audioBuffer);
            } catch {
              // ignore disk write error
            }
          }
          try {
            controller.close();
          } catch {
            // already closed
          }
        });
        audioStream.on("error", (err: Error) => {
          try {
            controller.error(err);
          } catch {
            // already closed
          }
        });
      },
      cancel() {
        try {
          audioStream.destroy();
        } catch {
          // ignore
        }
      },
    });

    return new NextResponse(stream, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-TTS-Cache": "MISS",
        "X-TTS-Voice": voice,
      },
    });
  } catch (err) {
    console.error("GET /api/tts error:", err);
    return NextResponse.json({ error: "TTS synthesis failed" }, { status: 502 });
  }
}
