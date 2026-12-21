"use client";
import { DetailFold } from "./WordUsage";
import { coreGloss } from "@/components/TeachingGloss";
import {preferredIpa} from "@/lib/phonetics";
import { Phonetic } from "./ui/Phonetic";
import { useEffect, useState } from "react";
import { Trash2, Check, BookOpen } from "lucide-react";
import { memoryTarget, operationId } from "@/lib/manual-memory";
import type { StudyPlan } from "@/lib/study";
import { apiFetch } from "@/lib/api";
import type { VocabWord, Wordbook, DictionaryHit } from "@/lib/types";
import { VerbaSelect } from "./ui/VerbaSelect";
import { useToast } from "./ToastProvider";
import { ActionError } from "./ui/VerbaConfirm";

type Book = Pick<Wordbook, "id" | "name">;
export function WordRecord({
  word,
  current,
  changed,
}: {
  word: VocabWord;
  current: Book | null;
  changed: () => void;
}) {
  const [info, setInfo] = useState<{ books: Book[]; studyCount: number; studyZone: string; word: VocabWord } | null>(null);
  const [error, setError] = useState(false);
  const { confirmAction } = useToast();
  useEffect(() => {
    const controller = new AbortController();
    void apiFetch("/api/vocab/" + word.id, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!controller.signal.aborted) setInfo(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [word.id]);
  function confirm(removeOnly: boolean) {
    if (!info) return;
    confirmAction({
      tone: removeOnly ? "warning" : "danger",
      title: removeOnly ? "从当前词书移除？" : "彻底删除自定义词？",
      subject: word.word,
      detail: removeOnly
        ? "仅从《" + current?.name + "》移除。学习记忆和到期复习保留，其他词书不受影响。"
        : "将从全部 " +
          info.books.length +
          " 本词书删除并清除该词的个人例句、记忆和复习安排，已完成的任务数量保留。无法撤销。",
      action: removeOnly ? "移出词书" : "彻底删除",
      run: async () => {
        const res = await apiFetch(removeOnly ? "/api/vocab/batch" : "/api/vocab/" + word.id, {
          method: removeOnly ? "POST" : "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            removeOnly
              ? { action: "remove", ids: [word.id], bookId: current?.id }
              : { action: "delete-custom", word: word.word, bookIds: info.books.map((b) => b.id) },
          ),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new ActionError(data.error || "请刷新核对词书");
        changed();
        return removeOnly ? "已从词书移除，记忆保留" : "自定义词已删除";
      },
    });
  }
  if (error) return <p role="alert">无法加载学习记录，请重新打开。</p>;
  if (!info) return <p role="status" className="vb-detail-empty">正在加载学习记录…</p>;
  const {books, studyZone: timeZone, studyCount} = info;
  const day = new Intl.DateTimeFormat("sv-SE", {timeZone});
  const today = day.format(new Date());
  const stamp = (date: string) => Date.parse(date + "T00:00:00Z");
  function describe(value: string | null, upcoming = false) {
    if (!value) return {label: upcoming ? "尚未安排" : "暂无记录", date: ""};
    const when = new Date(value);
    const key = day.format(when);
    const delta = (stamp(key) - stamp(today)) / 86400000;
    const date = when.toLocaleDateString("zh-CN", {
      timeZone, year: key.slice(0,4) === today.slice(0,4) ? undefined : "numeric", month:"long", day:"numeric"
    });
    const label = delta === 0 ? "今天" : delta === 1 ? "明天" : delta === -1 ? "昨天" : "";
    if (upcoming && delta < 0) return {label:"已到复习时间", date:"原定 " + date};
    return label ? {label,date} : {label:date,date:""};
  }
  const next = describe(info.word.nextReviewAt, true);
  const last = describe(info.word.lastReviewedAt);
  const removable = books.some(book => book.id === current?.id);
  return <section className="vb-word-record">
    <div className="vb-review-label">下次复习</div>
    <div className="vb-review-date"><strong>{next.label}</strong>{next.date && <span>{next.date}</span>}</div>
    <dl>
      <div><dt>最近学习</dt><dd>{[last.label,last.date].filter(Boolean).join(" · ")}</dd></div>
      <div><dt>任务学习次数</dt><dd>{studyCount} 次</dd></div>
    </dl>
    <h3>所在词书 <small>{books.length} 本</small></h3>
    {books.map(book => <div key={book.id} className="vb-record-book">
      <BookOpen size={17} aria-hidden/>{book.name}{book.id === current?.id && <small>当前词书</small>}
    </div>)}
    {!books.length && <p className="vb-detail-empty">暂未加入词书</p>}
    {(removable || word.isCustom) && <DetailFold label="管理词书">
      {removable && <button type="button" className="btn btn-ghost btn-sm" onClick={()=>confirm(true)}>从当前词书移除</button>}
      {word.isCustom && <button type="button" className="btn btn-ghost btn-sm" style={{color:"var(--danger)"}} onClick={()=>confirm(false)}>
        <Trash2 size={14}/>彻底删除自定义词</button>}
    </DetailFold>}
  </section>;
}

export function AddPreview({ query, choose,accent }: { accent:"en-US"|"en-GB"; query: string; choose: (word: string) => void }) {
  const [matches, setMatches] = useState<{ q: string; entries: DictionaryHit[] } | null>(null);
  const [failed, setFailed] = useState("");
  const q = query.trim().toLowerCase();
  useEffect(() => {
    if (!q) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch("/api/dict/search?q=" + encodeURIComponent(q), {
          signal: controller.signal,
        });
        if (!res.ok) throw Error();
        const { entries } = await res.json();
        if (!controller.signal.aborted) {
          setMatches({ q, entries });
          setFailed("");
        }
      } catch {
        if (!controller.signal.aborted) setFailed(q);
      }
    }, 160);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);
  if (!q) return null;
  const first = matches?.entries[0];
  return (
    <div className="vb-add-preview" role="status">
      {failed === q ? (
        "暂时无法查词，可填写中文释义"
      ) : matches?.q !== q ? (
        "正在查词…"
      ) : first && first.word.toLowerCase() === q ? (
        <>
          <strong>
            {first.word}　<Phonetic value={preferredIpa(first,accent)} />
          </strong>
          <span>{coreGloss(first)}</span>
          {first.personal && <small>已有学习记录，将沿用原释义和进度，不重复建词。</small>}
        </>
      ) : (
        <>
          <span>未精确匹配，可填写自己的释义。</span>
          <div>
            {matches.entries.slice(0, 3).map((w) => (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                key={w.word}
                onClick={() => choose(w.word)}
              >
                {w.word}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function BatchTools({ books, ids, words, plan, busy, done }: {
  books: Wordbook[]; ids: number[]; words: VocabWord[]; plan: StudyPlan; busy: boolean; done: () => void;
}) {
  const [book, setBook] = useState("");
  const { confirmAction } = useToast();
  const target = books.find((b) => String(b.id) === book);
  function change(action: "mastered" | "fuzzy" | "copy") {
    const copy = action === "copy";
    const payload = copy ? { action, ids, bookId: target?.id } : {
      action, targets: words.map(memoryTarget), token: operationId(), day: plan.day, generation: plan.generation,
    };
    const label = copy ? "加入词书" : action === "mastered" ? "标为已掌握" : "标为待巩固";
    confirmAction({
      tone: "normal",
      title: label + "？",
      subject: "已选 " + ids.length + " 个词",
      detail: copy
        ? "加入《" + target?.name + "》，保留原词书和学习记忆，自动跳过重复项。"
        : "同步更新各本词书的学习状态及复习安排，不增加今日任务数。",
      action: label,
      run: async () => {
        const response = await apiFetch("/api/vocab/batch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (!response.ok || !data.ok) throw new ActionError(data.error || "更新失败");
        done();
        return "已处理 " + ids.length + " 个单词";
      },
    });
  }
  return (
    <div className="vb-batch">
      <strong>
        <Check size={14} />
        已选 {ids.length} / 200
      </strong>
      <button
        className="btn btn-secondary btn-sm"
        disabled={busy || !ids.length || ids.length !== words.length}
        onClick={() => change("mastered")}
      >
        已掌握
      </button>
      <button className="btn btn-secondary btn-sm" disabled={busy || !ids.length || ids.length !== words.length} onClick={() => change("fuzzy")}>
        待巩固
      </button>
      <VerbaSelect
        size="sm"
        width={168}
        placeholder="选择目标词书"
        ariaLabel="选择目标词书"
        options={books.map((b) => ({ label: b.name, value: String(b.id) }))}
        value={book}
        onChange={setBook}
      />
      <button
        disabled={!target || !ids.length}
        className="btn btn-soft-accent btn-sm"
        onClick={() => change("copy")}
      >
        加入词书
      </button>
    </div>
  );
}
