import { currentOwner, getDb, mapSpeakingMessageRow } from "@/lib/db";
import { recordPlatformSoeUsage, estimateSoeMicro, reserveUsage, QuotaError } from "@/lib/ai-usage";
import { compareReading } from "@/lib/read-aloud";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { withUserDb } from "@/lib/auth";
import type {
  PronunciationLinkingTip,
  PronunciationPhonemeTip,
  PronunciationResult,
  PronunciationWordScore,
} from "@/lib/types";

export const dynamic = "force-dynamic";

const PHONEME_HINTS: Record<string, string> = {
  th: "舌尖轻抵上下齿间轻吹气，避免发成 /s/ 或 /z/",
  dh: "舌尖轻抵上下齿间并振动声带，避免发成 /d/ 或 /z/",
  r: "舌尖微卷悬空不碰上颚，双唇略收圆",
  l: "舌尖顶住上齿龈，词尾 /l/ 保持舌尖上抬",
  v: "上齿轻咬下唇内侧并振动声带，区分于 /w/",
  w: "双唇收圆向前突出，避免咬唇发成 /v/",
  ae: "嘴角向两侧拉开、下巴压低，发饱满梅花音",
  ih: "短促放松的 /ɪ/，不要拉长成中文“衣”",
  iy: "嘴角微拉、清晰饱满的长元音 /iː/",
  sh: "双唇略前突，气流从舌面与硬腭间摩擦送出",
  ch: "爆破后接摩擦，短促有力不拖音",
  ng: "舌后部抬起抵住软腭，气流从鼻腔送出",
};

function getPhonemeTip(rawPhone: string): string {
  const key = rawPhone.toLowerCase().replace(/[^a-z]/g, "");
  return PHONEME_HINTS[key] ?? "注意该音节口型饱满、重音落点清晰";
}

function isConsonantEnd(word: string): boolean {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  return w.length >= 2 && /[bcdfghjklmnpqrstvwxyz]$/.test(w) && !/[aeiou]e$/.test(w);
}

function isVowelStart(word: string): boolean {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  return w.length >= 1 && /^[aeiou]/.test(w);
}

