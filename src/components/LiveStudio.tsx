"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  PhoneOff,
  UserRound,
  MessagesSquare,
  X,
  Languages,
  ArrowDown,
  RotateCcw,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";
import { LiveCall, type LiveEvent } from "@/lib/live-call";
import { phrases } from "@/lib/live-policy";
import { apiFetch } from "@/lib/api";
import type { SpeakingMessage, SpeakingSession } from "@/lib/types";
import { getLivePersona } from "@/lib/speaking-presets";
import { VerbaLogo } from "./ui/VerbaLogo";
import { VerbaSegmented } from "./ui/VerbaMotion";
import { SimliAvatarStage, type SimliAvatarHandle } from "./ui/SimliAvatarStage";
import { SpeakingReview } from "./SpeakingReview";
import "../app/live.css";

const modes = [
  { value: "show", label: "显示" },
  { value: "off", label: "隐藏" },
] as const;
const paces = [
  { value: "fast", label: "快速" },
  { value: "natural", label: "自然" },
  { value: "slow", label: "从容" },
] as const;
type Line = SpeakingMessage & { seq?: number };
type ZhState = { status: "waiting" | "slow" | "failed"; error?: string };

const label = {
  idle: "准备就绪",
  connecting: "连接中…",
  ready: "请先开口",
  listening: "正在听你说",
  thinking: "正在思考",
  playing: "外教正在说话",
  quiet: "轮到你了",
};
const time = (s: number) =>
  String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");

function LiveWords({
  text,
  pending,
  highlightTail,
}: {
  text: string;
  pending: number;
  highlightTail: boolean;
}) {
  const segments = phrases(text);
  const last = segments.at(-1) || text;
  const confirmed = Math.max(0, last.length - pending);
  const words = [...last.matchAll(/\S+\s*/gu)];
  const prefix = segments.length > 1 ? segments.slice(0, -1).join("") : "";
  return (
    <>
      {prefix && <span className="lv-word-past">{prefix}</span>}
      {words.map(({ 0: part, index }, i) => {
        const isPending = pending > 0 && index + part.trimEnd().length > confirmed;
        const isNew = highlightTail && !isPending && i >= words.length - 3;
        return (
          <span
            key={i + ":" + part.trim()}
            className={isPending ? "lv-pending" : isNew ? "lv-new" : ""}
          >
            {part}
          </span>
        );
      })}
    </>
  );
}

