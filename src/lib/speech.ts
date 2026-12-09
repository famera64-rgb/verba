"use client";

let currentAudio: HTMLAudioElement | null = null;
let playSeq = 0;
const preloadedAudioCache = new Map<string, HTMLAudioElement>();

function buildTtsUrl(text: string, accent: "en-GB" | "en-US"): string {
  return `/api/tts?accent=${encodeURIComponent(accent)}&text=${encodeURIComponent(text.trim().slice(0, 1200))}`;
}

function fallbackBrowserSpeak(
  text: string,
  options?: { accent?: "en-GB" | "en-US"; rate?: number; onEnd?: () => void }
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options?.onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const accent = options?.accent ?? "en-GB";
  utterance.lang = accent;
  utterance.rate = options?.rate ?? 0.96;

  if (options?.onEnd) {
    utterance.onend = options.onEnd;
    utterance.onerror = options.onEnd;
  }

  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => v.localService && v.lang.toLowerCase() === accent.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en"));

  if (preferred) {
    utterance.voice = preferred;
  }

  window.speechSynthesis.speak(utterance);
}

/** Silently preload upcoming word/sentence neural audio into browser memory for 0ms playback */
export function preloadEnglish(text: string, accent: "en-GB" | "en-US" = "en-GB") {
  if (typeof window === "undefined") return;
  const clean = text.trim();
  if (!clean) return;
  const key = `${accent}:${clean}`;
  if (preloadedAudioCache.has(key)) return;

  const audio = new Audio(buildTtsUrl(clean, accent));
  audio.preload = "auto";
  audio.load();
  preloadedAudioCache.set(key, audio);

  // Keep memory cache bounded to 60 items
  if (preloadedAudioCache.size > 60) {
    const firstKey = preloadedAudioCache.keys().next().value;
    if (firstKey) preloadedAudioCache.delete(firstKey);
  }
}

export function speakEnglish(
  text: string,
  options?: { accent?: "en-GB" | "en-US"; rate?: number; onEnd?: () => void }
) {
  if (typeof window === "undefined") return;
  const clean = text.trim();
  if (!clean) return;

  stopSpeaking();
  const mySeq = ++playSeq;
  const accent = options?.accent ?? "en-GB";
  const rate = options?.rate ?? 1.0;
  const key = `${accent}:${clean}`;

  const cached = preloadedAudioCache.get(key);
  const audio = cached ?? new Audio(buildTtsUrl(clean, accent));
  if (!cached) {
    preloadedAudioCache.set(key, audio);
  }

  audio.currentTime = 0;
  audio.playbackRate = Math.max(0.5, Math.min(2.0, rate));
  currentAudio = audio;

  audio.onended = () => {
    if (playSeq === mySeq) {
      options?.onEnd?.();
    }
  };

  audio.onerror = () => {
    if (playSeq !== mySeq) return;
    preloadedAudioCache.delete(key);
    fallbackBrowserSpeak(clean, options);
  };

  void audio.play().catch(() => {
    if (playSeq !== mySeq) return;
    fallbackBrowserSpeak(clean, options);
  });
}

export function pauseSpeaking() {
  if (currentAudio && !currentAudio.paused) {
    currentAudio.pause();
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeaking() {
  if (currentAudio && currentAudio.paused) {
    void currentAudio.play().catch(() => {});
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.resume();
  }
}

export function stopSpeaking() {
  playSeq += 1;
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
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
  onInterim: (text: string) => void;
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
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const piece = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        accumulatedFinal += (accumulatedFinal ? " " : "") + piece.trim();
      } else {
        interim += piece;
      }
    }
    const combined = `${accumulatedFinal}${interim ? ` ${interim}` : ""}`.trim();
    callbacks.onInterim(combined);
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
