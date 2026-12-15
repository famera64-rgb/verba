"use client";
import { apiFetch } from "./api";

const endpoint = "/api/speaking/asr";
export type CloudMicPhase = "connecting" | "listening" | "finalizing";

export function supportsCloudMic() {
  return (
    typeof window !== "undefined" &&
    !!window.AudioWorkletNode &&
    !!window.AudioContext &&
    !!navigator.mediaDevices?.getUserMedia &&
    !!window.TextDecoderStream
  );
}

export function englishMic(callbacks: {
  record: (stream: MediaStream) => void;
  activity: () => void;
  status?: (phase: CloudMicPhase) => void;
  update: (text: string, pending: number) => void;
  end: (error?: string) => void;
}) {
  const controller = new AbortController();
  const ctx = new AudioContext({ sampleRate: 16000 });
  let stream: MediaStream | undefined, mic: AudioWorkletNode | undefined;
  let token = "",
    closed = false,
    finishing = false,
    uploading = false,
    finishSent = false;
  const chunks: Int16Array[] = [];
  const parts = new Map<string, { text: string; stash: string; final: boolean }>();
  let resolve!: (text: string | null) => void;
  const result = new Promise<string | null>((r) => {
    resolve = r;
  });
  let timeout = setTimeout(() => close("麦克风或识别连接超时"), 15000);

  function release() {
    if (mic) mic.port.onmessage = null;
    stream?.getTracks().forEach((t) => t.stop());
    if (ctx.state !== "closed") void ctx.close().catch(() => {});
  }
  function close(error?: string, done = false, silent = false) {
    if (closed) return;
    closed = true;
    clearTimeout(timeout);
    release();
    controller.abort();
    if (token && !done)
      void apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify({ token, cancel: true }),
        keepalive: true,
      }).catch(() => {});
    const final = [...parts.values()]
      .filter((p) => p.final)
      .map((p) => p.text.trim())
      .join(" ")
      .trim();
    const complete = done && ![...parts.values()].some((p) => !p.final && (p.text || p.stash));
    resolve(complete ? final : null);
    if (!silent)
      callbacks.end(
        error || (!complete ? "识别未完成，请检查文字" : !final ? "没有听清英文，请再试一次" : undefined),
      );
  }
  async function upload() {
    if (uploading || closed || !token || finishSent) return;
    uploading = true;
    try {
      while (!closed && (chunks.length >= 3 || finishing)) {
        let body: string;
        if (chunks.length) {
          const pcm = new Int16Array(chunks.length * 800);
          chunks.splice(0).forEach((part, i) => pcm.set(part, i * 800));
          body = JSON.stringify({
            token,
            audio: btoa(String.fromCharCode(...new Uint8Array(pcm.buffer))),
          });
        } else {
          finishSent = true;
          body = JSON.stringify({ token, finish: true });
        }
        const r = await apiFetch(endpoint, { method: "POST", body, signal: controller.signal });
        if (!r.ok && r.status !== 410) return close("音频上传中断，请检查文字");
        if (finishSent || r.status === 410) return;
      }
    } catch {
      close("音频上传失败，请检查文字");
    } finally {
      uploading = false;
    }
  }
  async function start() {
    callbacks.status?.("connecting");
    try {
      await ctx.resume();
      await ctx.audioWorklet.addModule("/verba-mic.js");
      if (closed) return;
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });
      if (closed) return release();
      stream.getAudioTracks()[0].onended = () => close("麦克风已断开");
      mic = new AudioWorkletNode(ctx, "mic");
      mic.port.onmessage = ({ data }) => {
        if (closed || finishing) return;
        chunks.push(data);
        if (chunks.length > (token ? 30 : 160)) return close("语音识别连接过慢，请重试");
        if (chunks.length >= 3) void upload();
      };
      ctx.createMediaStreamSource(stream).connect(mic).connect(ctx.destination);
      callbacks.record(stream.clone());
      const response = await apiFetch(endpoint, { method: "POST", body: "{}", signal: controller.signal });
      if (!response.ok || !response.body) return close((await response.json()).error || "无法启动识别");
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let tail = "";
      while (!closed) {
        const { done, value } = await reader.read();
        if (done) return close("语音识别连接中断");
        const rows = (tail + value).split("\n");
        tail = rows.pop()!;
        for (const row of rows) {
          if (closed) return;
          const e = JSON.parse(row);
          if (e.type === "ready") {
            token = e.token;
            if (!finishing) {
              callbacks.status?.("listening");
              clearTimeout(timeout);
              timeout = setTimeout(() => close("本次录音已结束，请检查文字"), 140000);
            }
            void upload();
          } else if (e.type === "error") return close(e.error);
          else if (e.type === "done") return close(undefined, true);
          else if (e.id && !parts.get(e.id)?.final) {
            if (e.type === "speech") {
              callbacks.activity();
              if (!parts.has(e.id)) parts.set(e.id, { text: "", stash: "", final: false });
              continue;
            }
            parts.set(e.id, { text: e.text, stash: e.stash ?? "", final: e.type === "final" });
            const all = [...parts.values()];
            const confirmedPieces: string[] = [];
            const pendingPieces: string[] = [];
            for (const p of all) {
              const t = p.text.trim();
              const s = p.final ? "" : p.stash.trim();
              if (t) confirmedPieces.push(t);
              if (s) pendingPieces.push(s);
            }
            const confirmedText = confirmedPieces.join(" ");
            const pendingText = pendingPieces.join(" ");
            const fullText = [confirmedText, pendingText].filter(Boolean).join(" ");
            callbacks.update(fullText, pendingText.length);
          }
        }
      }
    } catch {
      close(stream ? "语音识别连接失败" : "请检查麦克风权限和设备");
    }
  }
  void start();
  return {
    stop: () => close(undefined, false, true),
    finish() {
      if (!closed && !finishing) {
        finishing = true;
        callbacks.status?.("finalizing");
        release();
        if (!token && !chunks.length) close(undefined, false, true);
        else {
          clearTimeout(timeout);
          timeout = setTimeout(() => close("定稿超时，请检查文字"), 7500);
          void upload();
        }
      }
      return result;
    },
  };
}