export function LiveStudio({
  session,
  messages,
  exit,
  visible,
}: {
  session: SpeakingSession;
  messages: SpeakingMessage[];
  exit: () => void;
  visible: boolean;
}) {
  const persona = getLivePersona(session.personaId);
  const [state, setState] = useState<keyof typeof label>("idle");
  const [lines, setLines] = useState<Line[]>(messages);
  const [liveRole, setLiveRole] = useState<"user" | "assistant" | "">("");
  const [liveText, setLiveText] = useState("");
  const [provisional, setProvisional] = useState(0);
  const [token, setToken] = useState("");
  const [caption, mode] = useState<(typeof modes)[number]["value"]>("show");
  const [pace, setPace] = useState<(typeof paces)[number]["value"]>("natural");
  const [translations, setTranslations] = useState<Record<number, ZhState>>({});
  const [openZh, setOpenZh] = useState<Record<number, boolean>>({});
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [pinned, setPinned] = useState(true);
  const [timing, setTiming] = useState("");
  const [notice, note] = useState("");
  const [warn, warning] = useState("");
  const [seconds, tick] = useState(0);
  const [limit, setLimit] = useState(0);
  const [muted, mute] = useState(false);
  const [camera, cam] = useState(false);
  const [avatar, face] = useState(false);
  const [drawer, open] = useState(false);
  const [review, report] = useState(false);
  const [paused, pause] = useState(false);
  const [options, configure] = useState<{
    enabled: boolean;
    voices: Record<string, string>;
    avatar: boolean;
  }>();
  const video = useRef<HTMLVideoElement>(null);
  const simli = useRef<SimliAvatarHandle>(null);
  const mark = useRef<HTMLDivElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const logBodyRef = useRef<HTMLDivElement>(null);
  const call = useRef<LiveCall | null>(null);
  const pending = useRef(new Set<number>());
  const active = state !== "idle";
  const connected = active && state !== "connecting";

  const closeCamera = useCallback(() => {
    call.current?.stopCamera();
    cam(false);
  }, []);
  const fallback = useCallback(() => {
    face(false);
    note("数字人暂不可用，已切回语音。");
  }, []);

  useEffect(() => {
    void apiFetch("/api/speaking/live")
      .then((r) => r.json())
      .then(configure)
      .catch(() => note("配置读取失败"));
    const hide = () => {
      if (document.hidden) closeCamera();
    };
    const leave = () => call.current?.end("已离开通话");
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") open(false);
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", leave);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("keydown", key);
      const c = call.current;
      call.current = null;
      c?.end();
    };
  }, [closeCamera]);

  useEffect(() => {
    if (!visible) call.current?.end("已离开口语练习");
  }, [visible]);

  useEffect(() => {
    if (!paused) return;
    const t = setTimeout(() => {
      pause(false);
      note("暂停已满 5 分钟，本次练习已结束。");
    }, 300000);
    return () => clearTimeout(t);
  }, [paused]);

  const scrollToLatest = useCallback((smooth = true) => {
    const el = feedRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    setPinned(true);
  }, []);

  useEffect(() => {
    if (!pinned || caption === "off") return;
    const el = feedRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines.length, liveText, openZh, pinned, caption]);

  useEffect(() => {
    if (!drawer) return;
    const el = logBodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [drawer, lines.length]);

  const copyLine = useCallback((id: number, content: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(content).then(() => {
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1500);
    });
  }, []);

  const translate = useCallback(
    async (id: number) => {
      if (!id || pending.current.has(id)) return;
      pending.current.add(id);
      setOpenZh((old) => ({ ...old, [id]: true }));
      setTranslations((old) => ({ ...old, [id]: { status: "waiting" } }));
      const slowTimer = setTimeout(() => {
        setTranslations((old) =>
          old[id]?.status === "waiting" ? { ...old, [id]: { status: "slow" } } : old,
        );
      }, 200);
      try {
        const r = await apiFetch("/api/speaking/review", {
          method: "POST",
          body: JSON.stringify({ id: session.id, line: id }),
        });
        const d = await r.json();
        if (!r.ok || !d.zh) throw Error(d.error || "翻译暂不可用");
        setLines((old) => old.map((l) => (l.id === id ? { ...l, replyZh: d.zh } : l)));
        setTranslations((old) => {
          const copy = { ...old };
          delete copy[id];
          return copy;
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : "翻译暂不可用";
        setTranslations((old) => ({ ...old, [id]: { status: "failed", error: message } }));
      } finally {
        clearTimeout(slowTimer);
        pending.current.delete(id);
      }
    },
    [session.id],
  );

  const toggleLineTranslation = useCallback(
    (line: Line) => {
      if (line.replyZh) {
        setOpenZh((old) => ({ ...old, [line.id]: !old[line.id] }));
        return;
      }
      if (translations[line.id]?.status === "waiting" || translations[line.id]?.status === "slow") {
        return;
      }
      void translate(line.id);
    },
    [translate, translations],
  );

  function start() {
    if (call.current || !visible) return;
    let turn = "",
      inputTurn = "",
      buffer = "",
      playing = false,
      completed = false;
    const offset = lines.length;
    const debug = new URLSearchParams(location.search).get("speechDebug") === "1";
    let began = 0,
      first = false,
      heardId = "";
    const markTime = (name: string) => {
      if (debug && began) {
        const elapsed = Math.round(performance.now() - began);
        setTiming((old) => old + " · " + name + " " + elapsed + "ms");
      }
    };
    const c = new LiveCall(
      (e: LiveEvent) => {
        if (call.current !== c) return;
        switch (e.type) {
          case "ready":
            setToken(e.token!);
            setLimit(e.limit!);
            setState("ready");
            break;
          case "tick":
            tick(e.seconds!);
            if (e.phase !== "active") closeCamera();
            warning(
              e.phase === "countdown"
                ? e.left + " 秒后自动暂停"
                : e.phase === "warning"
                  ? "还在思考吗？"
                  : "",
            );
            break;
          case "listening":
            began = performance.now();
            first = false;
            heardId = e.id!;
            if (debug) setTiming("开口");
            note("");
            turn = e.id!;
            inputTurn = turn;
            setProvisional(0);
            playing = false;
            completed = false;
            buffer = "";
            setLiveRole("");
            setLiveText("");
            warning("");
            setState("listening");
            break;
          case "partial":
            if (inputTurn && inputTurn === e.id) {
              const combined = (e.text ?? "") + (e.stash ?? "");
              if (!first && combined.trim()) {
                first = true;
                markTime("首字");
              }
              if (combined.trim()) {
                setLiveRole("user");
                setLiveText(combined);
                setProvisional(e.stash?.length ?? 0);
              }
            }
            break;
          case "unclear":
            if (heardId === e.id) {
              if (inputTurn === e.id) {
                inputTurn = "";
                setLiveRole("");
                setLiveText("");
                setProvisional(0);
              }
              note("没有识别到完整的英文，请用英语再说一次");
            }
            break;
          case "thinking":
            markTime("停顿结束");
            setState("thinking");
            break;
          case "reply":
            turn = e.id!;
            buffer = "";
            completed = false;
            playing = false;
            break;
          case "words":
            buffer = e.text!;
            if (playing && buffer.trim()) {
              setLiveRole("assistant");
              setLiveText(buffer);
              setProvisional(0);
            }
            break;
          case "playing":
            if (!playing) {
              markTime("外教起播");
              inputTurn = "";
              setProvisional(0);
              if (buffer.trim()) {
                setLiveRole("assistant");
                setLiveText(buffer);
              }
              setState("playing");
              playing = true;
            }
            break;
          case "quiet":
            playing = false;
            if (completed) {
              setLiveRole("");
              setLiveText("");
              setState("quiet");
            }
            break;
          case "complete":
            completed = true;
            if (!playing) {
              setLiveRole("");
              setLiveText("");
              setState((s) => (s === "listening" ? s : "quiet"));
            }
            break;
          case "line": {
            if (e.role === "user" && e.turn === heardId) markTime("定稿");
            const line: Line = {
              id: Number(e.id),
              sessionId: session.id,
              content: e.text!,
              role: e.role!,
              createdAt: new Date().toISOString(),
              seq: offset + e.seq!,
            };
            setLines((old) =>
              old.some((item) => item.id === line.id)
                ? old
                : [...old, line].sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0)),
            );
            if (e.role === "user" && e.turn === inputTurn) {
              inputTurn = "";
              setProvisional(0);
              setLiveRole("");
              setLiveText("");
            }
            if (e.role === "assistant" && e.turn === turn) {
              inputTurn = "";
              setProvisional(0);
              if (!playing) {
                setLiveRole("");
                setLiveText("");
              }
            }
            break;
          }
          case "end":
            call.current = null;
            setState("idle");
            setLiveRole("");
            setLiveText("");
            setProvisional(0);
            face(false);
            cam(false);
            mute(false);
            setToken("");
            warning("");
            note(e.reason || "");
            pause(!!e.reason?.includes("没有回应"));
            break;
        }
      },
      (pcm) => {
        if (!pcm) {
          simli.current?.stopAudio();
          return false;
        }
        return simli.current?.feed(pcm) ?? false;
      },
      (n) => mark.current?.style.setProperty("--pulse", String(n)),
    );
    call.current = c;
    pause(false);
    setLiveRole("");
    setLiveText("");
    setProvisional(0);
    setPinned(true);
    tick(0);
    note("");
    setState("connecting");
    void c.start(session.id, pace);
  }

  if (review)
    return (
      <SpeakingReview
        session={{ ...session, review: lines.length === messages.length ? session.review : null }}
        messages={lines}
        back={() => report(false)}
        exit={exit}
      />
    );

  const hasLiveDraft = !!liveText.trim() && !!liveRole;
  const visibleLines = lines.slice(-12);

  return (
    <div className="lv" data-state={state}>
      <header>
        <button
          className="btn btn-ghost"
          onClick={() => {
            call.current?.end();
            exit();
          }}
        >
          ← 返回
        </button>
        <strong>{session.title}</strong>
        <button className="btn btn-ghost" onClick={() => open(!drawer)}>
          <MessagesSquare size={16} />
          记录
        </button>
      </header>

      <div className="lv-stage">
        <div className="lv-mark" ref={mark} hidden={avatar}>
          <span className="lv-ring lv-ring-a" aria-hidden="true" />
          <span className="lv-ring lv-ring-b" aria-hidden="true" />
          <VerbaLogo size={112} />
        </div>
        {avatar && (
          <div className="lv-face">
            <SimliAvatarStage
              ref={simli}
              liveToken={token}
              persona={persona}
              cefrLevel={session.cefrLevel || "B2"}
              isSpeaking={state === "playing"}
              onFallback={fallback}
            />
          </div>
        )}
        <video className="lv-self" ref={video} autoPlay playsInline muted hidden={!camera} />
      </div>

      <div className="lv-status">
        <span className="lv-status-state">
          <span className="lv-dot" aria-hidden="true" />
          {label[state]}
        </span>
        <span className="lv-sep" aria-hidden="true" />
        <span className="lv-status-who">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={persona.avatarUrl} alt={persona.name} className="lv-mini-avatar" />
          <strong>{persona.name}</strong>
          <span className="lv-role">
            {persona.role}
            {options?.voices?.[persona.id] && options.voices[persona.id] !== persona.name
              ? ` · ${options.voices[persona.id]}`
              : ""}
          </span>
        </span>
        <span className="lv-sep" aria-hidden="true" />
        <span className="lv-timer">
          {time(seconds)}
          {connected && " / " + time(limit)}
        </span>
      </div>

      <div className="lv-caption" data-hidden={caption === "off"}>
        {visibleLines.length === 0 && !hasLiveDraft ? (
          <div className="lv-intro">
            {active ? "聊聊你选的主题吧" : "准备好和 " + persona.name + " 聊聊了吗？"}
          </div>
        ) : (
          <div
            className="lv-feed"
            ref={feedRef}
            onScroll={() => {
              const el = feedRef.current;
              if (!el) return;
              const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
              setPinned(atBottom);
            }}
          >
            <div className="lv-feed-inner">
              {visibleLines.map((l, idx) => {
                const isLatest = !hasLiveDraft && idx === visibleLines.length - 1;
                const trState = translations[l.id];
                const zhVisible =
                  !!openZh[l.id] &&
                  (!!l.replyZh || trState?.status === "slow" || trState?.status === "failed");
                return (
                  <article
                    key={l.id}
                    className={`lv-turn lv-turn-${l.role}${isLatest ? " is-current" : ""}`}
                  >
                    <div className="lv-turn-row">
                      <span className="lv-turn-who">{l.role === "user" ? "我" : persona.name}</span>
                      <p className="lv-turn-en" lang="en">
                        {l.content}
                      </p>
                      {l.role === "assistant" && (
                        <button
                          type="button"
                          className={`lv-tr-btn${openZh[l.id] && l.replyZh ? " is-open" : ""}`}
                          aria-label={openZh[l.id] && l.replyZh ? "收起中文翻译" : "查看中文翻译"}
                          data-tip={openZh[l.id] && l.replyZh ? "收起翻译" : "查看翻译"}
                          disabled={trState?.status === "waiting" || trState?.status === "slow"}
                          onClick={() => toggleLineTranslation(l)}
                        >
                          {trState?.status === "slow" ? (
                            <span className="lv-tr-spin" aria-hidden="true" />
                          ) : (
                            <Languages size={14} />
                          )}
                        </button>
                      )}
                    </div>
                    <div className="lv-zh-wrap" data-open={zhVisible}>
                      <div className="lv-zh-inner">
                        {l.replyZh ? (
                          <p className="lv-turn-zh">{l.replyZh}</p>
                        ) : trState?.status === "slow" ? (
                          <p className="lv-turn-zh is-muted">正在翻译…</p>
                        ) : trState?.status === "failed" ? (
                          <p className="lv-turn-zh is-error">
                            <span>{trState.error || "翻译暂不可用"}</span>
                            <button
                              type="button"
                              className="lv-retry-inline"
                              onClick={() => void translate(l.id)}
                            >
                              <RotateCcw size={12} />
                              重试
                            </button>
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}

              {hasLiveDraft && (
                <article
                  key={`live-${liveRole}`}
                  className={`lv-turn lv-turn-${liveRole} is-current is-live`}
                >
                  <div className="lv-turn-row">
                    <span className="lv-turn-who">{liveRole === "user" ? "我" : persona.name}</span>
                    <p className="lv-turn-en lv-en" lang="en">
                      <LiveWords
                        text={liveText}
                        pending={liveRole === "user" ? provisional : 0}
                        highlightTail={liveRole === "assistant" && state === "playing"}
                      />
                    </p>
                  </div>
                </article>
              )}
            </div>
          </div>
        )}

        {!pinned && (visibleLines.length > 0 || hasLiveDraft) && (
          <button
            type="button"
            className="lv-jump"
            onClick={() => scrollToLatest(true)}
            aria-label="回到最新对话"
          >
            <ArrowDown size={13} />
            回到最新
          </button>
        )}
      </div>

      <div role="status" className="lv-note">
        {warn ? (
          <>
            {warn}{" "}
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                call.current?.extend();
                warning("");
              }}
            >
              继续练习
            </button>
          </>
        ) : (
          notice ||
          timing ||
          (!active && options && !options.enabled
            ? "请在管理中心配置并启用 Live"
            : camera
              ? "正在向百炼分享画面 · 约每秒一张"
              : active
                ? "可随时开口打断 · 点击句子旁的译字可按需查中文"
                : "语音由百炼处理，仅保存文字和复盘。")
        )}
      </div>

      <div className="lv-dock">
        {connected && (
          <>
            <button
              className="btn btn-secondary"
              aria-label={muted ? "取消静音" : "麦克风静音"}
              data-tip={muted ? "取消静音" : "麦克风静音"}
              aria-pressed={muted}
              onClick={() => mute(call.current?.mute() ?? false)}
            >
              {muted ? <MicOff /> : <Mic />}
            </button>
            <button
              className="btn btn-secondary"
              aria-label={camera ? "关闭摄像头分享" : "向百炼分享摄像头"}
              data-tip={camera ? "关闭摄像头分享" : "分享摄像头画面给百炼"}
              aria-pressed={camera}
              onClick={() => {
                if (camera) return closeCamera();
                note("");
                cam(true);
                void call.current?.video(video.current!).catch(() => {
                  closeCamera();
                  note("摄像头权限或设备不可用");
                });
              }}
            >
              {camera ? <Camera /> : <CameraOff />}
            </button>
          </>
        )}
        {active ? (
          <button
            className="btn lv-end"
            aria-label="挂断通话"
            data-tip="挂断通话"
            onClick={() => call.current?.end()}
          >
            <PhoneOff />
          </button>
        ) : (
          <button className="btn lv-start" disabled={!options?.enabled} onClick={start}>
            {paused ? "恢复通话" : lines.length ? "继续对话" : "接通外教"}
          </button>
        )}
        <span className="lv-dock-sep" aria-hidden="true" />
        {connected && options?.avatar && (
          <button
            className="btn btn-secondary"
            aria-label={avatar ? "切回声波模式" : "开启数字人"}
            data-tip="数字人 · 外教音频由 Simli 处理"
            aria-pressed={avatar}
            onClick={() => {
              note("");
              face(!avatar);
            }}
          >
            <UserRound />
          </button>
        )}
        {!active && <VerbaSegmented label="对话节奏" value={pace} options={paces} onChange={setPace} />}
        <VerbaSegmented label="字幕显示" value={caption} options={modes} onChange={mode} />
        {!active && lines.length > 0 && (
          <button className="btn btn-secondary" onClick={() => report(true)}>
            练习复盘
          </button>
        )}
      </div>

      <div
        className="lv-log-backdrop"
        data-open={drawer}
        aria-hidden="true"
        onClick={() => open(false)}
      />
      <aside className="lv-log" inert={!drawer} aria-hidden={!drawer} aria-label="通话记录">
        <div className="lv-log-head">
          <div className="lv-log-title">
            <div className="lv-log-title-row">
              <strong>通话记录</strong>
              {lines.length > 0 && <span className="lv-log-count">{lines.length} 条</span>}
            </div>
            <span className="lv-log-sub">
              {persona.name} · {session.cefrLevel || "B2"}
            </span>
          </div>
          <button
            type="button"
            className="lv-log-close"
            aria-label="关闭记录"
            data-tip="关闭记录 (Esc)"
            onClick={() => open(false)}
          >
            <X size={16} />
          </button>
        </div>

        <div className="lv-log-body" ref={logBodyRef}>
          {lines.length === 0 ? (
            <div className="lv-log-empty">
              <div className="lv-log-empty-icon" aria-hidden="true">
                <MessagesSquare size={22} />
              </div>
              <p>开始对话后，双方记录会实时保存在这里</p>
              <span>可随时逐句查看中文翻译或复制表达</span>
            </div>
          ) : (
            lines.map((l) => {
              const isUser = l.role === "user";
              const trState = translations[l.id];
              const isZhOpen =
                (l.replyZh ? openZh[l.id] !== false : !!openZh[l.id]) &&
                (!!l.replyZh || trState?.status === "slow" || trState?.status === "failed");
              return (
                <article
                  key={l.id}
                  className={`lv-log-msg ${isUser ? "is-user" : "is-ai"}`}
                >
                  {!isUser && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={persona.avatarUrl} alt={persona.name} className="lv-log-avatar" />
                  )}
                  <div className="lv-log-card">
                    <div className="lv-log-meta">
                      <span>{isUser ? "我" : persona.name}</span>
                      <div className="lv-log-actions">
                        {!isUser && (
                          <button
                            type="button"
                            className={`lv-log-act${isZhOpen && l.replyZh ? " is-active" : ""}`}
                            disabled={trState?.status === "waiting" || trState?.status === "slow"}
                            onClick={() => {
                              if (l.replyZh) {
                                setOpenZh((old) => ({
                                  ...old,
                                  [l.id]: old[l.id] === false ? true : false,
                                }));
                              } else {
                                void translate(l.id);
                              }
                            }}
                          >
                            {trState?.status === "slow" ? (
                              <span className="lv-tr-spin" aria-hidden="true" />
                            ) : (
                              <Languages size={13} />
                            )}
                            <span>
                              {trState?.status === "slow"
                                ? "翻译中"
                                : l.replyZh
                                  ? isZhOpen
                                    ? "收起"
                                    : "译文"
                                  : trState?.status === "failed"
                                    ? "重试"
                                    : "翻译"}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          className={`lv-log-act lv-log-act-icon${copiedId === l.id ? " is-copied" : ""}`}
                          aria-label={copiedId === l.id ? "已复制" : "复制英文"}
                          data-tip={copiedId === l.id ? "已复制" : "复制"}
                          onClick={() => copyLine(l.id, l.content)}
                        >
                          {copiedId === l.id ? <Check size={13} /> : <Copy size={13} />}
                        </button>
                      </div>
                    </div>

                    <p className="lv-log-text" lang="en">
                      {l.content}
                    </p>

                    {!isUser && (
                      <div className="lv-log-zh-wrap" data-open={isZhOpen}>
                        <div className="lv-zh-inner">
                          {l.replyZh ? (
                            <p className="lv-log-zh">{l.replyZh}</p>
                          ) : trState?.status === "slow" ? (
                            <p className="lv-log-zh is-muted">正在翻译…</p>
                          ) : trState?.status === "failed" ? (
                            <p className="lv-log-zh is-error">
                              <span>{trState.error || "翻译暂不可用"}</span>
                              <button
                                type="button"
                                className="lv-retry-inline"
                                onClick={() => void translate(l.id)}
                              >
                                <RotateCcw size={12} />
                                重试
                              </button>
                            </p>
                          ) : null}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {!active && lines.length > 0 && (
          <div className="lv-log-foot">
            <button
              type="button"
              className="btn btn-secondary lv-log-review-btn"
              onClick={() => {
                open(false);
                report(true);
              }}
            >
              <Sparkles size={15} />
              查看本场练习复盘
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
