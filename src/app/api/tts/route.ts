import {QuotaError} from "@/lib/module-usage";
import {narrationVoice} from "@/lib/speaking-presets";
import {readingLines} from "@/lib/reading-text";
import path from "node:path";
import { learningAudio } from "@/lib/learning-audio";
import {recordingPath} from "@/lib/learning-asset";
import { NextRequest, NextResponse } from "next/server";
import { DB_DIR, currentOwner, getDb, mapArticleRow } from "@/lib/db";
import { getCurrentUser, withUserDb } from "@/lib/auth";
import { catalog, fixedSceneAudio } from "@/lib/speech-catalog";
import { ensureClip, readMP3, speechKey } from "@/lib/speech-library";
import { dynamicSpeech, streamSpeech, warmSpeech } from "@/lib/dynamic-speech";
import { SPEAKING_PERSONAS, isQwenVoice } from "@/lib/speaking-presets";

export function POST(req: NextRequest) {
  return withUserDb(async () => {
    const voice = req.nextUrl.searchParams.get("warm");
    if (!voice || !SPEAKING_PERSONAS.some(p => p.voice === voice))
      return new Response(null,{status:400});
    warmSpeech(currentOwner(), voice);
    return new Response(null,{status:204});
  });
}

export const dynamic = "force-dynamic";

const VOICE_MAP = learningAudio.voices;
const ALLOWED_VOICES = new Set([
  ...SPEAKING_PERSONAS.map(p=>p.voice),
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

export function GET(req: NextRequest) {
  return withUserDb(async () => {
  const started = performance.now();
  try {
    const { searchParams } = new URL(req.url);
    const rawText = searchParams.get("text")?.trim() ?? "";
    const accent = searchParams.get("accent") === "en-GB" ? "en-GB" : "en-US";
    const requestedVoice = searchParams.get("voice")?.trim() ?? "";

    if (!rawText) {
      return NextResponse.json({ error: "Missing text" }, { status: 400 });
    }

    const text = rawText.slice(0, 1200);
    if(requestedVoice&&!ALLOWED_VOICES.has(requestedVoice))
      return NextResponse.json({error:"音色不可用"},{status:400});
    const voice =
      requestedVoice && ALLOWED_VOICES.has(requestedVoice)
        ? requestedVoice
        : (VOICE_MAP[accent] ?? VOICE_MAP["en-US"]);
    // Only published asset keys may address the optional recording pack.
    // Explicit persona voices always keep their own fixed-scene and dynamic caches.
    const asset = !requestedVoice ? recordingPath(text,accent):null;
    if (!requestedVoice) {
      if (asset) {
        const clip = await readMP3(path.join(DB_DIR, "tts-learning", ...asset));
        if (clip) return new NextResponse(new Uint8Array(clip), { headers: {
          "Content-Type": "audio/mpeg", "Cache-Control": "private, no-cache", "X-TTS-Cache": "RECORDING",
        } });
      }
    }
    const hash = speechKey(voice, text);

    const streamed = isQwenVoice(voice) && searchParams.get("stream") === "1";
    // Native audio requests cannot set X-Verba-Account.
    if (streamed && searchParams.get("viewer") !== String((await getCurrentUser())?.id ?? 0))
      return new Response(null,{status:401});
    const fixedClip = catalog.get(hash);
    if (fixedClip) {
      const fixedBuf = isQwenVoice(voice)
        ? await fixedSceneAudio(fixedClip)
        : await ensureClip(DB_DIR, fixedClip);
      return new NextResponse(new Uint8Array(fixedBuf), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-TTS-Cache": "FIXED",
        },
      });
    }

    const articleId=searchParams.get("article");
    let edition:string|undefined;
    if(articleId!==null){
      const row=getDb().prepare("SELECT * FROM articles WHERE id=?").get(Number(articleId));
      const article=row&&mapArticleRow(row);
      if(!article||requestedVoice!==(narrationVoice(accent)??"")||
        !readingLines(article.content,article.translation).some(group=>group.some(line=>line.en.trim().slice(0,1200)===text)))
        return NextResponse.json({error:"文章已变化，请重新打开"},{status:409});
      if(article.content.length>30000)return NextResponse.json({error:"文章朗读最多支持 30000 个字符"},{status:413});
      edition=speechKey(accent,article.content);
    }
    if (streamed && !edition) {
      return new Response(streamSpeech(currentOwner(),voice,text,false),{headers:{
        "Content-Type":"audio/mpeg", "Cache-Control":"private, no-store, no-transform",
        "X-Accel-Buffering":"no", "Accept-Ranges":"none",
      }});
    }
    const {bytes,source,timing}=await dynamicSpeech(currentOwner(),voice,text,false,!!asset,edition);
    return new NextResponse(new Uint8Array(bytes),{
      headers:{
        "Content-Type":"audio/mpeg",
        "Cache-Control":asset?"private, max-age=86400":"private, no-store",
        "X-TTS-Cache":source,
        "Server-Timing":[timing,"route;dur="+Math.round(performance.now()-started)].filter(Boolean).join(", "),
      }
    });
  } catch (error) {
    if(error instanceof QuotaError)return NextResponse.json({error:error.message},{status:429});
    const reason = error instanceof Error && ["Speech deadline","Incomplete MP3","Speech capacity reached"].includes(error.message)
      ? error.message : "Synthesis failed";
    console.warn("[speaking.tts]", JSON.stringify({ reason, ms: Math.round(performance.now()-started) }));
    return NextResponse.json({error:"TTS synthesis failed"},{status:502,headers:{"X-TTS-Reason":reason}});
  }
  });
}
