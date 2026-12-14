"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { Camera, CameraOff, Mic, MicOff, PhoneOff, UserRound, MessagesSquare, X } from "lucide-react";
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
  { value: "en", label: "英文" },
  { value: "both", label: "双语" },
  { value: "ask", label: "按需" },
  { value: "off", label: "隐藏" },
] as const;
type Line = SpeakingMessage & { seq?: number };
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

function Caption({ text, who, zh }: { text: string; who: string; zh?: string }) {
  const segments = phrases(text);
  const last = segments.at(-1) || "";
  const group = last.match(/\S+\s*/gu) || [];
  return (
    <div className="lv-copy" key={who + segments.length}>
      <div className="lv-en" lang="en">
        {group.map((part, i) => (
          <span key={i} className={i >= group.length - 3 ? "lv-new" : ""}>
            {part}
          </span>
        ))}
      </div>
      <div className="lv-zh">{zh}</div>
    </div>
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
  const [text, show] = useState("");
  const [who, speaker] = useState("");
  const [token, setToken] = useState("");
  const [caption, mode] = useState<(typeof modes)[number]["value"]>("en");
  const [last, setLast] = useState(0);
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
  const translate = useCallback(
    async (id: number) => {
      if (!id || pending.current.has(id)) return;
      pending.current.add(id);
      try {
        const r = await apiFetch("/api/speaking/review", {
          method: "POST",
          body: JSON.stringify({ id: session.id, line: id }),
        });
        const d = await r.json();
        if (!r.ok) return note(d.error);
        setLines((old) => old.map((l) => (l.id === id ? { ...l, replyZh: d.zh } : l)));
      } catch {
        note("翻译暂不可用");
      } finally {
        pending.current.delete(id);
      }
    },
    [session.id],
  );
  const current = lines.find((l) => l.id === last);
  useEffect(() => {
    if (caption !== "both" || !last || current?.replyZh) return;
    const timer = setTimeout(() => void translate(last), 0);
    return () => clearTimeout(timer);
  }, [caption, last, current?.replyZh, translate]);
  function start() {
    if (call.current || !visible) return;
    let turn = "",
      partial = "",
      buffer = "",
      playing = false,
      completed = false,
      finalText = "";
    const offset = lines.length;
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
            turn = e.id!;
            partial = "";
            playing = false;
            completed = false;
            buffer = "";
            finalText = "";
            speaker(turn);
            show("");
            setLast(0);
            warning("");
            setState("listening");
            break;
          case "partial":
            if (turn === e.id) {
              partial += e.text;
              show(partial);
            }
            break;
          case "thinking":
            setState("thinking");
            break;
          case "reply":
            turn = e.id!;
            buffer = "";
            completed = false;
            playing = false;
            finalText = "";
            break;
          case "words":
            buffer = e.text!;
            if (playing) {
              speaker(turn);
              show(buffer);
            }
            break;
          case "playing":
            if (!playing) {
              speaker(turn);
              show(buffer);
              setState("playing");
              playing = true;
            }
            break;
          case "quiet":
            playing = false;
            if (completed) {
              if (finalText) show(finalText);
              setState("quiet");
            }
            break;
          case "complete":
            completed = true;
            if (!playing) setState((s) => (s === "listening" ? s : "quiet"));
            break;
          case "line": {
            const line: Line = {
              id: Number(e.id),
              sessionId: session.id,
              content: e.text!,
              role: e.role!,
              createdAt: new Date().toISOString(),
              seq: offset + e.seq!,
            };
            setLines((old) => [...old, line].sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0)));
            if (e.turn !== turn) break;
            if (e.role === "assistant") {
              finalText = line.content;
              setLast(line.id);
              if (!playing) {
                speaker(turn);
                show(finalText);
              }
            } else if (!buffer && !playing) show(line.content);
            break;
          }
          case "end":
            call.current = null;
            setState("idle");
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
    show("");
    setLast(0);
    tick(0);
    note("");
    setState("connecting");
    void c.start(session.id);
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
          <VerbaLogo size={116} />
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
        {text ? (
          <Caption
            who={who}
            text={text}
            zh={caption === "both" || caption === "ask" ? current?.replyZh || "" : ""}
          />
        ) : (
          <div className="lv-intro">
            {active ? "聊聊你选的主题吧" : "准备好和 " + persona.name + " 聊聊了吗？"}
          </div>
        )}
        {caption === "ask" && !!last && !current?.replyZh && (
          <button className="btn btn-ghost" onClick={() => translate(last)}>
            查看翻译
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
          (!active && options && !options.enabled
            ? "请在管理中心配置并启用 Live"
            : camera
              ? "正在向百炼分享画面 · 约每秒一张"
              : active
                ? "可随时开口打断"
                : "语音由百炼处理，仅保存文字和复盘。双语翻译会调用文字模型。")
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
        <VerbaSegmented label="字幕显示" value={caption} options={modes} onChange={mode} />
        {!active && lines.length > 0 && (
          <button className="btn btn-secondary" onClick={() => report(true)}>
            练习复盘
          </button>
        )}
      </div>
      <aside className="lv-log" inert={!drawer} aria-hidden={!drawer}>
        <div className="lv-log-head">
          <strong>通话记录{lines.length > 0 ? ` · ${lines.length}` : ""}</strong>
          <button
            className="btn btn-ghost btn-sm"
            aria-label="关闭记录"
            data-tip="关闭记录 (Esc)"
            onClick={() => open(false)}
          >
            <X size={16} />
          </button>
        </div>
        <div className="lv-log-body">
          {lines.length === 0 && <p className="lv-log-empty">对话后会在此显示文字记录。</p>}
          {lines.map((l) => (
            <section
              key={l.id}
              className={l.role === "user" ? "lv-log-item lv-log-user" : "lv-log-item lv-log-ai"}
            >
              <small>{l.role === "user" ? "我" : persona.name}</small>
              <div className="lv-log-text">{l.content}</div>
              {l.replyZh ? (
                <p className="lv-log-zh">{l.replyZh}</p>
              ) : (
                l.role === "assistant" && (
                  <button className="btn btn-ghost btn-sm lv-log-tr" onClick={() => translate(l.id)}>
                    翻译
                  </button>
                )
              )}
            </section>
          ))}
        </div>
      </aside>
    </div>
  );
}
