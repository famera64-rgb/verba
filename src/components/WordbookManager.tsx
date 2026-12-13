"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Wordbook } from "@/lib/types";
import { ActionError } from "./ui/VerbaConfirm";
import { useToast } from "./ToastProvider";
import { VerbaSelect } from "./ui/VerbaSelect";

interface WordbookManagerProps {
  wordbooks: Wordbook[];
  activeWordbook: Wordbook | null;
  onWordbooksChanged: (wordbooks: Wordbook[], active: Wordbook | null) => void;
  onJumpToStudy: () => void;
  onJumpToList: () => void;
}

interface QuizQuestion {
  id: number;
  word: string;
  band: string;
  prompt: string;
  options: string[];
}

const EXAM_CATALOG = [
  {
    tag: "ky",
    name: "2027 考研大纲核心词",
    level: "考研",
    desc: "基于本地 ECDICT 提取全部考研英语大纲核心词，含音标与精准中文释义。",
  },
  {
    tag: "ielts",
    name: "雅思 IELTS 核心词库",
    level: "IELTS",
    desc: "覆盖雅思听读写高频学术与话题核心词。",
  },
  {
    tag: "toefl",
    name: "托福 TOEFL 核心词库",
    level: "TOEFL",
    desc: "覆盖托福阅读与听力高频学科词汇。",
  },
  {
    tag: "cet6",
    name: "大学英语六级 CET-6",
    level: "CET-6",
    desc: "大学英语六级考试核心高频词汇。",
  },
  {
    tag: "cet4",
    name: "大学英语四级 CET-4",
    level: "CET-4",
    desc: "大学英语四级考试核心高频词汇。",
  },
  {
    tag: "gre",
    name: "GRE 学术进阶词库",
    level: "GRE",
    desc: "高阶学术阅读与 GRE 核心词表。",
  },
] as const;

const SOURCE_BADGE: Record<Wordbook["sourceType"], { label: string; cls: string }> = {
  builtin: { label: "内置精选", cls: "tag" },
  imported: { label: "本地导入", cls: "tag tag-warn" },
  ai: { label: "AI 定制", cls: "tag tag-accent" },
  custom: { label: "自定义", cls: "tag" },
};

