"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useMotionValue } from "framer-motion";
import type { Article } from "@/lib/types";
import { narrationVoice } from "@/lib/speaking-presets";
import { pauseSpeaking, preloadEnglish, resumeSpeaking, setSpeakingRate, speakEnglish, stopSpeaking } from "@/lib/speech";

type Accent = "en-US" | "en-GB";
type Phase = "closed" | "loading" | "playing" | "paused" | "error" | "ended";
type State = {
  index: number;
  phase: Phase;
  accent?: Accent;
  rate?: number;
  switching?: Accent;
  retry?: Accent;
};
const initial: State = { index: 0, phase: "closed" };

function playbackKey(account: number, article: Article) {
  return ["verba:listen:v1", account, article.id, article.createdAt].join(":");
}
export function forgetPlayback(account: number, article: Article) {
  try { localStorage.removeItem(playbackKey(account, article)); } catch { /* storage disabled */ }
}
function restore(key: string, count: number): State {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    if (data && Number.isInteger(data.index) && data.index >= 0 && data.index < count)
      return { ...initial, index: data.index, accent: ["en-GB","en-US"].includes(data.accent) ? data.accent : undefined };
  } catch { /* corrupt or unavailable storage */ }
  return initial;
}

export function useArticlePlayback(account: number, article: Article | null, sentences: string[], fallback: Accent, defaultRate: number,onDenied?:(message:string)=>void) {
  const key = article ? playbackKey(account, article) : "";
  const [state, setState] = useState(initial);
  const current = useRef(initial);
  const token = useRef(0);
  const change = useRef(0);
  const owns = useRef(false);
  const progress = useMotionValue(0);
  const count = sentences.length;

  // State is also read synchronously by media events between React commits.
  function update(patch: Partial<State>, save = false) {
    const next = current.current = { ...current.current, ...patch };
    setState(next);
    if (save && key) {
      try {
        localStorage.setItem(key, JSON.stringify({
          index: next.phase === "ended" ? 0 : next.index, accent: next.accent,
        }));
      } catch { /* in-memory playback remains available */ }
    }
  }

  useLayoutEffect(() => {
    const saved = key ? restore(key, count) : initial;
    current.current = saved;
    progress.set(saved.index / Math.max(1,count));
    queueMicrotask(() => { if (current.current === saved) setState(saved); });
    return release;
  }, [key, count, progress]);

  function release() {
    token.current++;
    change.current++;
    if (owns.current) stopSpeaking();
    owns.current = false;
  }

  function stop() {
    release();
    const index = current.current.phase === "ended" ? 0 : current.current.index;
    progress.set(index / Math.max(1,count));
    update({ index, phase:"closed", switching:undefined, retry:undefined });
  }

  function play(index: number) {
    if (!sentences[index]) return;
    release();
    const run = token.current;
    const accent = current.current.accent ?? fallback;
    const voice = narrationVoice(accent);
    const valid = () => run === token.current;
    owns.current = true;
    progress.set(index/count);
    update({ index, phase:"loading", switching:undefined, retry:undefined }, true);
    speakEnglish(sentences[index], {
      accent, voice, articleId:article?.id,onDenied, rate:current.current.rate ?? defaultRate,
      onStart() {
        if (!valid()) return;
        update({phase:"playing"});
        if (sentences[index+1] && !document.hidden)
          void preloadEnglish(sentences[index+1], accent, 10000, voice, valid,undefined,false,{articleId:article?.id});
      },
      onProgress(at, duration) {
        if (valid() && current.current.phase === "playing" && duration > 0)
          progress.set(Math.max(progress.get(), (index + Math.min(.995, at/duration))/count));
      },
      onInterrupted() {
        if (!valid()) return;
        owns.current = false;
        change.current++;
        update({ phase:"paused", switching:undefined });
      },
      onError() {
        if (!valid()) return;
        owns.current = false;
        change.current++;
        update({ phase:"error", switching:undefined });
      },
      onEnd() {
        if (!valid()) return;
        owns.current = false;
        if (index+1 < count) play(index+1);
        else {
          progress.set(1);
          update({phase:"ended"}, true);
        }
      },
    });
  }

  function toggle() {
    const {phase,index,switching} = current.current;
    if (switching) return;
    if (phase === "playing") {
      pauseSpeaking();
      update({phase:"paused"});
    } else if (phase === "loading") {
      release();
      update({phase:"paused"});
    } else if (phase === "paused" && owns.current) {
      update({phase:"playing"});
      resumeSpeaking();
    } else play(phase === "ended" ? 0 : index);
  }

  function seek(index: number) {
    if (index < 0 || index >= count) return;
    const {phase} = current.current;
    if (phase === "playing" || phase === "loading") play(index);
    else {
      release();
      progress.set(index/count);
      update({phase:"paused", index, switching:undefined, retry:undefined},true);
    }
  }

  async function switchAccent(target: Accent) {
    const {index,phase,accent} = current.current;
    if (target === (accent ?? fallback) || current.current.switching) return;
    const active = phase === "playing" || phase === "loading";
    if (phase === "playing") pauseSpeaking();
    if (phase === "loading") release();
    const request = ++change.current;
    const valid = () => request === change.current;
    update({switching:target,retry:undefined});
    const ok = await preloadEnglish(sentences[index],target,12000,narrationVoice(target),valid,undefined,false,{articleId:article?.id,onDenied:message=>{if(valid())onDenied?.(message)}});
    if (!valid()) return;
    if (!ok) {
      update({phase:phase === "loading" ? "paused" : phase, switching:undefined,retry:target});
      if (phase === "playing" && owns.current) resumeSpeaking();
      return;
    }
    release();
    update({accent:target,switching:undefined},true);
    if (active) play(index);
    else seek(index);
  }

  function setRate(rate: number) {
    update({rate});
    if (owns.current) setSpeakingRate(rate);
  }
  return {
    ...state, accent:state.accent ?? fallback, rate:state.rate ?? defaultRate, progress,
    visible:state.phase !== "closed", sentences, toggle, stop, seek, switchAccent, setRate,
  };
}
export type ArticlePlayback = ReturnType<typeof useArticlePlayback>;