function detectLinkingTips(
  words: Array<{ word: string; beginMs?: number; endMs?: number }>
): PronunciationLinkingTip[] {
  const tips: PronunciationLinkingTip[] = [];
  for (let i = 0; i < words.length - 1 && tips.length < 2; i++) {
    const a = words[i];
    const b = words[i + 1];
    if (!a.word || !b.word) continue;
    if (/[,.!?;:]$/.test(a.word)) continue;
    if (isConsonantEnd(a.word) && isVowelStart(b.word)) {
      const hasTiming =
        typeof a.endMs === "number" &&
        typeof b.beginMs === "number" &&
        b.beginMs >= a.endMs;
      const gapMs = hasTiming ? Math.round(b.beginMs! - a.endMs!) : undefined;
      if (gapMs === undefined || gapMs >= 80) {
        const cleanA = a.word.replace(/[^a-zA-Z']/g, "");
        const cleanB = b.word.replace(/[^a-zA-Z']/g, "");
        tips.push({
          phrase: `${cleanA} ${cleanB}`,
          hint:
            gapMs !== undefined
              ? `中间停顿 ${gapMs}ms，可将尾辅音自然滑向下一词元音`
              : "辅元相邻，可将前词尾辅音自然连到后词元音开头",
          ...(gapMs !== undefined ? { gapMs } : {}),
        });
      }
    }
  }
  return tips;
}

function normalizeWord(w: string): string {
  return w.toLowerCase().replace(/[^a-z0-9']/g, "");
}

function alignWords(refText: string, transcript: string): PronunciationResult {
  const refWords = refText.trim().split(/\s+/).filter(Boolean);
  const spokenSet = new Set(
    transcript
      .trim()
      .split(/\s+/)
      .map(normalizeWord)
      .filter(Boolean)
  );
  const spokenList = transcript
    .trim()
    .split(/\s+/)
    .map(normalizeWord)
    .filter(Boolean);

  let matched = 0;
  const words: PronunciationWordScore[] = refWords.map((raw) => {
    const norm = normalizeWord(raw);
    if (!norm) {
      return { word: raw, accuracy: 100, status: "good" };
    }
    if (spokenSet.has(norm)) {
      matched++;
      return { word: raw, accuracy: 95, status: "good" };
    }
    // Partial prefix/stem match
    const partial = spokenList.some(
      (s) =>
        s.length >= 3 &&
        norm.length >= 3 &&
        (s.startsWith(norm.slice(0, 3)) || norm.startsWith(s.slice(0, 3)))
    );
    if (partial) {
      matched += 0.6;
      return { word: raw, accuracy: 72, status: "fair" };
    }
    return { word: raw, accuracy: 35, status: "missing" };
  });

  const completeness = refWords.length
    ? Math.round((matched / refWords.length) * 100)
    : 0;
  const accuracy = Math.min(100, Math.max(20, completeness));
  const fluency = spokenList.length > 0 ? Math.min(100, Math.round(accuracy * 0.95 + 5)) : 0;
  const overall = Math.round(accuracy * 0.5 + fluency * 0.25 + completeness * 0.25);

  return {
    engine: "browser_align",
    overallScore: overall,
    accuracyScore: accuracy,
    fluencyScore: fluency,
    completenessScore: completeness,
    words,
    linkingTips: detectLinkingTips(words.map((w) => ({ word: w.word }))),
    transcript,
  };
}

function sha256Hex(str: string): string {
  return crypto.createHash("sha256").update(str).digest("hex");
}

function hmacSha256(key: Buffer | string, msg: string): Buffer {
  return crypto.createHmac("sha256", key).update(msg).digest();
}

async function callTencentSOE(params: {
  refText: string;
  audioBase64: string;
  voiceFileType: number; // 1:raw/pcm, 2:wav, 3:mp3
}): Promise<PronunciationResult | null> {
  const secretId = process.env.TENCENT_SOE_SECRET_ID?.trim();
  const secretKey = process.env.TENCENT_SOE_SECRET_KEY?.trim();
  if (!secretId || !secretKey) return null;

  const host = "soe.tencentcloudapi.com";
  const service = "soe";
  const action = "TransmitOralProcessWithInit";
  const version = "2018-07-24";
  const timestamp = Math.floor(Date.now() / 1000);
  const date = new Date(timestamp * 1000).toISOString().slice(0, 10);

  const payloadObj = {
    SeqId: 1,
    IsEnd: 1,
    VoiceFileType: params.voiceFileType,
    VoiceEncodeType: 1,
    UserVoiceData: params.audioBase64,
    SessionId: `verba-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    RefText: params.refText,
    WorkMode: 1, // 1 = sentence mode
    EvalMode: 1, // 1 = sentence
    ScoreCoeff: 2.0,
    ServerType: 0, // 0 = English
    TextMode: 0,
  };
  const payload = JSON.stringify(payloadObj);

  const canonicalHeaders = `content-type:application/json; charset=utf-8\nhost:${host}\nx-tc-action:${action.toLowerCase()}\n`;
  const signedHeaders = "content-type;host;x-tc-action";
  const canonicalRequest = [
    "POST",
    "/",
    "",
    canonicalHeaders,
    signedHeaders,
    sha256Hex(payload),
  ].join("\n");

  const credentialScope = `${date}/${service}/tc3_request`;
  const stringToSign = [
    "TC3-HMAC-SHA256",
    String(timestamp),
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const secretDate = hmacSha256(`TC3${secretKey}`, date);
  const secretService = hmacSha256(secretDate, service);
  const secretSigning = hmacSha256(secretService, "tc3_request");
  const signature = crypto
    .createHmac("sha256", secretSigning)
    .update(stringToSign)
    .digest("hex");

  const authorization = `TC3-HMAC-SHA256 Credential=${secretId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(`https://${host}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      Host: host,
      "X-TC-Action": action,
      "X-TC-Version": version,
      "X-TC-Timestamp": String(timestamp),
      Authorization: authorization,
    },
    body: payload,
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    Response?: {
      Error?: { Code: string; Message: string };
      SuggestedScore?: number;
      PronAccuracy?: number;
      PronFluency?: number;
      PronCompletion?: number;
      Words?: Array<{
        Word?: string;
        PronAccuracy?: number;
        MatchTag?: number;
      }>;
    };
  };

  const resp = data.Response;
  if (!resp || resp.Error) {
    console.warn(
      "[speaking.pronunciation]",
      JSON.stringify({
        stage: "soe_legacy",
        reason: resp?.Error?.Code || "empty_response",
      }),
    );
    return null;
  }

  const words: PronunciationWordScore[] = (resp.Words || []).map((w) => {
    const acc = Math.round(Number(w.PronAccuracy ?? 0));
    const status: PronunciationWordScore["status"] =
      w.MatchTag === 2
        ? "missing"
        : acc >= 80
          ? "good"
          : acc >= 60
            ? "fair"
            : "poor";
    return {
      word: String(w.Word || ""),
      accuracy: Math.max(0, Math.min(100, acc)),
      status,
    };
  });

  const clampScore = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
  return {
    engine: "tencent_soe",
    overallScore: clampScore(Number(resp.SuggestedScore ?? 0)),
    accuracyScore: clampScore(Number(resp.PronAccuracy ?? 0)),
    fluencyScore: clampScore(Number(resp.PronFluency ?? 0) * 100),
    completenessScore: clampScore(Number(resp.PronCompletion ?? 0) * 100),
    words,
  };
}

async function callTencentSOENew(params: {
  refText: string;
  audioBase64: string;
}): Promise<PronunciationResult | null> {
  const secretId = process.env.TENCENT_SOE_SECRET_ID?.trim();
  const secretKey = process.env.TENCENT_SOE_SECRET_KEY?.trim();
  const appId = process.env.TENCENT_SOE_APP_ID?.trim();
  if (!secretId || !secretKey || !appId) return null;

  const ts = Math.floor(Date.now() / 1000);
  const voiceId = `verba-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const queryParams: Record<string, string> = {
    secretid: secretId,
    timestamp: String(ts),
    expired: String(ts + 3600),
    nonce: String(Math.floor(Math.random() * 1000000000)),
    voice_id: voiceId,
    voice_format: "1", // SOE-New WebSocket: 0=PCM, 1=WAV (16kHz 16-bit mono), 2=MP3
    ref_text: params.refText,
    eval_mode: "1", // 1 = sentence mode
    score_coeff: "2.0",
    server_engine_type: "16k_en",
    text_mode: "0",
  };

  const sortedKeys = Object.keys(queryParams).sort();
  const signQuery = sortedKeys.map((k) => `${k}=${queryParams[k]}`).join("&");
  const signStr = `soe.cloud.tencent.com/soe/api/${appId}?${signQuery}`;
  const signature = crypto
    .createHmac("sha1", secretKey)
    .update(signStr)
    .digest("base64");

  const urlQuery =
    sortedKeys
      .map((k) => `${k}=${encodeURIComponent(queryParams[k])}`)
      .join("&") + `&signature=${encodeURIComponent(signature)}`;
  const wsUrl = `wss://soe.cloud.tencent.com/soe/api/${appId}?${urlQuery}`;

  const audioBuf = Buffer.from(params.audioBase64, "base64");
  if (audioBuf.length === 0) return null;

  const startedAt = Date.now();
  const chunkSize = 6400; // 200ms of 16kHz 16-bit mono PCM
  const chunkIntervalMs = 105; // <= ~1.9s audio per wall-clock second (well under Tencent's 3s/s limit)
  const timeoutMs = Math.max(15000, Math.ceil((audioBuf.length / chunkSize) * chunkIntervalMs) + 10000);

  return new Promise<PronunciationResult | null>((resolve) => {
    let settled = false;
    const finish = (val: PronunciationResult | null, reason?: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (!val && reason) {
        console.warn(
          "[speaking.pronunciation]",
          JSON.stringify({
            stage: "soe_new",
            reason,
            bytes: audioBuf.length,
            ms: Date.now() - startedAt,
          }),
        );
      }
      try {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      } catch {
        // ignore
      }
      resolve(val);
    };

    const ws = new WebSocket(wsUrl);
    const timeout = setTimeout(() => finish(null, "timeout"), timeoutMs);

    ws.onopen = () => {
      let offset = 0;
      const sendNext = () => {
        if (settled || ws.readyState !== WebSocket.OPEN) return;
        if (offset < audioBuf.length) {
          const slice = audioBuf.subarray(offset, offset + chunkSize);
          offset += chunkSize;
          ws.send(slice);
          setTimeout(sendNext, chunkIntervalMs);
        } else {
          ws.send(JSON.stringify({ type: "end" }));
        }
      };
      sendNext();
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data)) as {
          code?: number;
          final?: number;
          result?: {
            SuggestedScore?: number;
            PronAccuracy?: number;
            PronFluency?: number;
            PronCompletion?: number;
            Words?: Array<{
              Word?: string;
              PronAccuracy?: number;
              MatchTag?: number;
              MemBeginTime?: number;
              MemEndTime?: number;
              PhoneInfos?: Array<{
                Phone?: string;
                PronAccuracy?: number;
              }>;
            }>;
          } | null;
        };
        if (msg.code && msg.code !== 0) {
          finish(null, `code_${msg.code}`);
          return;
        }
        if (msg.final === 1 && msg.result) {
          const resp = msg.result;
          const rawWords = resp.Words || [];
          const phonemeTips: PronunciationPhonemeTip[] = [];
          const words: PronunciationWordScore[] = rawWords.map((w) => {
            const acc = Math.round(Number(w.PronAccuracy ?? 0));
            const status: PronunciationWordScore["status"] =
              w.MatchTag === 2
                ? "missing"
                : acc >= 80
                  ? "good"
                  : acc >= 60
                    ? "fair"
                    : "poor";
            if (phonemeTips.length < 3 && Array.isArray(w.PhoneInfos) && acc < 82) {
              const weakest = w.PhoneInfos
                .filter((p) => p.Phone && typeof p.PronAccuracy === "number")
                .sort((a, b) => Number(a.PronAccuracy) - Number(b.PronAccuracy))[0];
              if (weakest && Number(weakest.PronAccuracy) < 75 && weakest.Phone) {
                phonemeTips.push({
                  word: String(w.Word || ""),
                  phone: weakest.Phone,
                  accuracy: Math.round(Number(weakest.PronAccuracy)),
                  tip: getPhonemeTip(weakest.Phone),
                });
              }
            }
            return {
              word: String(w.Word || ""),
              accuracy: Math.max(0, Math.min(100, acc)),
              status,
            };
          });
          const linkingTips = detectLinkingTips(
            rawWords.map((w) => ({
              word: String(w.Word || ""),
              beginMs: typeof w.MemBeginTime === "number" ? w.MemBeginTime : undefined,
              endMs: typeof w.MemEndTime === "number" ? w.MemEndTime : undefined,
            }))
          );
          const clampScore = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
          finish({
            engine: "tencent_soe",
            overallScore: clampScore(Number(resp.SuggestedScore ?? 0)),
            accuracyScore: clampScore(Number(resp.PronAccuracy ?? 0)),
            fluencyScore: clampScore(Number(resp.PronFluency ?? 0) * 100),
            completenessScore: clampScore(Number(resp.PronCompletion ?? 0) * 100),
            words,
            phonemeTips,
            linkingTips,
          });
        }
      } catch {
        // ignore malformed intermediate frames
      }
    };

    ws.onerror = () => finish(null, "ws_error");
    ws.onclose = (ev) => finish(null, `ws_close_${ev.code}`);
  });
}

export async function POST(request: NextRequest) {
  return withUserDb(async () => {
    const body = (await request.json()) as {
      refText?: string;
      transcript?: string;
      audioBase64?: string;
      voiceFileType?: number;
      messageId?: number;
      attemptId?: string;
    };

    const refText = (body.refText || "").trim();
    if (!refText) {
      return NextResponse.json({ error: "缺少参考文本" }, { status: 400 });
    }

    const transcript = (body.transcript || "").trim();
    const db = getDb();
    const read = () => {
      const row=db.prepare("SELECT * FROM speaking_messages WHERE id=? AND role='user'").get(body.messageId!);
      return row && mapSpeakingMessageRow(row);
    };
    const original = body.messageId ? read() : undefined;
    const attemptId = body.attemptId;
    if (body.messageId && (!original?.feedback || !attemptId || attemptId.length>64 ||
      !transcript || transcript.length>3000 || refText.length>1500 ||
      (original.feedback.reading && original.feedback.reading.reference!==refText)))
      return NextResponse.json({error:"练习记录已变化"},{status:409});
    function respond(result:PronunciationResult) {
      if (!original || !attemptId) return NextResponse.json({result});
      const latest=read();
      const feedback=latest?.feedback;
      if (!feedback || latest?.sessionId!==original.sessionId || latest.content!==original.content ||
          feedback.reading?.attempts.length!==original.feedback?.reading?.attempts.length)
        return NextResponse.json({error:"练习记录已更新"},{status:409});
      const match=compareReading(refText,transcript).percent;
      const reading=feedback.reading ?? {reference:refText,match,attempts:[]};
      if (!reading.attempts.some(a=>a.id===attemptId)) {
        reading.attempts.push({id:attemptId,at:Date.now(),transcript,match,result});
        feedback.reading=reading;
        db.prepare("UPDATE speaking_messages SET feedback_json=? WHERE id=?").run(JSON.stringify(feedback),original.id);
      }
      return NextResponse.json({result,reading});
    }

    if (!body.audioBase64) {
      console.warn("[speaking.pronunciation]", JSON.stringify({ stage: "input", reason: "no_audio" }));
    } else if (!process.env.TENCENT_SOE_SECRET_ID?.trim() || !process.env.TENCENT_SOE_SECRET_KEY?.trim()) {
      console.warn("[speaking.pronunciation]", JSON.stringify({ stage: "config", reason: "missing_secret" }));
    } else if (!process.env.TENCENT_SOE_APP_ID?.trim()) {
      console.warn("[speaking.pronunciation]", JSON.stringify({ stage: "config", reason: "missing_app_id" }));
    }

    const seconds=Math.max(1,Math.round(Buffer.byteLength(body.audioBase64||"", "base64")/32000));
    const owner=currentOwner();
    let hold:ReturnType<typeof reserveUsage>|undefined;
    if(body.audioBase64 && process.env.TENCENT_SOE_SECRET_ID && process.env.TENCENT_SOE_SECRET_KEY){
      try {hold=reserveUsage(owner,"soe",estimateSoeMicro(seconds));}
      catch(e){
        const result=alignWords(refText,transcript);
        result.notice=e instanceof QuotaError?e.message:"评测暂不可用，仅核对文字";
        return respond(result);
      }
    }
    try {
    // 1. Try Tencent Cloud SOE-New (WebSocket) if AppID & audio are available
    if (body.audioBase64 && process.env.TENCENT_SOE_APP_ID?.trim()) {
      try {
        const soeNewResult = await callTencentSOENew({
          refText,
          audioBase64: body.audioBase64,
        });
        if (soeNewResult) {
          hold?.settle(()=>recordPlatformSoeUsage(owner, seconds));
          return respond(soeNewResult);
        }
      } catch {
        console.warn("[speaking.pronunciation]", JSON.stringify({ stage: "soe_new", reason: "exception" }));
      }
    }

    // 2. Try legacy Tencent Cloud SOE if audio & credentials are available
    if (body.audioBase64) {
      try {
        const soeResult = await callTencentSOE({
          refText,
          audioBase64: body.audioBase64,
          voiceFileType: body.voiceFileType ?? 2,
        });
        if (soeResult) {
          hold?.settle(()=>recordPlatformSoeUsage(owner, seconds));
          return respond(soeResult);
        }
      } catch {
        console.warn("[speaking.pronunciation]", JSON.stringify({ stage: "soe_legacy", reason: "exception" }));
      }
    }


    const fallback = alignWords(refText, transcript);
    return respond(fallback);
    } finally {hold?.settle();}
  });
}
