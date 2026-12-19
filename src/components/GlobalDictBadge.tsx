"use client";
import { TeachingGloss, coreGloss } from "./TeachingGloss";
import {preferredIpa} from "@/lib/phonetics";
import {seedPhraseZh} from "@/lib/seed-phrases";
import { LookupExample } from "./WordReference";
import { WordNote } from "./WordNote";
import { VerbaToggle } from "./ui/VerbaToggle";
import { Phonetic } from "./ui/Phonetic";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, useDragControls } from "framer-motion";
import {
  Check,
  Clock3,
  GripHorizontal,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Volume2,
  X,
  ArrowLeft,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { speakEnglish, stopSpeaking } from "@/lib/speech";
import type { DictionaryHit as Hit, VocabWord } from "@/lib/types";
import { useToast } from "./ToastProvider";

interface Props {
  account: number;
  accent: "en-GB" | "en-US";
  onWordAdded?: () => void;
  onInspectWord?: (word: VocabWord) => void;
  hideFloatingTrigger?: boolean;
}
type Result = { entries: Hit[]; book: { id: number; name: string } | null };
type History = { enabled: boolean; words: string[] };
const norm = (word: string) => word.trim().toLowerCase().replace(/\s+/g, " ");
const labels = { new: "新词", learning: "学习中", fuzzy: "待巩固", mastered: "已掌握" };
function highlight(text: string, q: string) {
  const at = text.toLowerCase().indexOf(q);
  if (at < 0 || !q) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}
export const historyKeyFor=(account:number)=>"verba:dictionary:1:"+account;
export function loadHistory(key: string): History {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    if (value?.enabled === false) return { enabled: false, words: [] };
    if (Array.isArray(value?.words))
      return {
        enabled: true,
        words: value.words.filter((v: unknown) => typeof v === "string").slice(0, 6),
      };
  } catch {}
  return { enabled: true, words: [] };
}
export function GlobalDictBadge(props: Props) {
  const [initial, setInitial] = useState<string | null>(null);
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !e.isComposing) {
        e.preventDefault();
        if (!e.repeat) setInitial((prev) => (prev === null ? "" : null));
      }
    };
    const open = (e: Event) =>
      setInitial(e instanceof CustomEvent && typeof e.detail === "string" ? e.detail : "");
    window.addEventListener("keydown", shortcut);
    window.addEventListener("verba:open-dict", open);
    return () => {
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("verba:open-dict", open);
    };
  }, []);
  return (
    <>
      {!props.hideFloatingTrigger && (
        <button className="vb-dict-trigger btn btn-secondary" onClick={() => setInitial("")}>
          <Search size={16} />
          词库查词
        </button>
      )}
      <AnimatePresence>
        {initial !== null && (
          <DictionaryPanel {...props} initial={initial} close={() => setInitial(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

function DictionaryPanel({
  account,
  initial,
  close,
  accent,
  onWordAdded,
  onInspectWord,
}: Props & { initial: string; close: () => void }) {
  const { pushToast } = useToast();
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const root = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const historyKey = historyKeyFor(account);
  const [history, setHistory] = useState(() => loadHistory(historyKey));
  const [text, setText] = useState(initial);
  const query = norm(text);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [active, setActive] = useState(0);
  const [detail, setDetail] = useState<Hit | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const ai = useRef<AbortController | null>(null);
  const [saving, setSaving] = useState("");
  const [playing, setPlaying] = useState("");
  const voice = useRef("");
  const version = useRef(0);
  const [revision, setRevision] = useState(0);
  const entries = result?.entries ?? [];
  const exact = entries[0] && norm(entries[0].word) === query;
  const english = /^[a-z][a-z' -]*$/.test(query);
  const pending = !!query && !result && !error;

  function silence() {
    if (voice.current) {
      voice.current = "";
      stopSpeaking();
      setPlaying("");
    }
  }
  useLayoutEffect(() => {
    const node = root.current!;
    const previous = document.activeElement;
    node.showModal();
    input.current?.focus();
    return () => {
      ai.current?.abort();
      if (voice.current) stopSpeaking();
      node.close();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    if (!query) return;
    const ticket = version.current;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await apiFetch("/api/dict/search?q=" + encodeURIComponent(query), {
          signal: controller.signal,
        });
        if (!response.ok) throw Error();
        const data: Result = await response.json();
        if (!controller.signal.aborted && version.current === ticket) {
          setResult(data);
          setError("");
        }
      } catch {
        if (!controller.signal.aborted && version.current === ticket)
          setError("查词暂时不可用，请重试。");
      }
    }, 145);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, revision]);

  function edit(next: string) {
    setText(next);
    list.current?.scrollTo(0, 0);
    if (norm(next) === query) return;
    version.current++;
    silence();
    ai.current?.abort();
    setAiBusy(false);
    setDetail(null);
    setError("");
    setResult(null);
    setActive(0);
  }
  function updateHistory(next: History) {
    setHistory(next);
    try {
      localStorage.setItem(historyKey, JSON.stringify(next));
    } catch {
      setError("当前浏览器无法保存查词偏好。");
    }
  }
  function remember(word: string) {
    if (history.enabled)
      updateHistory({
        enabled: true,
        words: [word, ...history.words.filter((w) => norm(w) !== norm(word))].slice(0, 6),
      });
  }
  function inspect(hit: Hit) {
    remember(hit.word);
    if (hit.personal && onInspectWord) {
      close();
      onInspectWord(hit.personal);
      return;
    }
    setDetail(hit);
    input.current?.focus();
    list.current?.scrollTo(0, 0);
  }
  function back() {
    if (detail) {
      setDetail(null);
      input.current?.focus();
    } else close();
  }
  function pronounce(word: string) {
    const same = voice.current === word;
    silence();
    if (same) return;
    voice.current = word;
    const done = () => {
      if (voice.current === word) {
        voice.current = "";
        setPlaying("");
      }
    };
    speakEnglish(word, {
      accent,
      onStart: () => {
        if (voice.current === word) setPlaying(word);
      },
      onEnd: done,
      onInterrupted: done,
    });
  }
  async function ask() {
    if (aiBusy || !english) return;
    const controller = new AbortController();
    ai.current = controller;
    setAiBusy(true);
    setError("");
    try {
      const res = await apiFetch("/api/vocab/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: query, forceAI: true }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (controller.signal.aborted) return;
      if (!res.ok || !data.entry?.meaningZh) {
        setError(data.error || "暂未获得释义，请重试。");
        return;
      }
      remember(query);
      const aiWord = typeof data.entry.word === "string" ? data.entry.word.trim() || query : query;
      const original = entries.find((hit) => norm(hit.word) === norm(aiWord));
      setDetail({ ...original, ...data.entry, word: aiWord, source: "ai" });
      list.current?.scrollTo(0, 0);
      input.current?.focus();
    } catch {
      if (!controller.signal.aborted) setError("AI 查询失败，请检查网络。");
    } finally {
      if (!controller.signal.aborted) setAiBusy(false);
    }
  }
  async function add(hit: Hit) {
    const book = result?.book;
    if (!book || saving || hit.inBook) return;
    const ticket = version.current;
    setSaving(hit.word);
    setError("");
    try {
      const { word, meaningZh, meaningEn, phonetic, partOfSpeech, band, collocations } = hit;
      const response = await apiFetch("/api/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word,
          meaningZh,
          meaningEn,
          phonetic,
          partOfSpeech,
          band,
          collocations,
          wordbookId: book.id,
          topic: "Dictionary",
          autoFillWithAI: false,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.word) throw Error();
      onWordAdded?.();
      if (ticket === version.current) {
        const mark = (item: Hit) =>
          norm(item.word) === norm(word) ? { ...item, inBook: true, personal: data.word } : item;
        setResult((prev) => prev && { ...prev, entries: prev.entries.map(mark) });
        setDetail((prev) => prev && mark(prev));
        remember(word);
      } else setRevision((n) => n + 1);
      pushToast("已将 " + word + " 加入《" + book.name + "》", "success");
    } catch {
      setError("未能确认加入结果，请重新查词核对。");
    } finally {
      setSaving("");
    }
  }
  const shared = {
    accent,
    active,
    query,
    playing,
    saving,
    book: result?.book,
    inspect,
    back,
    add,
    pronounce,
    setActive,
  };
  const grow = useRef<HTMLDivElement>(null);
  const height = useRef(0);
  useLayoutEffect(() => {
    const panel = grow.current;
    if (!panel || reduce) return;
    const previous = panel.getBoundingClientRect().height;
    const running = panel.getAnimations();
    const from = running.length ? previous : height.current;
    running.forEach((animation) => animation.cancel());
    panel.style.height = pending && from ? from + "px" : "";
    const to = panel.getBoundingClientRect().height;
    if (from && Math.abs(to - from) > 1)
      panel.animate([{ height: from + "px" }, { height: to + "px" }], {
        duration: 220,
        easing: "cubic-bezier(.2,.8,.3,1)",
      });
    height.current = to;
  }, [pending, detail, result, history, error, reduce]);
  function choose(index: number) {
    setActive(index);
    list.current?.querySelector('[data-index="' + index + '"]')?.scrollIntoView({ block: "nearest" });
  }
  const items = query ? entries.length : history.words.length;
  return (
    <dialog
      ref={root}
      className="vb-lex-dialog"
      aria-label="词库查词"
      onCancel={(e) => {
        e.preventDefault();
        back();
      }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") return;
        e.stopPropagation();
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Escape") {
          e.preventDefault();
          back();
          return;
        }
        if (detail || e.target !== input.current || !items) return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          choose((active + (e.key === "ArrowDown" ? 1 : -1) + items) % items);
        }
        if (e.key === "Enter") {
          e.preventDefault();
          if (query && entries[active]) inspect(entries[active]);
          else if (!query && history.words[active]) edit(history.words[active]);
        }
      }}
    >
      <LayoutGroup id="verba-dictionary">
        <motion.div
          className="vb-lex"
          drag={!reduce}
          dragControls={drag}
          dragListener={false}
          dragMomentum={false}
          dragConstraints={root}
          dragElastic={0.05}
          initial={reduce ? false : { opacity: 0, y: -10, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: reduce ? 1 : 0.985 }}
          transition={{ duration: reduce ? 0 : 0.2, ease: [0.2, 0.84, 0.28, 1] }}
        >
          <div className="vb-lex-field">
            {detail ? (
              <button type="button" aria-label="返回结果列表" onClick={back}>
                <ArrowLeft size={18} />
              </button>
            ) : (
              <Search size={19} />
            )}
            <input
              ref={input}
              aria-label="搜索单词或中文释义"
              placeholder="搜索单词、短语或中文释义"
              maxLength={120}
              spellCheck={false}
              autoComplete="off"
              value={text}
              onChange={(e) => edit(e.target.value)}
              aria-describedby="dict-status"
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                className="vb-lex-trailing"
                key={text ? "clear" : "hint"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.09 }}
              >
                {text ? (
                  <button
                    type="button"
                    aria-label="清空搜索"
                    onClick={() => {
                      edit("");
                      input.current?.focus();
                    }}
                  >
                    <X size={15} />
                  </button>
                ) : (
                  <kbd>Ctrl / ⌘ K</kbd>
                )}
              </motion.span>
            </AnimatePresence>
            <button type="button" className="vb-lex-close" aria-label="关闭查词" onClick={close}>
              关闭
            </button>
          </div>
          <div className="vb-lex-grow" ref={grow}>
            <div ref={list} className="vb-lex-list">
              <span className="vb-lex-sr" id="dict-status" role="status">
                {pending
                  ? "正在查询"
                  : active < items
                    ? query
                      ? entries[active]?.word
                      : history.words[active]
                    : ""}
              </span>
              {!query ? (
                <>
                  <div className="vb-lex-head">
                    <Clock3 size={14} />
                    最近查询
                    {history.words.length > 0 && (
                      <button
                        onClick={() => {
                          setActive(0);
                          updateHistory({ ...history, words: [] });
                        }}
                      >
                        清空
                      </button>
                    )}
                  </div>
                  {history.words.map((word, i) => (
                    <div
                      key={word}
                      className="vb-lex-row recent"
                      data-index={i}
                      onPointerMove={() => setActive(i)}
                      onFocus={() => setActive(i)}
                    >
                      {i === active && (
                        <motion.span
                          className="vb-lex-hover"
                          layoutId="dict-highlight"
                          transition={{ duration: reduce ? 0 : 0.16 }}
                        />
                      )}
                      <button
                        className="vb-lex-term"
                        onClick={() => {
                          edit(word);
                          input.current?.focus();
                        }}
                      >
                        {word}
                      </button>
                      <button
                        className="vb-lex-icon"
                        aria-label={"移除 " + word}
                        onClick={() => {
                          setActive(0);
                          updateHistory({ ...history, words: history.words.filter((w) => w !== word) });
                        }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  {!history.words.length && (
                    <p className="vb-lex-empty">
                      {history.enabled ? "查看过的单词会出现在这里。" : "已关闭本机查词记录。"}
                    </p>
                  )}
                  <label className="vb-lex-switch">
                    <VerbaToggle
                      variant="switch"
                      checked={history.enabled}
                      onChange={(event) => {
                        setActive(0);
                        updateHistory({ enabled: event.target.checked, words: [] });
                      }}
                    />
                    在此设备记录最近查询
                  </label>
                </>
              ) : pending ? (
                <p className="vb-lex-empty">
                  <Loader2 size={16} className="spin" />
                  正在查词
                </p>
              ) : detail ? (
                <>
                  <div className="vb-lex-head">{detail.source === "ai" ? "AI 解析" : "词条详情"}</div>
                  <DictionaryRow {...shared} hit={detail} detail index={0} featured />
                  <div style={{paddingInline:14,fontSize:14}}><TeachingGloss entry={detail} extraOnly /></div>
                  {detail.meaningEn?.includes(" / ") && <details style={{paddingInline:14,fontSize:13}}><summary>英文释义</summary>{detail.meaningEn}</details>}
                  <LookupExample meaning={coreGloss(detail)} word={detail.word} accent={accent} />
                <WordNote word={detail.word} />
                </>
              ) : (
                <>
                  {exact && <DictionaryRow {...shared} hit={entries[0]} index={0} featured />}
                  {entries.length > (exact ? 1 : 0) && (
                    <div className="vb-lex-head">{exact ? "相关单词" : "匹配结果"}</div>
                  )}
                  {entries.map((item, i) =>
                    i === 0 && exact ? null : (
                      <DictionaryRow key={item.word} {...shared} hit={item} index={i} />
                    ),
                  )}
                  {!entries.length && !error && (
                    <p className="vb-lex-empty">暂无匹配结果，试试其他拼写。</p>
                  )}
                </>
              )}
              {error && (
                <div className="vb-lex-error" role="alert">
                  {error}
                  {query && !result && (
                    <button
                      onClick={() => {
                        setError("");
                        setRevision((n) => n + 1);
                      }}
                    >
                      重试
                    </button>
                  )}
                </div>
              )}
            </div>
            {query && result && (
              <div className="vb-lex-meta">
                {result.book && <span data-tip={result.book.name}>当前词书 · {result.book.name}</span>}
                {english && !detail && (
                  <button disabled={aiBusy} onClick={() => void ask()}>
                    {aiBusy ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
                    {aiBusy
                      ? "解析中…"
                      : exact
                        ? "AI 深度解析"
                        : entries.length
                          ? "AI 查询原词"
                          : "使用 AI 查询"}
                  </button>
                )}
              </div>
            )}
          </div>
          <footer>
            <span>↑ ↓ 选择　↵ 查看　Esc {detail ? "返回" : "关闭"}</span>
            <GripHorizontal aria-hidden="true" size={18} onPointerDown={(e) => drag.start(e)} />
          </footer>
        </motion.div>
      </LayoutGroup>
    </dialog>
  );
}
function DictionaryRow({
  accent,
  hit,
  index,
  featured,
  active,
  detail,
  query,
  playing,
  saving,
  book,
  inspect,
  back,
  add,
  pronounce,
  setActive,
}: {
  hit: Hit;
  accent:"en-US"|"en-GB";
  index: number;
  featured?: boolean;
  active: number;
  detail?: boolean;
  query: string;
  playing: string;
  saving: string;
  book?: Result["book"];
  inspect: (item: Hit) => void;
  back: () => void;
  add: (item: Hit) => void;
  pronounce: (word: string) => void;
  setActive: (index: number) => void;
}) {
  const reduce = useReducedMotion();
  const selected = index === active && !detail;
  const isPlaying = playing === hit.word;
  const title = hit.inBook ? "已加入" : "加入";

  return (
    <div
      data-selected={selected}
      className={"vb-lex-row" + (featured ? " featured" : "")}
      data-index={index}
      onPointerMove={(e) => {
        if (!detail && e.pointerType === "mouse" && active !== index) setActive(index);
      }}
      onFocus={() => {
        if (!detail) setActive(index);
      }}
    >
      {selected && !featured && (
        <motion.span
          className="vb-lex-hover"
          layoutId="dict-highlight"
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 570, damping: 41 }}
        />
      )}
      <button
        type="button"
        className="vb-lex-term"
        onClick={() => (detail ? back() : inspect(hit))}
        aria-label={detail ? "返回结果" : "查看 " + hit.word}
      >
        <span className="vb-lex-line">
          <strong>{highlight(hit.word, query)}</strong>
          {preferredIpa(hit,accent) && <Phonetic value={preferredIpa(hit,accent)} />}
          {hit.form && <small>{hit.form}</small>}
          {hit.personal && <small>{labels[hit.personal.status]}</small>}
        </span>
        <span className="vb-lex-meaning">{highlight(coreGloss(hit) || "暂无中文释义", query)}</span>
        {featured && hit.meaningEn && !hit.meaningEn.includes(" / ") && <span className="vb-lex-en">{hit.meaningEn}</span>}
        {detail && hit.collocations?.length ? (
          hit.collocations.map(phrase=>{
            const zh=seedPhraseZh(phrase);
            return <span className="vb-lex-en" key={phrase}>{phrase}{zh&&" · "+zh}</span>;
          })
        ) : null}
      </button>
      <div className="vb-lex-actions">
        <button
          className="vb-lex-icon"
          type="button"
          aria-label={(isPlaying ? "停止播放 " : "朗读 ") + hit.word}
          aria-pressed={isPlaying}
          onClick={() => pronounce(hit.word)}
        >
          {isPlaying ? (
            <span className="vb-lex-wave">
              <i />
              <i />
              <i />
              <i />
            </span>
          ) : (
            <Volume2 size={16} />
          )}
        </button>
        {book && (
          <button
            type="button"
            className="vb-lex-add"
            disabled={!!saving || hit.inBook || !hit.meaningZh}
            data-added={!!hit.inBook}
            onClick={() => void add(hit)}
            aria-label={title + " " + hit.word + " · " + book.name}
            data-tip={title + "《" + book.name + "》"}
          >
            {saving === hit.word ? (
              <Loader2 className="spin" size={14} />
            ) : hit.inBook ? (
              <>
                <Check size={14} />
                已加入
              </>
            ) : (
              <>
                <Plus size={14} />
                加入
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
