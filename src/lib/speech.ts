"use client";
import { accountId, apiFetch } from "./api";
import { isQwenVoice } from "./speaking-presets";
import { audioIdentity } from "./learning-audio";

let currentAudio: HTMLAudioElement | null = null;
let playSeq = 0;
let pendingRate = 1;
let onInterrupted: (() => void) | undefined;
let progressRafId: number | null = null;
export function speechTime() { return performance.now(); }

export function replyTiming(response:Response){
  const timing=response.headers.get("Server-Timing")||"";
  const english=Number(timing.match(/english;dur=(\d+)/)?.[1]);
  const reply=Number(timing.match(/reply;dur=(\d+)/)?.[1]);
  return english>0&&reply>=english ? ["英文 "+english+"ms","等译文 "+(reply-english)+"ms"] : [];
}

/**
 * Bounded LRU cache of fully downloaded neural TTS MP3 Blob ObjectURLs.
 * Evicted entries immediately revoke their ObjectURL to prevent memory leaks.
 */
const MAX_BLOB_CACHE = 40;
const blobUrlCache = new Map<string, string>();
const inFlightPreloads = new Map<string, Promise<string | null>>();

function getCachedBlobUrl(key: string): string | undefined {
  const existing = blobUrlCache.get(key);
  if (!existing) return undefined;
  // Refresh LRU recency
  blobUrlCache.delete(key);
  blobUrlCache.set(key, existing);
  return existing;
}

function setCachedBlobUrl(key: string, url: string) {
  const prev = blobUrlCache.get(key);
  if (prev && prev !== url) {
    URL.revokeObjectURL(prev);
  }
  blobUrlCache.delete(key);
  blobUrlCache.set(key, url);
  if (blobUrlCache.size > MAX_BLOB_CACHE) {
    const oldestKey = blobUrlCache.keys().next().value;
    if (oldestKey) {
      const oldestUrl = blobUrlCache.get(oldestKey);
      if (oldestUrl) URL.revokeObjectURL(oldestUrl);
      blobUrlCache.delete(oldestKey);
    }
  }
}

function fetchTtsBlobUrl(
  key: string,
  text: string,
  accent: "en-GB" | "en-US",
  voice?: string,
  request: {
    report?: (detail:string)=>void;
    onTransient?: () => void;
    high?:boolean;
    articleId?:number;
    denied?:(reason:string)=>void;
  }={}
): Promise<string | null> {
  const {report,onTransient,high=false,articleId,denied}=request;
  const cached = getCachedBlobUrl(key);
  if (cached) return Promise.resolve(cached);

  const inFlight = inFlightPreloads.get(key);
  if (inFlight) {
    if(high)waiting.get(key)?.(true);
    return inFlight;
  }

  const start=performance.now();
  const owner=accountId();
  const task = schedule(key,async ()=>{
    if(owner!==accountId())return null;
    return apiFetch(buildTtsUrl(text, accent, voice,articleId),{signal:AbortSignal.timeout(12000),
      priority:high?"high":"low",cache:report?"no-store":"default"})
    .then(async (res) => {
      if (!res.ok) {
        if(articleId && denied && [413,429].includes(res.status)){
          const result=await res.json().catch(()=>null);
          if(result?.error)denied(result.error);
        }
        if ([502, 503, 504].includes(res.status)) onTransient?.();
        report?.("音频接口 HTTP " + res.status + " " + (res.headers.get("X-TTS-Reason") || ""));
        return null;
      }
      const received=performance.now();
      const blob = await res.blob();
      if(report){
        const server=res.headers.get("Server-Timing")||"";
        const stages=[["connect","连接"],["first","首段"],["rest","余段"],["route","接口"]].map(([key,name])=>{
          const ms=server.match(new RegExp(key+";dur=([0-9]+)"))?.[1];
          return ms ? name+" "+ms+"ms" : "";
        }).filter(Boolean);
        const type=server.includes("retry")?"重连":server.includes("warm")?"复用/预热":server.includes("cold")?"新建":res.headers.get("X-TTS-Cache");
        report([type,...stages,"响应头 "+Math.round(received-start)+"ms","下载 "+Math.round(performance.now()-received)+"ms"].join(" · "));
      }
      if (!blob.size || !blob.type.startsWith("audio/")) {
        report?.(blob.size ? "返回格式异常" : "空音频");
        return null;
      }
      const objectUrl = URL.createObjectURL(blob);
      setCachedBlobUrl(key, objectUrl);
      return objectUrl;
    })
    .catch((error) => {
      if (error?.name !== "TimeoutError") onTransient?.();
      report?.(error?.name === "TimeoutError" ? "音频请求超时" : "音频下载失败");
      return null;
    })
    },high).finally(() => {
      inFlightPreloads.delete(key);
    });

  inFlightPreloads.set(key, task);
  return task;
}

