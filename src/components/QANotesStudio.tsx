"use client";

import { narrationVoice } from "@/lib/speaking-presets";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown, ArrowUp, ArrowUpRight, BookOpen, Check, Copy, Ellipsis, Languages,
  LetterText, MessageCircle, PanelLeft, PenLine, Pencil, Plus, Square, Trash2, Volume2, WholeWord,
} from "lucide-react";
import type { UnifiedQAItem as Thread } from "@/app/api/qa/history/route";
import { apiFetch } from "@/lib/api";
import { speakEnglish, stopSpeaking } from "@/lib/speech";
import { useMediaBoundary, useTaskTarget } from "./TaskProvider";
import { useToast } from "./ToastProvider";
import { ActionError } from "./ui/VerbaConfirm";
import { MessageField, VerbaSearch, WelcomeText } from "./ui/VerbaFields";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { FormattedAIText } from "./ui/FormattedAIText";
import { ShinyText } from "./ui/ShinyText";
import { ParticleV } from "./ui/ParticleV";

const prompts = [
  { icon: WholeWord, label: "词汇辨析", text: "请对比 affect 和 effect 的用法，并各举一个例句。", example: "affect 和 effect" },
  { icon: LetterText, label: "语法解析", text: "请分析这句话的语法结构：\n", example: "" },
  { icon: PenLine, label: "写作润色", text: "请把这段英文润色得更自然，并解释改动：\n", example: "" },
  { icon: Languages, label: "中英翻译", text: "请在中文和英文之间翻译以下内容，保留原文语气：\n", example: "" },
];

function period(time: string) {
  const date = new Date(time.includes("T") ? time : time.replace(" ", "T") + "Z");
  const now = new Date();
  const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const ago = (day(now) - day(date)) / 86400000;
  return ago <= 0 ? "今天" : ago === 1 ? "昨天" : ago < 7 ? "过去 7 天" : "更早";
}

async function getThread(uid: string) {
  const response = await apiFetch("/api/qa/history?uid=" + encodeURIComponent(uid));
  if (!response.ok) throw Error();
  const data = await response.json();
  if (!data.items[0]) throw Error();
  return data.items[0] as Thread;
}

type Props = { accent: "en-GB" | "en-US"; demo: boolean; onRead: (id: number) => void };

