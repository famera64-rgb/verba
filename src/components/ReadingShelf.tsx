"use client";
import { useState, useRef, useEffect } from "react";
import { ArrowRight, Ellipsis, Trash2, ChevronDown } from "lucide-react";
import type { Article, SentenceNote } from "@/lib/types";
import { VerbaToggle } from "./ui/VerbaToggle";

export function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
type ShelfProps = {
  articles: Article[];
  open: (art: Article) => void;
  remove: (art: Article) => void;
  allowDelete: boolean;
  resume: boolean;
};
export function ReadingShelf({ articles, open, remove, allowDelete, resume }: ShelfProps) {
  const last =
    resume &&
    articles
      .filter((a) => a.position && a.position.progress > 0 && a.position.progress < 100)
      .sort((a, b) => b.position!.updated - a.position!.updated)[0];
  const [menu, setMenu] = useState<number>();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    function close(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setMenu(undefined);
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menu]);
  return (
    <>
      {last && (
        <button className="rd-resume" onClick={() => open(last)}>
          <span>
            <small>上次读到 {last.position!.progress}%</small>
            <strong>{last.title}</strong>
            <span className="rd-track">
              <i style={{ width: last.position!.progress + "%" }} />
            </span>
          </span>
          <span>
            继续阅读 <ArrowRight size={16} />
          </span>
        </button>
      )}
      <div className="article-book-grid">
        {articles.map((a) => (
          <article className="rd-card" key={a.id}>
            <div className="rd-meta">
              <span>{{ ai: "AI 定制", custom: "外部导入", seed: "精选示范" }[a.sourceType]}</span>·
              <span>{a.band}</span>
              {allowDelete && (
                <div
                  className="rd-menu"
                  ref={menu === a.id ? ref : null}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setMenu(undefined);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.currentTarget.querySelector("button")?.focus();
                      setMenu(undefined);
                    }
                  }}
                >
                  <button
                    className="btn btn-ghost btn-icon"
                    aria-label={"更多操作 " + a.title}
                    aria-expanded={menu === a.id}
                    onClick={() => setMenu(menu === a.id ? undefined : a.id)}
                  >
                    <Ellipsis size={17} />
                  </button>
                  {menu === a.id && (
                    <button
                      className="rd-delete"
                      onClick={() => {
                        setMenu(undefined);
                        remove(a);
                      }}
                    >
                      <Trash2 size={14} />
                      删除文章
                    </button>
                  )}
                </div>
              )}
            </div>
            <h2>
              <button title={a.title} onClick={() => open(a)}>
                {a.title}
              </button>
            </h2>
            <p>{a.content}</p>
            <footer>
              {wordCount(a.content)} 词{" "}
              {a.targetWords.length > 0 && " · " + a.targetWords.length + " 个目标词"}
              {a.position?.progress
                ? " · " + (a.position.progress === 100 ? "已到文末" : "读到 " + a.position.progress + "%")
                : ""}
              <ArrowRight size={16} />
            </footer>
          </article>
        ))}
      </div>
    </>
  );
}

export function NoteShelf({ notes, open }: { notes: SentenceNote[]; open: (n: SentenceNote) => void }) {
  const [query, setQuery] = useState("");
  const [hidden, setHidden] = useState(false);
  const groups = new Map<number | null, SentenceNote[]>();
  for (const n of notes) {
    if (
      ![n.articleTitle, n.sentence, n.analysis.translation]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    )
      continue;
    if (!groups.has(n.articleId)) groups.set(n.articleId, []);
    groups.get(n.articleId)!.push(n);
  }
  return (
    <div className="rd-notes">
      <div>
        <input
          className="input"
          aria-label="搜索难句"
          placeholder="搜索文章、原句或译文"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <label>
          <VerbaToggle variant="switch" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
          隐藏译文
        </label>
      </div>
      {!groups.size && <p>{notes.length ? "没有匹配的收藏" : "解析句子后，点击书签收藏难句。"}</p>}
      {Array.from(groups, ([id, items]) => (
        <section key={id ?? 0}>
          <h4>
            {items[0].articleTitle || "无关联文章"} · {items.length}
          </h4>
          {items.map((n) => (
            <details key={n.id}>
              <summary>
                <ChevronDown size={16} />
                {n.sentence}
              </summary>
              {!hidden && <p>{n.analysis.translation}</p>}
              <p>{n.analysis.skeleton.summary}</p>
              {n.analysis.grammarPoints.map((g) => (
                <p key={g.title}>{g.title}</p>
              ))}
              {id && (
                <button className="btn btn-secondary btn-sm" onClick={() => open(n)}>
                  回到原文与解析 <ArrowRight size={14} />
                </button>
              )}
            </details>
          ))}
        </section>
      ))}
    </div>
  );
}