function cancelProgressRaf() {
  if (progressRafId !== null && typeof window !== "undefined") {
    window.cancelAnimationFrame(progressRafId);
    progressRafId = null;
  }
}

export interface SpeakOptions {
  articleId?:number;
  onDenied?:(reason:string)=>void;
  accent?: "en-GB" | "en-US";
  voice?: string;
  rate?: number;
  onStart?: () => void;
  onError?: () => void;
  onInterrupted?: () => void;
  onProgress?: (currentTime: number, duration: number) => void;
  onBoundary?: (charIndex: number) => void;
  onEnd?: () => void;
}

function buildTtsUrl(text: string, accent: "en-GB" | "en-US", voice?: string,articleId?:number): string {
  const voiceParam = voice ? `&voice=${encodeURIComponent(voice)}` : `&edition=${encodeURIComponent(audioIdentity(accent))}`;
  return `/api/tts?${articleId?"article="+articleId+"&":""}accent=${encodeURIComponent(accent)}${voiceParam}&v=3&text=${encodeURIComponent(text.trim().slice(0, 1200))}`;
}

// Speculative requests cannot occupy every connection. A tap promotes queued work.
const waiting=new Map<string,(promote?:boolean)=>void>();
let speculative=0;
function nextPreload(){
  while(speculative<2 && waiting.size)waiting.values().next().value?.();
}
function schedule(key:string,run:()=>Promise<string|null>,high:boolean){
  return new Promise<string|null>(resolve=>{
    const begin=(background:boolean)=>{
      waiting.delete(key);
      if(background)speculative++;
      void run().then(resolve,()=>resolve(null)).finally(()=>{
        if(background)speculative--;
        nextPreload();
      });
    };
    if(high)begin(false);
    else {
      waiting.set(key,promote=>begin(!promote));
      nextPreload();
    }
  });
}

/** Silently preload full neural TTS MP3 into an in-memory Blob URL for 0ms jitter-free playback */
export function preloadEnglish(
  text: string,
  accent: "en-GB" | "en-US" = "en-US",
  timeoutMs = 4500,
  voice?: string,
  allowed?:()=>boolean,
  report?:(detail:string)=>void,
  retryTransient = false, narration?:Pick<SpeakOptions,"articleId"|"onDenied">
): Promise<boolean> {
  if(typeof window==="undefined"||!text.trim()||allowed&&!allowed())return Promise.resolve(false);
  const clean=text.trim();
  const key=accountId()+":"+audioIdentity(accent,voice)+":"+clean;
  if(getCachedBlobUrl(key)){
    report?.("内存命中");
    return Promise.resolve(true);
  }
  return new Promise<boolean>(resolve=>{
    let settled = false;
    const finish=(ok:boolean)=>{
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearInterval(poll);
      resolve(ok);
    };
    const timer=window.setTimeout(()=>{report?.("音频等待超时");finish(false)},timeoutMs);
    const poll=allowed?window.setInterval(()=>{if(!allowed()){report?.("已取消待播");finish(false)}},60):undefined;
    const started = performance.now();
    let transient = false;
    const request={report,articleId:narration?.articleId,denied:narration?.onDenied};
    void fetchTtsBlobUrl(key,clean,accent,voice,{...request,onTransient:()=>{transient=true}}).then(async url => {
      if (!url && retryTransient && transient && !settled && allowed?.() &&
          performance.now() - started < timeoutMs - 3000) {
        report?.("重新获取音频");
        url = await fetchTtsBlobUrl(key,clean,accent,voice,request);
      }
      finish(!!url);
    });
  });
}