export function WordbookManager({
  wordbooks,
  activeWordbook,
  onWordbooksChanged,
  onJumpToStudy,
  onJumpToList,
}: WordbookManagerProps) {
  const { pushToast, confirmAction } = useToast();
  const [switchingId, setSwitchingId] = useState<number | null>(null);
  const [catalogCounts, setCatalogCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    void (async () => {
      try {
        const res = await apiFetch("/api/wordbooks?includeCatalog=1");
        if (res.ok) {
          const data = (await res.json()) as { catalogCounts?: Record<string, number> };
          if (data.catalogCounts) setCatalogCounts(data.catalogCounts);
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  // Custom blank wordbook modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createDesc, setCreateDesc] = useState("");
  const [createBusy, setCreateBusy] = useState(false);

  const handleCreateCustomBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim() || createBusy) return;
    setCreateBusy(true);
    try {
      const res = await apiFetch("/api/wordbooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createName.trim(),
          description: createDesc.trim() || "自定义强化单词本，随时收藏需要重点攻克的词汇。",
          sourceType: "custom",
          level: "强化本",
          setActive: false,
        }),
      });
      const data = (await res.json()) as {
        wordbooks?: Wordbook[];
        activeWordbook?: Wordbook | null;
        error?: string;
      };
      if (!res.ok) {
        pushToast(data.error ?? "创建失败", "error");
        return;
      }
      onWordbooksChanged(data.wordbooks ?? wordbooks, data.activeWordbook ?? activeWordbook);
      pushToast(`已创建自定义单词本《${createName.trim()}》`, "success");
      setCreateOpen(false);
      setCreateName("");
      setCreateDesc("");
    } finally {
      setCreateBusy(false);
    }
  };

  // Import modal state
  const [importOpen, setImportOpen] = useState(false);
  const [importName, setImportName] = useState("");
  const [importLevel, setImportLevel] = useState("Band 7.0");
  const [importText, setImportText] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [importingTag, setImportingTag] = useState<string | null>(null);

  const handleImportCatalogBook = async (item: (typeof EXAM_CATALOG)[number]) => {
    if (importingTag) return;
    setImportingTag(item.tag);
    try {
      const res = await apiFetch("/api/wordbooks/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          presetTag: item.tag,
          bookName: item.name,
          description: item.desc,
          level: item.level,
          setActive: false,
        }),
      });
      const data = (await res.json()) as {
        totalProcessed?: number;
        wordbooks?: Wordbook[];
        activeWordbook?: Wordbook | null;
        error?: string;
      };
      if (!res.ok) {
        pushToast(data.error ?? "导入词书失败", "error");
        return;
      }
      onWordbooksChanged(data.wordbooks ?? [], data.activeWordbook ?? null);
      pushToast(`已将《${item.name}》（${data.totalProcessed ?? 0} 词）导入到「我的单词书」，可随时切换使用`, "success");
    } finally {
      setImportingTag(null);
    }
  };

  // AI Test modal state
  const [testOpen, setTestOpen] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [goalTopic, setGoalTopic] = useState("IELTS Academic & Daily Fluency");
  const [generatingBook, setGeneratingBook] = useState(false);

  const handleActivate = async (book: Wordbook) => {
    if (book.isActive || switchingId !== null) return;
    setSwitchingId(book.id);
    try {
      const res = await apiFetch(`/api/wordbooks/${book.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: true }),
      });
      const data = (await res.json()) as {
        wordbooks?: Wordbook[];
        activeWordbook?: Wordbook | null;
        error?: string;
      };
      if (!res.ok) {
        pushToast(data.error ?? "切换单词书失败", "error");
        return;
      }
      onWordbooksChanged(data.wordbooks ?? wordbooks, data.activeWordbook ?? book);
      pushToast(`已切换当前在背单词书：《${book.name}》`, "success");
    } finally {
      setSwitchingId(null);
    }
  };

  const handleDelete = (book: Wordbook) => {
    if (wordbooks.length <= 1) {
      pushToast("至少需要保留一本单词书", "info");
      return;
    }
    confirmAction({
      tone: "danger",
      title: "删除这本单词书？",
      subject: book.name,
      detail: (book.isActive ? "删除后将自动切换到其他词书。" : "") + "共享的单词记忆会保留，词书目录无法直接恢复。",
      action: "删除词书",
      run: async () => {
        const res = await apiFetch("/api/wordbooks/" + book.id, { method: "DELETE" });
        const data = await res.json() as { wordbooks?: Wordbook[]; activeWordbook?: Wordbook; error?: string };
        if (!res.ok || !data.wordbooks || !data.activeWordbook)
          throw new ActionError(data.error ?? "删除失败，请稍后重试。");
        onWordbooksChanged(data.wordbooks, data.activeWordbook);
        return "已删除单词书《" + book.name + "》";
      },
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!importName.trim()) {
      setImportName(file.name.replace(/\.[^.]+$/, ""));
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImportText(String(reader.result ?? ""));
    };
    reader.readAsText(file, "utf-8");
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importText.trim() || importBusy) return;
    setImportBusy(true);
    try {
      const res = await apiFetch("/api/wordbooks/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookName: importName.trim() || "我的导入单词书",
          level: importLevel,
          rawContent: importText,
          setActive: true,
        }),
      });
      const data = (await res.json()) as {
        totalProcessed?: number;
        wordbooks?: Wordbook[];
        activeWordbook?: Wordbook | null;
        error?: string;
      };
      if (!res.ok) {
        pushToast(data.error ?? "导入失败", "error");
        return;
      }
      onWordbooksChanged(data.wordbooks ?? [], data.activeWordbook ?? null);
      pushToast(`成功导入 ${data.totalProcessed ?? 0} 个单词并设为当前在背`, "success");
      setImportOpen(false);
      setImportName("");
      setImportText("");
    } finally {
      setImportBusy(false);
    }
  };

  const openAiTest = async () => {
    setTestOpen(true);
    setAnswers({});
    if (questions.length > 0) return;
    setTestLoading(true);
    try {
      const res = await apiFetch("/api/wordbooks/ai-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "get_quiz" }),
      });
      const data = (await res.json()) as { questions?: QuizQuestion[] };
      setQuestions(data.questions ?? []);
    } catch {
      pushToast("加载测试题失败", "error");
    } finally {
      setTestLoading(false);
    }
  };

  const handleGenerateAiBook = async (demoMode = false) => {
    if (generatingBook) return;
    setGeneratingBook(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([qId, idx]) => ({
        questionId: Number(qId),
        selectedIndex: idx,
      }));
      const res = await apiFetch("/api/wordbooks/ai-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_book",
          goalTopic,
          answers: formattedAnswers,
          demoMode,
        }),
      });
      const data = (await res.json()) as {
        estimatedBand?: string;
        targetBand?: string;
        correctCount?: number;
        totalQuestions?: number;
        wordbooks?: Wordbook[];
        activeWordbook?: Wordbook | null;
        error?: string;
        code?: string;
      };
      if (!res.ok) {
        if (data.code === "NO_API_KEY") {
          pushToast("未配置大模型 API Key，可先用演示模式体验 AI 生成词书", "info", {
            label: "演示生成",
            onClick: () => void handleGenerateAiBook(true),
          });
        } else {
          pushToast(data.error ?? "生成专属单词书失败", "error");
        }
        return;
      }
      onWordbooksChanged(data.wordbooks ?? [], data.activeWordbook ?? null);
      pushToast(
        `测试完成（${data.correctCount}/${data.totalQuestions}，预估 ${data.estimatedBand}），已为你生成 ${data.targetBand} 专属单词书，可在词书列表切换。`,
        "success"
      );
      setTestOpen(false);
    } finally {
      setGeneratingBook(false);
    }
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div>
      {/* Top Action Bar */}
      <div
        className="surface-card"
        style={{
          padding: "16px 20px",
          marginBottom: 18,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div style={{ fontSize: 15, fontWeight: 700 }}>
            我的单词书列表 ({wordbooks.length})
          </div>
          <div style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 2 }}>
            当前在背：<strong>{activeWordbook?.name ?? "未选择"}</strong> — 今日记忆卡片与单词表均自动从当前单词书抽取。
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setCreateOpen(true)}
          >
            <Plus size={15} /> 新建强化单词本
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setImportOpen(true)}
          >
            <Upload size={15} /> 导入外部词表
          </button>
          <button
            type="button"
            className="btn btn-accent"
            onClick={() => void openAiTest()}
          >
            <Sparkles size={15} /> AI 水平测试生成词书
          </button>
        </div>
      </div>

      {/* Wordbook List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {wordbooks.map((book) => {
          const pct =
            book.totalWords > 0
              ? Math.round((book.masteredWords / book.totalWords) * 100)
              : 0;
          const badge = SOURCE_BADGE[book.sourceType] ?? SOURCE_BADGE.custom;

          return (
            <div
              key={book.id}
              className="surface-card"
              style={{
                padding: "18px 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 18,
                flexWrap: "wrap",
                border: book.isActive
                  ? "1.5px solid var(--accent)"
                  : "1px solid var(--border-subtle)",
                boxShadow: book.isActive ? "var(--shadow-sm)" : undefined,
              }}
            >
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <BookOpen
                    size={17}
                    style={{ color: book.isActive ? "var(--accent-text)" : "var(--ink-muted)" }}
                  />
                  <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: "-0.02em" }}>
                    {book.name}
                  </span>
                  <span className={badge.cls}>{badge.label}</span>
                  <span className="tag">{book.level}</span>
                  <span className="tag mono">共 {book.totalWords.toLocaleString()} 词</span>
                  {book.isActive && (
                    <span className="tag tag-accent">
                      <Check size={12} /> 当前在背
                    </span>
                  )}
                </div>

                {book.description && (
                  <p style={{ fontSize: 13.5, color: "var(--ink-secondary)", marginTop: 6 }}>
                    {book.description}
                  </p>
                )}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginTop: 12,
                    maxWidth: 420,
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      height: 6,
                      borderRadius: 999,
                      background: "var(--bg-muted)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: "var(--accent)",
                        borderRadius: 999,
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>
                  <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                    已掌握 {book.masteredWords} / {book.totalWords} ({pct}%)
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {book.isActive ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-dark btn-sm"
                      onClick={onJumpToStudy}
                    >
                      去背单词
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={onJumpToList}
                    >
                      查看词表
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn btn-soft-accent btn-sm"
                    disabled={switchingId === book.id}
                    onClick={() => void handleActivate(book)}
                  >
                    {switchingId === book.id ? (
                      <Loader2 size={14} className="spin" />
                    ) : (
                      <CheckCircle2 size={14} />
                    )}
                    切换为在背
                  </button>
                )}

                {wordbooks.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    aria-label="删除单词书"
                    onClick={() => void handleDelete(book)}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Built-in Exam Wordbook Catalog (Scalable List) */}
      <div style={{ marginTop: 28 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800 }}>官方考纲词书目录</h3>
            <p style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 2 }}>
              基于本地 40 万词离线词典即时提取（0 Token），导入后即可在上方「我的单词书」中自由切换。
            </p>
          </div>
        </div>

        <div className="vocab-list-rows">
          {EXAM_CATALOG.map((item) => {
            const alreadyImported = wordbooks.some((b) => b.name === item.name);
            const isBusy = importingTag === item.tag;
            return (
              <div
                key={item.tag}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                  padding: "13px 18px",
                  borderBottom: "1px solid var(--border-subtle)",
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 14.5, fontWeight: 750 }}>{item.name}</span>
                    <span className="tag">{item.level}</span>
                    {catalogCounts[item.tag] ? (
                      <span className="tag mono">
                        {catalogCounts[item.tag].toLocaleString()} 词
                      </span>
                    ) : null}
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-secondary)", marginTop: 3 }}>
                    {item.desc}
                  </div>
                </div>
                {alreadyImported ? (
                  <span className="tag tag-accent">
                    <Check size={12} /> 已导入
                  </span>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={importingTag !== null}
                    onClick={() => void handleImportCatalogBook(item)}
                  >
                    {isBusy ? <Loader2 size={13} className="spin" /> : <Upload size={13} />}
                    {isBusy ? "导入中..." : "导入"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Create Custom Reinforcement Wordbook Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCreateOpen(false)}
          >
            <motion.div
              className="modal-card"
              style={{ maxWidth: 460 }}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h3 style={{ fontSize: 18, fontWeight: 800 }}>新建自定义强化单词本</h3>
                <button type="button" className="btn btn-ghost btn-icon" onClick={() => setCreateOpen(false)}>
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleCreateCustomBook} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <input
                  className="input"
                  placeholder="单词本名称，如：考前高频错词本"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  required
                />
                <input
                  className="input"
                  placeholder="简介（可选），如：专门收集阅读和听写里反复忘的词"
                  value={createDesc}
                  onChange={(e) => setCreateDesc(e.target.value)}
                />
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setCreateOpen(false)}>
                    取消
                  </button>
                  <button type="submit" className="btn btn-accent" disabled={createBusy}>
                    {createBusy ? <Loader2 size={14} className="spin" /> : <Plus size={14} />}
                    立即创建
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Import Wordbook Modal */}
      <AnimatePresence>
        {importOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setImportOpen(false)}
          >
            <motion.div
              className="modal-card"
              style={{ maxWidth: 560 }}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h3 style={{ fontSize: 18, fontWeight: 800 }}>导入单词书</h3>
                <button type="button" className="btn btn-ghost btn-icon" onClick={() => setImportOpen(false)}>
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleImportSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: 10 }}>
                  <input
                    className="input"
                    placeholder="单词书名称，如：托福核心 200 词"
                    value={importName}
                    onChange={(e) => setImportName(e.target.value)}
                    required
                  />
                  <VerbaSelect
                    width={140}
                    value={importLevel}
                    onChange={setImportLevel}
                    ariaLabel="选择词书难度"
                    options={[
                      { value: "考研", label: "考研" },
                      { value: "Band 6.5", label: "Band 6.5" },
                      { value: "Band 7.0", label: "Band 7.0" },
                      { value: "Band 7.5", label: "Band 7.5" },
                      { value: "Band 8.0", label: "Band 8.0" },
                      { value: "Custom", label: "自定义" },
                    ]}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--accent-text)",
                      cursor: "pointer",
                      marginBottom: 8,
                    }}
                  >
                    <Upload size={14} /> 选择本地 .txt / .csv / .json 文件
                    <input
                      type="file"
                      accept=".txt,.csv,.json"
                      style={{ display: "none" }}
                      onChange={handleFileUpload}
                    />
                  </label>
                  <textarea
                    className="textarea"
                    rows={7}
                    placeholder={"支持直接粘贴单词列表，每行一个，例如：\nresilient, 有韧性的\nmitigate, 缓解；减轻\npragmatic"}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setImportOpen(false)}>
                    取消
                  </button>
                  <button type="submit" className="btn btn-dark" disabled={importBusy}>
                    {importBusy ? <Loader2 size={15} className="spin" /> : <Upload size={15} />}
                    导入并设为在背
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Diagnostic Test -> Generate Wordbook Modal */}
      <AnimatePresence>
        {testOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTestOpen(false)}
          >
            <motion.div
              className="modal-card"
              style={{ maxWidth: 640, maxHeight: "86vh", display: "flex", flexDirection: "column" }}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 800 }}>AI 词汇水平摸底 · 定制专属单词书</h3>
                  <p style={{ fontSize: 13, color: "var(--ink-secondary)", marginTop: 2 }}>
                    快速完成 8 道语境测验，AI 将根据你的实际水平与薄弱项生成一本专属单词书。
                  </p>
                </div>
                <button type="button" className="btn btn-ghost btn-icon" onClick={() => setTestOpen(false)}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-secondary)" }}>
                  目标场景 / 主题方向
                </label>
                <input
                  className="input"
                  style={{ marginTop: 4 }}
                  value={goalTopic}
                  onChange={(e) => setGoalTopic(e.target.value)}
                  placeholder="例如：IELTS Academic / 职场商务英语 / 科技与社会"
                />
              </div>

              <div style={{ overflowY: "auto", flex: 1, paddingRight: 4, display: "flex", flexDirection: "column", gap: 12 }}>
                {testLoading ? (
                  <div className="shimmer" style={{ height: 220, borderRadius: 14 }} />
                ) : (
                  questions.map((q, idx) => (
                    <div
                      key={q.id}
                      style={{
                        padding: "12px 14px",
                        borderRadius: 12,
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                        <span style={{ fontSize: 14, fontWeight: 700 }}>
                          {idx + 1}. <span style={{ color: "var(--accent-text)" }}>{q.word}</span>
                        </span>
                        <span className="tag">{q.band}</span>
                      </div>
                      <p style={{ fontSize: 13, color: "var(--ink-secondary)", marginBottom: 8, fontStyle: "italic" }}>
                        &ldquo;{q.prompt}&rdquo;
                      </p>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                        {q.options.map((opt, oIdx) => {
                          const selected = answers[q.id] === oIdx;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                              style={{
                                padding: "7px 10px",
                                borderRadius: 8,
                                fontSize: 13,
                                textAlign: "left",
                                border: selected
                                  ? "1.5px solid var(--accent)"
                                  : "1px solid var(--border-default)",
                                background: selected ? "var(--accent-soft)" : "var(--bg-surface)",
                                fontWeight: selected ? 700 : 500,
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: "1px solid var(--border-subtle)",
                }}
              >
                <span className="mono" style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                  已完成 {answeredCount} / {questions.length} 题
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setTestOpen(false)}>
                    取消
                  </button>
                  <button
                    type="button"
                    className="btn btn-accent"
                    disabled={generatingBook || answeredCount < questions.length}
                    onClick={() => void handleGenerateAiBook(false)}
                  >
                    {generatingBook ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
                    {generatingBook ? "AI 正在为你编书..." : "生成我的专属单词书"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
