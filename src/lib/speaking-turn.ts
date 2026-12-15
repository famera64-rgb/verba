import { after } from "next/server";
import { randomUUID } from "node:crypto";
import { getDb, mapSpeakingMessageRow, incrementDailyLog } from "./db";
import { callLLM, type LLMMessage, extractJSON } from "./llm";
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
    if (reply) return { reply, replyZh: JSON.parse(match[2]).trim() };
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
    if (completion) {
      finishCoaching(sessionId, result.userMessage.id, content, answer, completion);
      result.userMessage.coachState = "pending";
    }
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function cleanFeedback(data: SpeakingFeedback, text: string, targets: string[]) {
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
  const detected = new Set((data.usedTargetWords ?? []).map((w) => w.toLowerCase()));
  for (const tw of targets) {
    const lower = tw.toLowerCase();
    if (text.toLowerCase().includes(lower.slice(0, Math.max(4, lower.length - 1)))) detected.add(tw);
  }
  return {
    ...data,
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
      const feedback = cleanFeedback(f, text, []);
      feedback.usedTargetWords = [];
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

export async function generateTurn(
  session: number,
  text: string,
  coaching: boolean,
  temperature: number,
  messages: LLMMessage[],
  prepare?: (english: string) => void,
) {
  const options = { jsonMode: true, temperature, maxTokens: 2600 };
  let prepared=false;
  function prepareFirst(raw:string){
    if (!prepare || prepared || raw.length>8192) return;
    const match=/^\s*(?:\x60\x60\x60(?:json)?\s*)?\{\s*"reply"\s*:\s*("(?:[^"\\]|\\.)*")\s*,/i.exec(raw);
    if(!match)return;
    const english=JSON.parse(match[1]).trim();
    if(english){
      prepared=true;
      prepare(english);
    }
  }
  if (!coaching) return callLLM(messages, prepare ? {...options,onPartial:prepareFirst} : options);
  // Resolve as soon as both display fields are valid. Unknown field order falls back to full JSON.
  let publish!: (reply: Reply) => void;
  const early = new Promise<Reply>((resolve) => {
    publish = resolve;
  });
  let sent = false;
  const completion = callLLM(messages, {
    ...options,
    onPartial(raw) {
      prepareFirst(raw);
      if (sent || raw.length > 8192) return;
      const reply = replyPrefix(raw);
      if (reply) {
        sent = true;
        publish(reply);
      }
    },
  });
  const result = await Promise.race([early, completion]);
  return typeof result === "string" ? result : saveTurn(session, text, result, undefined, completion);
}