export function QANotesStudio({ accent, demo, onRead }: Props) {
  const { pushToast, confirmAction } = useToast();
  const reduce = useReducedMotion();
  const [items, setItems] = useState<Thread[]>([]);
  const [current, setCurrent] = useState<Thread | null>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [folded, setFolded] = useState(() => typeof window !== "undefined" && window.innerWidth <= 960);
  const [menu, setMenu] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ uid: string; title: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [more, setMore] = useState(false);
  const [version, refresh] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<{ key: string; question: string } | null>(null);
  const [playing, setPlaying] = useState("");
  const [away, setAway] = useState(false);
  const [intro, setIntro] = useState(true);
  const [template, setTemplate] = useState("");
  const revision = useRef(0);
  const sequence = useRef(0);
  const scroll = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLFormElement>(null);
  const key = current?.uid ?? "new";
  const input = drafts[key] ?? "";
  const sending = pending?.key === key;
  const welcome = !current && !sending;
  const seconds = reduce ? 0 : .2;
  function draft(value: string) {
    setDrafts(old => ({ ...old, [key]: value }));
  }
  function select(thread: Thread | null) {
    revision.current++;
    stopSpeaking();
    setTemplate("");
    setCurrent(thread);
    if (window.innerWidth <= 960) setFolded(true);
    setMenu(null);
    setEdit(null);
    setIntro(false);
    setAway(false);
  }

  const visible = useTaskTarget("qa", async task => {
    if (!task.target) return;
    const ticket = ++revision.current;
    try {
      const thread = await getThread(task.target);
      if (ticket === revision.current) select(thread);
    } catch { pushToast("问答已移除或暂时无法打开", "error"); }
  });
  useMediaBoundary(visible, stopSpeaking);

  const load = useCallback(async (offset = 0) => {
    const ticket = ++sequence.current;
    setLoading(true);
    setFailed(false);
    try {
      const request = new URLSearchParams({ q: query, kind, offset: String(offset) });
      const res = await apiFetch("/api/qa/history?" + request);
      if (!res.ok) throw Error();
      const data = await res.json();
      if (ticket !== sequence.current) return;
      setItems(old => offset ? [...old, ...data.items.filter((t: Thread) => !old.some(i => i.uid === t.uid))] : data.items);
      setMore(data.hasMore);
    } catch {
      if (ticket === sequence.current) setFailed(true);
    } finally {
      if (ticket === sequence.current) setLoading(false);
    }
  }, [query, kind]);
  useEffect(() => {
    if (!visible) return;
    sequence.current++;
    const timer = setTimeout(() => void load(), query ? 180 : 0);
    return () => { clearTimeout(timer); };
  }, [load, version, visible, query]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest(".qa-options"))) setMenu(null);
    };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(null); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);

  const bottom = useCallback((smooth = true) => {
    const el = scroll.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth && !reduce ? "smooth" : "instant" });
  }, [reduce]);
  useEffect(() => {
    if (!visible) return;
    const frame = requestAnimationFrame(() => bottom(false));
    return () => cancelAnimationFrame(frame);
  }, [key, current?.turns.length, sending, visible, bottom]);

  async function send() {
    const question = input.trim();
    if (!question || pending) return;
    const origin = revision.current;
    setTemplate("");
    setIntro(false);
    setPending({ key, question });
    draft("");
    try {
      const res = await apiFetch("/api/qa/history", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, askAI: true, uid: current?.uid, demo }),
      });
      const result = await res.json();
      if (!res.ok) {
        pushToast(result.error || "提问失败", "error");
        setDrafts(old => ({ ...old, [key]: old[key] || question }));
        return;
      }
      const thread = await getThread(result.uid);
      if (origin === revision.current) {
        setCurrent(thread);
        setDrafts(old => key === "new" ? { ...old, new: "", [thread.uid]: old.new ?? "" } : old);
      } else {
        setCurrent(old => old?.uid === thread.uid ? thread : old);
      }
    } catch {
      pushToast("请先核对历史记录，再决定是否重试", "error");
      setDrafts(old => ({ ...old, [key]: old[key] || question }));
    } finally {
      refresh(v => v + 1);
      setPending(null);
    }
  }

  async function rename() {
    if (!edit?.title.trim()) return;
    const { uid, title } = edit;
    try {
      const res = await apiFetch("/api/qa/history", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, title }),
      });
      if (!res.ok) throw Error();
      const saved = await res.json();
      const update = (t: Thread) => t.uid === uid ? { ...t, title: saved.title } : t;
      setItems(old => old.map(update));
      setCurrent(old => old && update(old));
      setEdit(null);
      refresh(v => v + 1);
    } catch { pushToast("改名失败，请重试", "error"); }
  }

  function remove(item: Thread) {
    setMenu(null);
    const reading = item.kind === "reading";
    confirmAction({
      tone: "danger", title: reading ? "删除阅读记录？" : "删除问答？",
      subject: item.title,
      detail: reading ? "关联的阅读笔记和追问也会一并删除，原文章会保留。" : "本次问答的全部消息将被删除，无法直接撤销。",
      action: "确认删除",
      run: async () => {
        const res = await apiFetch("/api/qa/history?uid=" + item.uid, { method: "DELETE" });
        if (!res.ok || !(await res.json()).ok) throw new ActionError("删除失败，请重试。");
        if (item.uid === key) select(null);
        setItems(old => old.filter(t => t.uid !== item.uid));
        refresh(v => v + 1);
        return "已删除";
      },
    });
  }

  function options(item: Thread, place: string) {
    const id = place + item.uid;
    return <div className="qa-options">
      <button type="button" aria-label="更多操作" aria-expanded={menu === id}
        onClick={() => setMenu(menu === id ? null : id)}><Ellipsis size={17} /></button>
      <AnimatePresence>
        {menu === id && <motion.div className="qa-menu" initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: seconds }}>
          <button onClick={() => { setEdit({ uid: item.uid, title: item.title }); setMenu(null); }}>
            <Pencil size={14} />重命名</button>
          <button disabled={pending?.key === item.uid} onClick={() => remove(item)}><Trash2 size={14} />删除</button>
        </motion.div>}
      </AnimatePresence>
    </div>;
  }
  function editor() {
    return <form className="qa-edit" onSubmit={e => { e.preventDefault(); void rename(); }}>
      <input autoFocus aria-label="问答标题" maxLength={80} value={edit?.title ?? ""}
        onFocus={e => e.target.select()} onChange={e => setEdit({ uid: edit!.uid, title: e.target.value })}
        onKeyDown={e => { if (e.key === "Escape") setEdit(null); }} />
      <button aria-label="保存标题" disabled={!edit?.title.trim()}><Check size={16} /></button>
    </form>;
  }
  function audio(text: string, id: string) {
    const english = text.match(/[a-zA-Z][a-zA-Z ’'.,!?–-]*/g)?.join(" ").trim();
    if (!english) return null;
    const active = playing === id;
    return <button aria-label={active ? "停止朗读" : "朗读英文"} data-tip="" onClick={() => {
      if (active) { stopSpeaking(); setPlaying(""); return; }
      const done = () => setPlaying(old => old === id ? "" : old);
      speakEnglish(english, { accent, voice:english.includes(" ") ? narrationVoice(accent) : undefined, onEnd: done, onInterrupted: done });
      setPlaying(id);
    }}>{active ? <Square size={15} /> : <Volume2 size={16} />}</button>;
  }

  const quote = current && current.sourcePage !== "自由提问" && !current.wholeArticle
    ? current.contextSentence || current.selectedText : "";
  return (
    <div className="qa-shell" data-folded={folded} data-intro={intro}>
      <aside inert={folded}>
        <div className="qa-side">
          <button className="qa-new" onClick={() => { select(null); draftNew(); }}>
            <Plus size={17} />新建问答
          </button>
          <VerbaSearch placeholder="搜索问答与阅读解析" value={query} onChange={setQuery} />
          <VerbaSegmented label="问答来源" value={kind} onChange={setKind}
            options={[{ value: "all", label: "全部" }, { value: "qa", label: "问答" }, { value: "reading", label: "阅读" }]} />
          <div className="qa-history" onScroll={e => {
            const el = e.currentTarget;
            if (more && !loading && !failed && el.scrollHeight - el.clientHeight - el.scrollTop < 60) void load(items.length);
          }}>
            <AnimatePresence initial={false}>
              {items.map((item, index) => {
                const group = period(item.updatedAt);
                const Icon = item.kind === "reading" ? BookOpen : MessageCircle;
                return <motion.div key={item.uid} exit={{ opacity: 0, height: 0, pointerEvents: "none" }} transition={{ duration: seconds }}>
                  {(!index || group !== period(items[index - 1].updatedAt)) && <h3>{group}</h3>}
                  <div className="qa-row" data-selected={item.uid === key}>
                    {edit?.uid === item.uid && item.uid !== key ? editor() : <>
                      <button className="qa-thread" data-tip={item.title} onClick={() => select(item)}>
                        <Icon size={15} /><span>{item.title}</span>
                      </button>
                      {options(item, "list")}
                    </>}
                  </div>
                </motion.div>;
              })}
            </AnimatePresence>
            {!loading && !items.length && !failed && <p>{query ? "没有匹配的记录" : "暂无记录"}</p>}
            {loading ? <p>读取中…</p> : (more || failed) &&
              <button onClick={() => void load(failed ? 0 : items.length)}>{failed ? "重新加载" : "加载更多"}</button>}
          </div>
        </div>
      </aside>
      <main className="qa-main" data-welcome={welcome}>
        <header>
          <button aria-label={folded ? "展开历史" : "收起历史"} data-tip="" onClick={() => setFolded(!folded)}><PanelLeft size={18} /></button>
          {folded && <button aria-label="新建问答" data-tip="" onClick={() => { select(null); draftNew(); }}><Plus size={19} /></button>}
          {current && (edit?.uid === current.uid ? editor() : <strong>{current.title}</strong>)}
          {demo && <small>本地演示 · 示例回答</small>}
          {current && options(current, "header")}
        </header>
        <AnimatePresence initial={false} mode="popLayout">
        {welcome ? <motion.div key="welcome" className="qa-welcome" exit={{ opacity: 0, scale: .85, y: -14, pointerEvents: "none" }} transition={{ duration: seconds }}>
          <ParticleV active={visible} intro={intro} typing={!!input} />
          <h1><WelcomeText text="今天想学点什么？" /></h1>
        </motion.div> : (
          <motion.div key="stream" exit={{ opacity: 0, pointerEvents: "none" }} transition={{ duration: seconds }} ref={scroll} className="qa-stream" onScroll={e => {
            const el = e.currentTarget;
            setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 100);
          }}>
            <div className="qa-column" key={key}>
              {current && (quote || current.articleId) && <details open className="qa-quote">
                <summary>{current.sourcePage}</summary>
                {quote && <p data-word-lookup="true">{quote}</p>}
                <div>{audio(quote, "source")}
                  {current.articleId && <button onClick={() => onRead(current.rawId)}>返回原文 <ArrowUpRight size={14} /></button>}
                </div>
              </details>}
              {current?.turns.map((turn, index) => turn.role === "user" ?
                <p className="qa-user" key={index}>{turn.content}</p> :
                <article key={index}>
                  <strong><i aria-hidden="true" className="qa-v"/> Verba</strong>
                  <div data-word-lookup="true">
                    <FormattedAIText text={turn.content} style={{ lineHeight: 1.85, gap: 8 }} />
                  </div>
                  <footer>
                    <button aria-label="复制回答" data-tip="" onClick={async () => {
                      try { await navigator.clipboard.writeText(turn.content); pushToast("已复制回答", "success"); }
                      catch { pushToast("复制失败，请选中文字复制", "error"); }
                    }}><Copy size={15} /></button>
                    {audio(turn.content, String(index))}
                  </footer>
                </article>
              )}
              {sending && <>
                <p className="qa-user">{pending.question}</p>
                <div className="qa-thinking" role="status"><motion.i aria-hidden="true" layoutId={reduce?undefined:"qa-brand-mark"} className="qa-v"/><ShinyText text="正在构思回答…" /></div>
              </>}
            </div>
          </motion.div>
        )}
        </AnimatePresence>
        <motion.div className="qa-composer" layout={reduce ? false : "position"} layoutDependency={welcome}
          transition={{ duration: reduce ? 0 : .34, ease: [.22, .8, .22, 1] }}>
          {!welcome && away && <button className="qa-bottom" aria-label="回到最新消息" onClick={() => bottom()}><ArrowDown size={17} /></button>}
          <form ref={composer} onSubmit={e => { e.preventDefault(); void send(); }}>
            <MessageField rows={1} className="vb-message" aria-label="英语问题"
              value={input} placeholder={welcome ? "输入问题，或粘贴一段英文…" : "继续追问…"}
              onFocus={() => setIntro(false)} onChange={e => { setTemplate(""); draft(e.target.value); }}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send();
                }
              }} />
            <button className="qa-send" aria-label="发送问题" disabled={!input.trim() || !!pending}><ArrowUp size={21} /></button>
          </form>
          {welcome && <div className="qa-prompts">
            {prompts.map(({ icon: Icon, label, text, example }) =>
              <button key={label} onClick={() => {
                const source = template === input ? "" : input.trim();
                const next = source ? (example ? text.replace(example, () => source) : text + source) : text;
                setTemplate(next);
                draft(next);
                requestAnimationFrame(() => {
                  const field = composer.current?.querySelector("textarea");
                  field?.focus();
                  const start = example && !source ? text.indexOf(example) : next.length;
                  field?.setSelectionRange(start, start + example.length);
                });
              }}><Icon size={16} />{label}</button>)}
          </div>}
        </motion.div>
      </main>
    </div>
  );

  function draftNew() {
    setDrafts(old => ({ ...old, new: "" }));
    setQuery("");
    setKind("all");
    requestAnimationFrame(() => composer.current?.querySelector("textarea")?.focus());
  }
}
