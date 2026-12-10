import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { withUserDb } from "@/lib/auth";
import type { PronunciationResult, PronunciationWordScore } from "@/lib/types";

export const dynamic = "force-dynamic";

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
  if (!resp || resp.Error) return null;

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

  return {
    engine: "tencent_soe",
    overallScore: Math.round(Number(resp.SuggestedScore ?? 0)),
    accuracyScore: Math.round(Number(resp.PronAccuracy ?? 0)),
    fluencyScore: Math.round(Number(resp.PronFluency ?? 0) * 100),
    completenessScore: Math.round(Number(resp.PronCompletion ?? 0) * 100),
    words,
  };
}

export async function POST(request: NextRequest) {
  return withUserDb(async () => {
    const body = (await request.json()) as {
      refText?: string;
      transcript?: string;
      audioBase64?: string;
      voiceFileType?: number;
    };

    const refText = (body.refText || "").trim();
    if (!refText) {
      return NextResponse.json({ error: "缺少参考文本" }, { status: 400 });
    }

    // Try Tencent Cloud SOE if audio & credentials are available
    if (body.audioBase64) {
      try {
        const soeResult = await callTencentSOE({
          refText,
          audioBase64: body.audioBase64,
          voiceFileType: body.voiceFileType ?? 2,
        });
        if (soeResult) {
          return NextResponse.json({ result: soeResult });
        }
      } catch {
        // Gracefully fall back to browser transcript alignment
      }
    }

    const transcript = (body.transcript || "").trim();
    const fallback = alignWords(refText, transcript);
    return NextResponse.json({ result: fallback });
  });
}
