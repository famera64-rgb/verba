import { QuotaError } from "./ai-usage";
import { after } from "next/server";
import { randomUUID } from "node:crypto";
import { getDb, mapSpeakingMessageRow, incrementDailyLog } from "./db";
import { callLLM, LLMConfigError, type LLMDiagnostics, type LLMMessage, extractJSON } from "./llm";
import type { SpeakingFeedback } from "./types";

export type Reply = { reply: string; replyZh: string };
// Parse only a complete, ordered pair of JSON strings, never a partial sentence.
function replyPrefix(raw: string): Reply | undefined {
  const match =
    /^\s*(?:```(?:json)?\s*)?\{\s*"reply"\s*:\s*("(?:[^"\\]|\\.)*")\s*,\s*"replyZh"\s*:\s*("(?:[^"\\]|\\.)*")\s*[,}]/i.exec(
      raw,
    );
  if (!match) return;
  try {
    const reply = JSON.parse(match[1]).trim();
    if (usableReply(reply)) return { reply, replyZh: JSON.parse(match[2]).trim() };
  } catch {
    return;
  }
}

export function saveTurn(
  sessionId: number,
  content: string,
  answer: Reply,
  feedback?: SpeakingFeedback,
  completion?: Promise<string>,
  record?:(user:number,reply:number)=>void,
  targets:string[]=[],
) {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const user = db
      .prepare(
        "INSERT INTO speaking_messages(session_id,role,content,feedback_json) VALUES (?,'user',?,?) RETURNING *",
      )
      .get(sessionId, content, feedback ? JSON.stringify(feedback) : null)!;
    const ai = db
      .prepare(
        "INSERT INTO speaking_messages(session_id,role,content,reply_zh) VALUES (?,'assistant',?,?) RETURNING *",
      )
      .get(sessionId, answer.reply, answer.replyZh)!;
    db.prepare("UPDATE speaking_sessions SET review_json=NULL,updated_at=datetime('now') WHERE id=?").run(
      sessionId,
    );
    incrementDailyLog("speaking_turns", 1);
    const result = {
      userMessage: mapSpeakingMessageRow(user),
      assistantMessage: mapSpeakingMessageRow(ai),
    };
    record?.(result.userMessage.id,result.assistantMessage.id);
    if (completion) {
      finishCoaching(sessionId, result.userMessage.id, content, answer, completion, targets);
      result.userMessage.coachState = "pending";
    }
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function cleanFeedback(data: SpeakingFeedback, text: string, targets: string[]): SpeakingFeedback {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const source = norm(text);
  const notes = Array.isArray(data.grammarNotes)
    ? data.grammarNotes.filter(
        (n) =>
          typeof n?.original === "string" &&
          norm(n.original) &&
          source.includes(norm(n.original)) &&
          typeof n.fix === "string" &&
          typeof n.reason === "string",
      )
    : [];
  const detected = new Set<string>();
  for (const tw of targets) {
    const lower = tw.toLowerCase();
    const forms=[lower,lower+"s",lower+"es",lower+"ed",lower.replace(/e$/,"")+"ing",lower+"d"];
    if(forms.some(form=>(" "+source+" ").includes(" "+form+" "))) detected.add(tw);
  }
  return {
    corrected: typeof data.corrected==="string"?data.corrected:"",
    encouragement: typeof data.encouragement==="string"?data.encouragement:"",
    bandUpgrade: typeof data.bandUpgrade?.expression==="string" ? {
      expression:data.bandUpgrade.expression,
      expressionZh:typeof data.bandUpgrade.expressionZh==="string"?data.bandUpgrade.expressionZh:"",
      reason:typeof data.bandUpgrade.reason==="string"?data.bandUpgrade.reason:"",
      estimatedBand:typeof data.bandUpgrade.estimatedBand==="string"?data.bandUpgrade.estimatedBand:"",
    }:{expression:"",reason:"",estimatedBand:""},
    nativeAlternatives:Array.isArray(data.nativeAlternatives)?data.nativeAlternatives.filter(a=>typeof a?.en==="string"&&typeof a.zh==="string"):[],
    suggestedReply:typeof data.suggestedReply==="string"?data.suggestedReply.trim():undefined,
    suggestedReplyZh:typeof data.suggestedReplyZh==="string"?data.suggestedReplyZh.trim():undefined,
    grammarNotes: notes,
    hasError: notes.length > 0,
    usedTargetWords: Array.from(detected),
  };
}

// The child task guards backup replacement but never owns the conversation lock.
function finishCoaching(
  session: number,
  message: number,
  text: string,
  answer: Reply,
  completion: Promise<string>,
  targets:string[],
) {
  const db = getDb(),
    id = randomUUID();
  db.prepare(
    "INSERT INTO background_tasks(id,kind,scope,state,started,target,seen) VALUES (?,'coach',?,'running',?,?,1)",
  ).run(id, "coach:" + message, Date.now(), String(message));
  const finish = db.prepare("UPDATE background_tasks SET state=? WHERE id=? AND state='running'");
  const work = completion
    .then((raw) => {
      const parsed = extractJSON<Reply & { feedback: SpeakingFeedback }>(raw);
      const f = parsed.feedback;
      if (
        parsed.reply.trim() !== answer.reply ||
        !f ||
        typeof f.corrected !== "string" ||
        !Array.isArray(f.grammarNotes)
      )
        throw Error();
      const feedback = cleanFeedback(f, text, targets);
      if(!feedback.corrected.trim() || feedback.grammarNotes.length!==f.grammarNotes.length || (f.hasError && !feedback.grammarNotes.length))throw Error();
      const row=db.prepare("SELECT feedback_json FROM speaking_messages WHERE id=? AND session_id=?").get(message,session);
      const previous=JSON.parse(String(row?.feedback_json || "{}")) as SpeakingFeedback;
      feedback.analysisMode="expression";
      if(previous.reading) feedback.reading=previous.reading;
      else delete feedback.reading;

      if (
        !db
          .prepare(
            "UPDATE speaking_messages SET feedback_json=? WHERE id=? AND session_id=? AND role='user' AND content=? AND EXISTS(SELECT 1 FROM background_tasks WHERE id=? AND state='running')",
          )
          .run(JSON.stringify(feedback), message, session, text, id).changes
      )
        throw Error();
      finish.run("done", id);
    })
    .catch(() => {
      finish.run("failed", id);
    });
  after(() => work);
}

export function usableReply(text:unknown):text is string {
  return typeof text==="string" && !!text.trim() && text.length<=1200 && /[a-z]/i.test(text) &&
    !/^i['’]m doing great, thanks for asking! what would you like to talk about today\?$/i.test(text.trim());
}

export function responseProblem(raw: string, coaching: boolean) {
  if (!raw) return "blank";
  const present = (v: unknown) => typeof v === "string" && v.trim().length > 0;
  try {
    const data = extractJSON<Partial<Reply> & { feedback?: Partial<SpeakingFeedback> }>(raw);
    if (!usableReply(data?.reply)) return "missing_reply";
    if (data.replyZh != null && typeof data.replyZh !== "string") return "invalid_translation";
    const f = data.feedback;
    if (coaching) {
      if (!present(f?.corrected) || !Array.isArray(f?.grammarNotes)) return "missing_coaching";
    } else if (!present(f?.suggestedReply)) return data.replyZh?.trim() ? "" : "missing_example";
    else if (f?.suggestedReplyZh != null && typeof f.suggestedReplyZh !== "string") return "invalid_example_translation";
    return "";
  } catch {
    return "invalid_json";
  }
}

export async function generateTurn(
  session: number,
  text: string,
  coaching: boolean,
  temperature: number,
  messages: LLMMessage[],
  prepare?: (english: string) => void,
  practiceChat = false,
  voiceInput = false,
  record?:(user:number,reply:number)=>void,
  targets:string[]=[],
) {
  const options = { jsonMode: true, temperature, maxTokens: 2600 };

  const trace = randomUUID().slice(0, 12);
  const request = messages.slice();
  const fields = !practiceChat ? "reply, replyZh, feedback.corrected and feedback.grammarNotes"
    : "reply, replyZh, feedback.suggestedReply and feedback.suggestedReplyZh";
  request[request.length - 1] = {
    role: "user",
    content: text + "\n\n[Output only the JSON object specified above, including " + fields + ".]",
  };
  let prepared=false;
  function prepareFirst(raw:string){
    if (!prepare || prepared || raw.length>8192) return;
    const match=/^\s*(?:\x60\x60\x60(?:json)?\s*)?\{\s*"reply"\s*:\s*("(?:[^"\\]|\\.)*")\s*,/i.exec(raw);
    if(!match)return;
    let english: string;
    try { english = JSON.parse(match[1]).trim(); } catch { return; }
    if(usableReply(english)){
      prepared=true;
      prepare(english);
    }
  }
  let sent = false;
  async function collect(onPartial?: (raw: string) => void): Promise<string> {
    for (const attempt of [1, 2]) {
      const start = performance.now();
      const diag: LLMDiagnostics = {};
      const log = (reason: string, outcome: string) => console.warn("[speaking.turn]", JSON.stringify({
        trace, mode: coaching ? "coaching" : "practice", attempt, reason, outcome,
        stream: !!onPartial, ms: Math.round(performance.now() - start),
        ...diag, model: diag.model?.replace(/[^a-zA-Z0-9._/-]/g, "_").slice(0, 64),
      }));
      let raw: string;
      try {
        raw = await callLLM(request, { ...options, onPartial, diagnostics: diag });
      } catch (error) {
        if(error instanceof QuotaError)throw error;
        const config = error instanceof LLMConfigError && error.code === "NO_API_KEY";
        log(config ? "not_configured" : diag.failure ?? "request_error", sent ? "feedback_failed" : "failed");
        if(!sent && attempt===1 && !config && !diag.fallback && !diag.chars && diag.status && [502,503].includes(diag.status)){
          prepared=false;
          continue;
        }
        if (config) throw new LLMConfigError(`${error.message}（排查编号 ${trace}）`, error.code);
        throw Error(`AI 服务暂时不可用，请稍后重试（排查编号 ${trace}）`);
      }
      const reason = diag.finish && diag.finish !== "stop" ? "incomplete" : responseProblem(raw, coaching);
      if (!reason) {
        log("valid", attempt===2?"recovered":"ok");
        return raw;
      }
      // Never regenerate a reply already published by the early coaching path.
      const retry = !sent && attempt === 1 && !diag.fallback && diag.finish !== "content_filter";
      log(reason, retry ? "retry" : sent ? "feedback_failed" : "failed");
      if (!retry) break;
      prepared = false;
    }
    throw Error(`AI 回复不完整，请重试（排查编号 ${trace}）`);
  }
  if (practiceChat || !coaching) return collect(prepare ? prepareFirst : undefined);
  // Resolve as soon as both display fields are valid. Unknown field order falls back to full JSON.
  let publish!: (reply: Reply) => void;
  const early = new Promise<Reply>((resolve) => {
    publish = resolve;
  });
  const completion = collect((raw) => {
    prepareFirst(raw);
    if (sent || raw.length > 8192) return;
    const reply = replyPrefix(raw);
    if (reply) {
      sent = true;
      publish(reply);
    }
  });
  const result = await Promise.race([early, completion]);
  const initial: SpeakingFeedback | undefined = voiceInput ? {
    analysisMode:"waiting",hasError:false,corrected:text,grammarNotes:[],usedTargetWords:[],encouragement:"",
    bandUpgrade:{expression:"",reason:"",estimatedBand:""},
    reading:{reference:text,match:100,attempts:[]},
  } : undefined;
  return typeof result === "string" ? result : saveTurn(session, text, result, initial, completion, record, targets);
}
