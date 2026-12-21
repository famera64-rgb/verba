"use client";
import {SpellingLetters} from "./ui/SpellingFeedback";
import {coreGloss} from "./TeachingGloss";
import {preferredIpa} from "@/lib/phonetics";
import { Phonetic } from "./ui/Phonetic";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2 } from "lucide-react";
import { speakEnglish, stopSpeaking } from "@/lib/speech";
import { empty, typeLetter } from "@/lib/spell";
import type { VocabWord } from "@/lib/types";
import type { Attempt } from "@/lib/study";

export function ReviewInput({
  active = true,
  word: w,
  mode,
  accent,
  repeats,
  gap,
  finish,
  skip,
  prompt=true,
  busy = false,
}: {
  active?: boolean;
  word: VocabWord;
  mode: "spelling" | "dictation";
  accent: "en-GB" | "en-US";
  repeats: number;
  gap: number;
  skip: () => void;
  finish: (a: Attempt) => void;
  prompt?:boolean;
  busy?: boolean;
}) {
  const [s, set] = useState(empty),
    [play, replay] = useState(0);
  const [audioFailed, setAudioFailed] = useState(false);
  const [saving, mark] = useState(false);
  const [miss, setMiss] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const answer = w.word.trim(),
    done = s.typed === answer;
  const paused = useRef(false);
  useEffect(() => {
    if (!active) {
      paused.current = true;
      return;
    }
    input.current?.focus({ preventScroll: true });
    if (paused.current) {
      paused.current = false;
      return;
    }
    if (done || (mode === "spelling" && s.hint !== 2 && !play)) return;
    let alive = true,
      timer: ReturnType<typeof setTimeout>,
      left = play || s.hint ? 1 : repeats;
    const say = () => {
      if (document.hidden || !alive) return;
      speakEnglish(answer, {
        accent,
        onError: () => { if (alive) setAudioFailed(true); },
        onEnd: () => {
          if (alive && --left > 0) timer = setTimeout(say, gap * 1000);
        },
      });
    };
    const pause = () => {
      if (document.hidden) {
        alive = false;
        clearTimeout(timer);
        stopSpeaking();
      }
    };
    document.addEventListener("visibilitychange", pause);
    say();
    return () => {
      document.removeEventListener("visibilitychange", pause);
      alive = false;
      clearTimeout(timer);
      stopSpeaking();
    };
  }, [active, answer, accent, done, mode, s.hint, play, repeats, gap]);
  const submit = async (v: typeof empty) => {
    mark(true);
    try {
      await finish({ errors: v.errors, hint: v.hint, mode });
    } finally {
      mark(false);
    }
  };
  function enter(ch: string) {
    if (!active || done || busy || !ch) return;
    const next = typeLetter(s, ch, answer);
    if (next.hint === 2 && s.hint !== 2) setMiss(s.typed.length);
    set(next);
    if (next.typed === answer) submit(next);
  }
  return (
    <motion.section
      className="study-spell"
      layout
      transition={{ duration: 0.2 }}
      onClick={() => input.current?.focus()}
    >
      <motion.button
        layout
        type="button"
        className="btn btn-secondary"
        onClick={() => { setAudioFailed(false); replay(v => v + 1); }}
      >
        <Volume2 size={18} /> {audioFailed ? "重新播放" : "再听一遍"}
      </motion.button>
      {audioFailed && !done && (
        <motion.div key="audio-error" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="status">
          暂时无法播放
          <button className="btn btn-ghost btn-sm" type="button" disabled={busy || saving}
            onClick={e => { e.stopPropagation(); if (e.detail < 2) skip(); }}>暂跳此词</button>
        </motion.div>
      )}
      <AnimatePresence>
        {s.hint === 2 && (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <h2>
              {answer.slice(0, miss)}
              <em>{answer[miss]}</em>
              {answer.slice(miss + 1)}
            </h2>
            <span>
              {w.partOfSpeech}　<Phonetic value={preferredIpa(w,accent)} />
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      {(s.hint > 0 || (mode === "spelling" && prompt)) && (
        <motion.h3
          layout
          initial={{ opacity: 0, y: 4, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.18 }}
        >
          {coreGloss(w)}
        </motion.h3>
      )}
      <SpellingLetters answer={answer} typed={s.typed} error={s.consecutive ? s.errors : 0}>
        <input
          ref={input}
          aria-label="输入英文拼写"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          onPaste={(e) => e.preventDefault()}
          onBeforeInput={(e) => {
            if (
              (e.nativeEvent as InputEvent).inputType === "deleteContentBackward" &&
              !done &&
              s.typed.length
            )
              set({ ...s, typed: s.typed.slice(0, -1), consecutive: 0 });
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.metaKey || e.altKey || e.ctrlKey) return;
            if (e.repeat) {
              e.preventDefault();
              return;
            }
            if (e.key === "Backspace") {
              e.preventDefault();
              if (!done && s.typed.length) set({ ...s, typed: s.typed.slice(0, -1), consecutive: 0 });
            } else if (e.key.length === 1) {
              e.preventDefault();
              if (/[a-zA-Z ’'-]/.test(e.key) || answer.includes(e.key)) enter(e.key);
            }
          }}
          onChange={(e) => {
            const v = e.target.value;
            e.target.value = "";
            if (
              !(e.nativeEvent as InputEvent).isComposing &&
              v.length === 1 &&
              (/^[a-zA-Z ’'-]$/.test(v) || answer.includes(v))
            )
              enter(v);
          }}
        />
      </SpellingLetters>
      <motion.p layout>
        {done ? (
          busy || saving ? (
            "正在保存…"
          ) : (
            <button className="btn btn-secondary" onClick={() => submit(s)}>
              重试保存
            </button>
          )
        ) : s.hint === 2 ? (
          "请对照上方单词，从头完整拼写一次"
        ) : s.hint ? (
          "根据释义继续拼写"
        ) : mode === "spelling" ? (
          prompt ? "根据释义拼写单词" : "点击上方听发音，输入单词"
        ) : (
          "听发音，输入单词"
        )}
      </motion.p>
    </motion.section>
  );
}
