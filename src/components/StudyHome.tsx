"use client";
import { motion } from "framer-motion";
import { Play, ArrowUpRight, BookOpen, RotateCcw, Layers, SlidersHorizontal, Check } from "lucide-react";
import type { StudyPlan, Kind } from "@/lib/study";
import { ExtraPractice, type ExtraAction } from "./ExtraPractice";
import { VerbaActionRegion, VerbaAnimatedNumber, VerbaStatusMark } from "./ui/VerbaMotion";

export function StudyHome({
  p,
  book,
  total,
  learned,
  settings,
  books,
  start,
  extra,
  article,
  practice,
  busy,
}: {
  p: StudyPlan;
  book: string;
  total: number;
  learned: number;
  settings: () => void;
  books: () => void;
  start: (k: Kind | "quick") => void;
  extra: ExtraAction;
  article: () => void;
  practice: () => void;
  busy: boolean;
}) {
  const pending = p.queue.review.length || p.retry.length || p.queue.learn.length;
  return (
    <motion.section
      className="study-home"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <header>
        <button className="study-book" onClick={books}>
          <BookOpen size={22} />
          <span>
            {book}
            <small>
              {learned} / {total} 词已学习
            </small>
            <span className="study-cover">
              <motion.i
                initial={{ width: 0 }}
                animate={{ width: (100 * learned) / Math.max(1, total) + "%" }}
                transition={{ duration: 0.22 }}
              />
            </span>
          </span>
          <ArrowUpRight size={15} />
        </button>
        <button className="btn btn-ghost" onClick={settings}>
          <SlidersHorizontal size={15} /> 学习偏好
        </button>
      </header>
      <div className="study-pair">
        {(["review", "learn"] as const).map((k) => {
          const old = k === "review",
            n = p[k],
            goal = old ? p.cap : p.target,
            base = old ? p.limit : p.base,
            free = !old && p.free;
          const ready = !!p.queue[k].length || (old && !!p.retry.length);
          const label = old ? "复习" : "学习",
            needed = goal - n;
          return (
            <VerbaActionRegion key={k} disabled={!ready || busy} onClick={() => start(k)}>
              <strong>
                {old ? <RotateCcw size={18} /> : <Layers size={18} />}
                {old ? "复习旧词" : "学习新词"}
                {base > 0 && n >= base && (!old || !p.retry.length || p.complete) && <Check size={16} />}
              </strong>
              <div className="study-n">
                <VerbaAnimatedNumber value={n} />
                <small> / {free ? "∞" : goal}</small>
              </div>
              <div className="progress-track">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: Math.min(100, (n / Math.max(goal, 1)) * 100) + "%" }}
                  transition={{ duration: 0.24 }}
                />
              </div>
              <footer>
                <span>
                  {old && p.retry.length
                    ? p.retry.length + " 词待强化"
                    : free
                      ? "自由学习"
                      : !goal
                        ? "今日暂无复习"
                        : needed > 0
                          ? (goal > base ? "加练剩余 " : "剩余 ") + needed + " 词"
                          : "已完成"}
                </span>
                {ready && (
                  <b>
                    {n ? "继续" : "开始"}
                    {label} ↗
                  </b>
                )}
              </footer>
            </VerbaActionRegion>
          );
        })}
      </div>
      <ExtraPractice plan={p} busy={busy} pending={!!pending} extra={extra}>
        <div className="study-cta">
          {pending ? (
            <>
              <button className="btn btn-accent" disabled={busy} onClick={() => start("quick")}>
                <Play size={16} fill="currentColor" />
                {p.review || p.learn ? "继续学习" : "快速开始"}
              </button>
              <small>
                {p.queue.review.length || p.retry.length
                  ? p.queue.learn.length
                    ? "先复习，再学习新词"
                    : "继续复习"
                  : "学习新词"}
              </small>
            </>
          ) : (
            <h3>
              {p.complete && <VerbaStatusMark state="success" />}
              {p.complete ? "今日任务已完成" : "当前词书暂无可学新词"}
            </h3>
          )}
          {!p.queue.learn.length && (p.learn < p.target || p.free) && (
            <button className="btn btn-secondary" onClick={books}>
              切换词书继续学习
            </button>
          )}
        </div>
      </ExtraPractice>
      <footer>
        <span>
          {p.checked ? "已打卡 · " : ""}新学 {p.learn}　复习 {p.review}　待巩固 {p.weak.length}
        </span>
        <div>
          {!!p.weak.length && (
            <button className="btn btn-ghost" onClick={practice}>
              继续强化
            </button>
          )}
          <button className="btn btn-ghost" onClick={article}>
            用今日词写短文 ↗
          </button>
        </div>
      </footer>
    </motion.section>
  );
}
