import {reserveUsage,QuotaError} from "@/lib/ai-usage";
import WS from "ws";
import { getCurrentUser, withUserDb } from "@/lib/auth";
import { config, ledger } from "@/lib/live-settings";
import { estimateAsr, liveDay } from "@/lib/live-policy";

export const runtime = "nodejs";
type Packet = { token?: string; audio?: string; finish?: boolean; cancel?: boolean };
type Channel = { token: string; push: (packet: Packet) => void };
const root = globalThis as typeof globalThis & { verbaAsr?: Map<number, Channel> };
const channels = root.verbaAsr ??= new Map<number, Channel>();
const fail = (error: string, status: number) => Response.json({ error }, { status });

export function POST(req: Request) {
  return withUserDb(async () => {
    const user = await getCurrentUser();
    if (!user) return fail("请先登录", 401);
    const id = user.id;
    const raw = await req.text();
    if (raw.length > 65000) return fail("音频过长", 413);
    let packet: Packet;
    try { packet = JSON.parse(raw); } catch { return fail("请求无效", 400); }
    if (!packet || typeof packet !== "object") return fail("请求无效", 400);
    const current = channels.get(id);
    if (packet.token) {
      if (!current || packet.token !== current.token) return fail("识别已结束", 410);
      current.push(packet);
      return new Response(null, { status: 204 });
    }
    if (raw !== "{}") return fail("请求无效", 400);
    if (current) return fail("已有录音正在识别", 409);
    const cfg = config();
    if (!cfg.asrEnabled || !cfg.secret || !/^[a-z0-9-]{1,63}$/i.test(cfg.space))
      return fail("语音识别尚未启用，请联系管理员", 503);
    const db = ledger();
    const day = liveDay();
    const used = Number(db.prepare("SELECT ms FROM asr_usage WHERE account=? AND day=?").get(id,day)?.ms ?? 0);
    const limit = Math.min(120000, cfg.asrDaily * 60000 - used);
    if (limit < 1000) return fail("今日语音识别时间已用完", 429);
    let hold:ReturnType<typeof reserveUsage>;
    try{hold=reserveUsage(id,"asr",estimateAsr(limit));}
    catch(e){return fail(e instanceof QuotaError?e.message:"额度服务暂不可用",429);}
    const ws = new WS("wss://" + cfg.space + ".cn-beijing.maas.aliyuncs.com/api-ws/v1/realtime?model=qwen3-asr-flash-realtime",
      { headers: { Authorization: "Bearer " + cfg.secret }, handshakeTimeout: 8000 });
    const token = crypto.randomUUID();
    let ready = false, closed = false, finishing = 0, sent = 0;
    const start = Date.now();
    let last = start, heard = start;
    const encoder = new TextEncoder();
    let output: ReadableStreamDefaultController<Uint8Array>;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) { output = controller; },
      cancel() { close(); },
    });
    function emit(event: object) {
      if (!closed) output.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
    }
    function send(type: string, fields: object = {}) {
      if (ws.readyState === WS.OPEN)
        ws.send(JSON.stringify({ type, event_id: crypto.randomUUID(), ...fields }));
    }
    function close(error?: string) {
      if (closed) return;
      if (error) emit({ type: "error", error });
      closed = true;
      clearInterval(timer);
      channels.delete(id);
      try { output.close(); } catch {}
      ws.terminate();
      try { hold.settle(()=>{ if (sent) {
        db.prepare(
          "INSERT INTO asr_usage(account,day,ms,micro) VALUES(?,?,?,?) ON CONFLICT(account,day) DO UPDATE SET ms=ms+excluded.ms,micro=micro+excluded.micro",
        ).run(id, day, sent, estimateAsr(sent));
      }}); } catch { console.error("[ai.usage] asr settlement failed"); }
    }
    function finish() {
      if (finishing || closed) return;
      finishing = Date.now();
      send("session.finish");
    }
    const timer = setInterval(() => {
      const now = Date.now();
      if (finishing) {
        if (now - finishing > 5000) close("识别定稿超时，请检查文字");
      } else if(day!==liveDay()||!config().asrEnabled) finish();
      else if (now - last > 10000) close("识别连接超时");
      else if (ready && (now - heard > 15000 || now - start > 130000)) finish();
    }, 500);
    channels.set(id, { token, push(p) {
      if (p.cancel) return close();
      if (!ready || finishing) return;
      if (p.finish) return finish();
      if (typeof p.audio !== "string" || !/^[A-Za-z0-9+/]+=*$/.test(p.audio)) return close("音频无效");
      const size = Buffer.byteLength(p.audio, "base64");
      if (!size || size % 1600 || size > 48000) return close("音频格式错误");
      if (sent + size / 32 > limit) return finish();
      last = Date.now();
      if (sent + size / 32 > last - start + 5000 || ws.bufferedAmount > 160000)
        return close("音频上传异常");
      sent += size / 32;
      send("input_audio_buffer.append", { audio: p.audio });
    } });
    ws.on("message", bytes => {
      if (closed) return;
      try {
        const e = JSON.parse(bytes.toString());
        switch (e.type) {
          case "session.created":
            send("session.update", { session: {
              modalities: ["text"], input_audio_format: "pcm", sample_rate: 16000,
              input_audio_transcription: { language: "en" },
              turn_detection: { type: "server_vad", threshold: 0.2, silence_duration_ms: 850 },
            } });
            break;
          case "session.updated":
            ready = true;
            heard = last = Date.now();
            emit({ type: "ready", token });
            break;
          case "input_audio_buffer.speech_started":
            heard = Date.now();
            emit({ type: "speech", id: e.item_id });
            break;
          case "conversation.item.input_audio_transcription.text":
          case "conversation.item.input_audio_transcription.delta":
            heard = Date.now();
            emit({ type: "partial", id: e.item_id, text: e.text ?? "", stash: e.stash ?? "" });
            break;
          case "conversation.item.input_audio_transcription.completed":
            heard = Date.now();
            emit({ type: "final", id: e.item_id, text: e.transcript ?? "" });
            break;
          case "session.finished":
            emit({ type: "done" });
            close();
            break;
          case "error":
          case "conversation.item.input_audio_transcription.failed":
            console.warn("[speaking.asr]", String(e.error?.code ?? "failed").slice(0,60));
            close("语音识别失败，请重试或联系管理员");
        }
      } catch { close("语音识别响应异常"); }
    });
    ws.on("error", () => close("语音连接失败，请稍后重试"));
    ws.on("close", () => close("识别连接已断开"));
    return new Response(stream, { headers: {
      "Content-Type": "application/x-ndjson", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no",
    } });
  });
}
