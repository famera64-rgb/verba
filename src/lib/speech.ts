"use client";

export function speakEnglish(
  text: string,
  options?: { accent?: "en-GB" | "en-US"; rate?: number }
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const clean = text.trim();
  if (!clean) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(clean);
  const accent = options?.accent ?? "en-GB";
  utterance.lang = accent;
  utterance.rate = options?.rate ?? 0.96;

  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find(
      (v) =>
        v.lang.toLowerCase() === accent.toLowerCase() &&
        /google|natural|samantha|daniel|serena|martha|karen/i.test(v.name)
    ) ??
    voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en"));

  if (preferred) {
    utterance.voice = preferred;
  }

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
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