export function speakEnglish(
  text: string,
  options?: SpeakOptions
) {
  if (typeof window === "undefined") return;
  const clean = text.trim();
  if (!clean) return;

  stopSpeaking();
  const mySeq = ++playSeq;
  onInterrupted = options?.onInterrupted;
  const accent = options?.accent ?? "en-US";
  const voice = options?.voice;
  pendingRate = options?.rate ?? 1.0;
  const key = accountId()+":"+audioIdentity(accent,voice)+":"+clean;

  const start=performance.now();
  const fail=()=>{
    if(playSeq!==mySeq)return;
    playSeq++;
    onInterrupted=undefined;
    cancelProgressRaf();
    currentAudio?.pause();
    currentAudio=null;
    console.info("[speech.play]",{outcome:"failed",ms:Math.round(performance.now()-start)});
    if(options?.onError)options.onError();
    else{
      options?.onInterrupted?.();
      window.dispatchEvent(new Event("verba:speech-failed"));
    }
  };
  const playFromUrl = (srcUrl: string, streaming=false) => {
    if (playSeq !== mySeq) return;
    const audio = new Audio(srcUrl);
    if (!streaming) audio.currentTime = 0;
    audio.playbackRate = Math.max(0.5, Math.min(2.0, pendingRate));
    currentAudio = audio;

    const estimate = streaming ? clean.split(/\s+/).length * .38 : 0;
    let started = false;
    const startClockLoop = () => {
      cancelProgressRaf();
      const tick = () => {
        if (playSeq !== mySeq || !currentAudio || currentAudio !== audio) return;
        if (!audio.paused && !audio.ended) {
          // The browser learns a progressive MP3's duration only at EOF.
          const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration :
            streaming ? Math.max(audio.currentTime + .4, estimate) : 0;
          if (dur > 0) {
            options?.onProgress?.(audio.currentTime, dur);
          }
          progressRafId = window.requestAnimationFrame(tick);
        }
      };
      progressRafId = window.requestAnimationFrame(tick);
    };

    audio.onplaying = () => {
      if (playSeq !== mySeq) return;
      if (!started) {
        started = true;
        if(performance.now()-start>800) console.info("[speech.play]",{outcome:"slow",ms:Math.round(performance.now()-start)});
        options?.onStart?.();
      }
      if (options?.onProgress) {
        startClockLoop();
      }
    };

    audio.onended = () => {
      if (playSeq === mySeq) {
        cancelProgressRaf();
        onInterrupted=undefined;
        currentAudio=null;
        options?.onEnd?.();
      }
    };

    audio.onerror = () => {
      if (playSeq !== mySeq) return;
      cancelProgressRaf();
      const stale = blobUrlCache.get(key);
      if (stale) {
        URL.revokeObjectURL(stale);
        blobUrlCache.delete(key);
      }
      fail();
    };

    void audio.play().catch(() => {
      if (playSeq !== mySeq) return;
      cancelProgressRaf();
      fail();
    });
  };

  const cachedUrl = getCachedBlobUrl(key);
  if (cachedUrl) {
    playFromUrl(cachedUrl);
    return;
  }

  if (!options?.articleId && voice && isQwenVoice(voice) && !inFlightPreloads.has(key) && accountId() !== null) {
    playFromUrl(buildTtsUrl(clean,accent,voice)+"&stream=1&viewer="+accountId(),true);
    return;
  }

  // Not yet cached: download full Blob first so playback never stutters mid-sentence
  void fetchTtsBlobUrl(key, clean, accent, voice,{
    high:true,articleId:options?.articleId,
    denied:reason=>{if(mySeq===playSeq)options?.onDenied?.(reason)}
  }).then((blobUrl) => {
    if (playSeq !== mySeq) return;
    if (blobUrl) {
      playFromUrl(blobUrl);
    } else {
      fail();
    }
  });
}

