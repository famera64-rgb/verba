"use client";
import { apiFetch } from "./api";
export type LiveEvent = {
  type: string;
  reason?: string;
  token?: string;
  audio?: string;
  id?: string;
  turn?: string;
  text?: string;
  stash?: string;
  role?: "assistant" | "user";
  seq?: number;
  seconds?: number;
  phase?: string;
  left?: number;
  limit?: number;
};
const url = "/api/speaking/live";
export class LiveCall {
  private ctx = new AudioContext({ sampleRate: 16000 });
  private abort = new AbortController();
  private token = "";
  private uploading = false;
  private chunks: Int16Array[] = [];
  private queue = new Set<AudioBufferSourceNode>();
  private next = 0;
  private cues: { at: number; event: LiveEvent }[] = [];
  private origin = 0;
  private stream?: MediaStream;
  private camera?: MediaStream;
  private cameraId = 0;
  private image = "";
  private timer?: ReturnType<typeof setInterval>;
  private muted = false;
  private last = Date.now();
  private analyser = this.ctx.createAnalyser();
  private levels = new Uint8Array(128);
  private raf = 0;
  private keep = false;
  constructor(
    private emit: (e: LiveEvent) => void,
    private avatar: (data: Int16Array | null) => boolean,
    private pulse: (n: number) => void,
  ) {}
  async start(session: number, pace: string) {
    try {
      await this.ctx.resume();
      await this.ctx.audioWorklet.addModule("/verba-mic.js");
      if (this.abort.signal.aborted) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      });
      if (this.abort.signal.aborted) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.stream = stream;
      stream.getAudioTracks()[0].onended = () => this.end("麦克风已断开");
      const mic = new AudioWorkletNode(this.ctx, "mic");
      const source = this.ctx.createMediaStreamSource(stream);
      const r = await apiFetch(url, {
        method: "POST",
        body: JSON.stringify({ session, pace }),
        signal: this.abort.signal,
      });
      if (!r.ok || !r.body) throw Error((await r.json()).error);
      const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let tail = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const rows = (tail + value).split("\n");
        tail = rows.pop() || "";
        for (const line of rows) {
          if (this.abort.signal.aborted) return;
          const e = JSON.parse(line) as LiveEvent;
          if (e.type === "ready") {
            this.token = e.token!;
            mic.port.onmessage = ({ data }) => {
              if (!this.token) return;
              this.chunks.push(data);
              if (this.chunks.length > 30 || Date.now() - this.last > 10000)
                this.end("网络不稳定，已暂停");
              else if (this.chunks.length >= 2) void this.upload();
            };
            this.last = Date.now();
            source.connect(mic).connect(this.ctx.destination);
            source.connect(this.analyser);
            this.analyser.fftSize = 256;
            this.animate();
          }
          if (e.type === "listening") this.interrupt();
          if (e.type === "reply") {
            this.origin = 0;
          }
          if (e.type === "end") {
            this.end(e.reason);
            return;
          }
          if (e.type === "sound") this.play(e.audio!);
          else if (e.type === "words") {
            // Use audio already queued as a clock. Omni does not supply word timestamps.
            const at = this.next || this.ctx.currentTime;
            const tail = this.cues.at(-1);
            if (tail && tail.event.type === "words" && at - tail.at < 0.14) tail.event = e;
            else this.cues.push({ at, event: e });
          } else this.emit(e);
        }
      }
      this.end("连接中断");
    } catch (err) {
      this.end(
        !this.stream ? "请检查麦克风权限和音频设备" : err instanceof Error ? err.message : "连接失败",
      );
    }
  }
  private animate = () => {
    while (this.origin && this.cues.length && this.cues[0].at <= this.ctx.currentTime + 0.08) {
      this.emit(this.cues.shift()!.event);
    }
    this.analyser.getByteTimeDomainData(this.levels);
    let peak = 0;
    for (const x of this.levels) peak = Math.max(peak, Math.abs(x - 128));
    this.pulse(Math.min(1, peak / 56));
    this.raf = requestAnimationFrame(this.animate);
  };
  private async upload() {
    if (this.uploading || !this.token) return;
    this.uploading = true;
    const data = new Int16Array(this.chunks.length * 800);
    this.chunks.forEach((part, i) => data.set(part, i * 800));
    this.chunks = [];
    const audio = btoa(String.fromCharCode(...new Uint8Array(data.buffer)));
    const body = JSON.stringify({ token: this.token, audio, image: this.image, keep: this.keep });
    this.image = "";
    this.keep = false;
    try {
      const r = await apiFetch(url, { method: "POST", body, signal: this.abort.signal });
      if (!r.ok) this.end("通话已断开");
      else this.last = Date.now();
    } catch {
      this.end("网络中断");
    } finally {
      this.uploading = false;
    }
  }
  extend() {
    this.keep = true;
  }
  mute() {
    this.muted = !this.muted;
    this.stream?.getTracks().forEach((t) => (t.enabled = !this.muted));
    return this.muted;
  }
  private play(encoded: string) {
    const bytes = Uint8Array.from(atob(encoded), (x) => x.charCodeAt(0));
    const pcm = new Int16Array(bytes.buffer);
    if (!pcm.length) return;
    const buffer = this.ctx.createBuffer(1, pcm.length, 24000);
    const arr = buffer.getChannelData(0);
    for (let i = 0; i < arr.length; i++) arr[i] = pcm[i] / 32768;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.analyser);
    if (!this.avatar(pcm)) src.connect(this.ctx.destination);
    this.next = Math.max(this.ctx.currentTime + 0.035, this.next);
    this.queue.add(src);
    if (!this.origin) this.origin = this.next;
    src.onended = () => {
      if (this.queue.delete(src) && !this.queue.size) {
        for (const cue of this.cues.splice(0)) this.emit(cue.event);
        this.emit({ type: "quiet" });
      }
    };
    src.start(this.next);
    this.next += buffer.duration;
    this.emit({ type: "playing" });
  }
  private interrupt() {
    this.avatar(null);
    for (const src of this.queue) src.stop();
    this.queue.clear();
    this.cues = [];
    this.origin = 0;
    this.next = 0;
  }
  stopCamera() {
    this.cameraId++;
    this.image = "";
    clearInterval(this.timer);
    this.camera?.getTracks().forEach((t) => t.stop());
    this.camera = undefined;
  }
  async video(el: HTMLVideoElement) {
    const id = ++this.cameraId;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 854 }, height: { ideal: 480 } },
      audio: false,
    });
    if (id !== this.cameraId || document.hidden || this.abort.signal.aborted) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    this.camera = stream;
    el.srcObject = stream;
    await el.play();
    if (id !== this.cameraId) return;
    const canvas = document.createElement("canvas");
    this.timer = setInterval(() => {
      if (document.hidden || el.readyState < 2 || !this.camera) return;
      const scale = Math.min(854 / el.videoWidth, 720 / el.videoHeight, 1);
      canvas.width = el.videoWidth * scale;
      canvas.height = el.videoHeight * scale;
      canvas.getContext("2d")?.drawImage(el, 0, 0, canvas.width, canvas.height);
      const jpeg = canvas.toDataURL("image/jpeg", 0.7).split(",")[1];
      if (jpeg?.length <= 260000) this.image = jpeg;
    }, 1050);
  }
  end(reason = "已结束") {
    if (this.abort.signal.aborted) return;
    if (this.token)
      void apiFetch(url, {
        method: "POST",
        keepalive: true,
        body: JSON.stringify({ token: this.token, stop: true }),
      }).catch(() => {});
    this.token = "";
    this.abort.abort();
    this.stopCamera();
    this.stream?.getTracks().forEach((t) => t.stop());
    cancelAnimationFrame(this.raf);
    this.interrupt();
    void this.ctx.close();
    this.emit({ type: "end", reason });
  }
}