export function setSpeakingRate(rate: number) {
  pendingRate = Math.max(0.5, Math.min(2.0, rate));
  if (currentAudio) currentAudio.playbackRate = pendingRate;
}

export function pauseSpeaking() {
  if (currentAudio && !currentAudio.paused) {
    currentAudio.pause();
  }
}

export function resumeSpeaking() {
  if (currentAudio && currentAudio.paused) {
    const audio=currentAudio;
    void audio.play().catch(() => {if(currentAudio===audio)audio.dispatchEvent(new Event("error"))});
  }
}

// Let a seekable lesson recording share the same audio focus as dictionary playback.
export function claimSpeechFocus(interrupt: () => void) {
  stopSpeaking();
  onInterrupted = interrupt;
  return () => {
    if (onInterrupted === interrupt) onInterrupted = undefined;
  };
}

export function stopSpeaking() {
  playSeq += 1;
  const interrupted = onInterrupted;
  onInterrupted = undefined;
  interrupted?.();
  cancelProgressRaf();
  if (currentAudio) {
    currentAudio.onplaying = null;
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    if (currentAudio.src?.includes("&stream=1")) {
      currentAudio.removeAttribute("src");
      currentAudio.load();
    } else currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

export interface SpeechRecognizerHandle {
  stop: () => void;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function startSpeechRecognition(callbacks: {
  accent?: "en-GB" | "en-US";
  onInterim: (text: string, provisional: number) => void;
  onFinal: (text: string) => void;
  onError: (msg: string) => void;
  onEnd: () => void;
}): SpeechRecognizerHandle | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Ctor) {
    callbacks.onError(
      "当前浏览器不支持原生语音识别（建议使用 Chrome / Edge，或直接下方打字对话）。"
    );
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = callbacks.accent ?? "en-GB";
  recognition.continuous = true;
  recognition.interimResults = true;

  let accumulatedFinal = "";

  recognition.onresult = (event) => {
    let interim = "";
    accumulatedFinal = "";
    for (let i = 0; i < event.results.length; i++) {
      const piece = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        accumulatedFinal += (accumulatedFinal ? " " : "") + piece.trim();
      } else {
        interim += (interim ? " " : "") + piece.trim();
      }
    }
    const combined = `${accumulatedFinal}${interim ? ` ${interim}` : ""}`.trim();
    callbacks.onInterim(combined, interim.trim().length);
  };

  recognition.onerror = (event) => {
    if (event.error === "not-allowed") {
      callbacks.onError("麦克风权限未开启，请在浏览器地址栏允许麦克风访问。");
    } else if (event.error !== "aborted" && event.error !== "no-speech") {
      callbacks.onError(`语音识别遇到问题：${event.error}`);
    }
  };

  recognition.onend = () => {
    if (accumulatedFinal.trim()) {
      callbacks.onFinal(accumulatedFinal.trim());
    }
    callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError("启动麦克风失败，请重试。");
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    },
  };
}

/**
 * Convert any browser-recorded audio Blob (webm/opus, mp4, etc.) into
 * 16kHz 16-bit mono PCM WAV Base64 — the native format required by Tencent SOE.
 */
export async function blobToWavBase64(blob: Blob): Promise<string | null> {
  if (typeof window === "undefined" || !blob || blob.size === 0) return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const arrayBuf = await blob.arrayBuffer();
    const ctx = new AudioCtx();
    let decoded: AudioBuffer;
    try {
      decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
    } finally {
      void ctx.close().catch(() => {});
    }

    const targetRate = 16000;
    const targetLength = Math.max(1, Math.round(decoded.duration * targetRate));
    const offline = new OfflineAudioContext(1, targetLength, targetRate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    const samples = rendered.getChannelData(0);

    const wavBuffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(wavBuffer);
    const writeStr = (offset: number, s: string) => {
      for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, samples.length * 2, true);

    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
      const clamped = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      offset += 2;
    }

    const bytes = new Uint8Array(wavBuffer);
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  } catch {
    return null;
  }
}
