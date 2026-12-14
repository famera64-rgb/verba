"use client";
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowDown } from "lucide-react";
import { VerbaLogo } from "./ui/VerbaLogo";
import { FormattedAIText } from "./ui/FormattedAIText";
import type { ChatTurn } from "@/lib/types";
import type { PendingQuestion } from "./useReadingQuestions";

export function ReadingWait({ label }: { label: string }) {
  return (
    <div className="rd-wait" role="status">
      <VerbaLogo size={18} />
      <span className="ai-shiny-text">{label}</span>
    </div>
  );
}
export function Discussion({
  turns,
  pending,
  retry,
  history,
}: {
  turns: ChatTurn[];
  pending?: PendingQuestion;
  retry: (question: string, demo: boolean) => void;
  history: () => void;
}) {
  // Preserve the same React keys from local echo through the final server receipt.
  const rows: Pick<ChatTurn, "role" | "content">[] = [...turns];
  if (pending) {
    rows.push({ role: "user", content: pending.question });
    if (pending.answer) rows.push({ role: "assistant", content: pending.answer });
  }
  return (
    <div className="rd-discussion">
      {rows.map((turn, index) =>
        turn.role === "user" ? (
          <div key={index} className="rd-question">
            {turn.content}
          </div>
        ) : (
          <div key={index} className="rd-answer">
            <FormattedAIText text={turn.content} />
          </div>
        ),
      )}
      {pending && (
        <>
          {!pending.answer && !pending.error && <ReadingWait label="正在思考…" />}
          {pending.error && (
            <div className="rd-retry" role="status">
              {pending.error}
              <button
                className="btn btn-secondary btn-sm"
                onClick={pending.uncertain ? history : () => retry(pending.question, !!pending.demo)}
              >
                {pending.uncertain ? "查看历史" : pending.demo ? "试用演示" : "重新发送"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

type Place = { top: number; open: string[]; follow: boolean };
export function usePanelMemory() {
  return useRef(new Map<string, Place>());
}
export function ReadingPanel({
  children,
  memory,
  scope,
  pending,
  count,
  ready,
  visible,
}: {
  children: ReactNode;
  memory: RefObject<Map<string, Place>>;
  scope: string;
  pending?: PendingQuestion;
  count: number;
  ready: boolean;
  visible: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const follow = useRef(!!pending);
  const [jump, setJump] = useState(false);
  const last = useRef(pending);
  const size = useRef(count);
  const bottom = () => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  };
  useLayoutEffect(() => {
    const el = ref.current!;
    if (!visible || !ready) return;
    const places = memory.current;
    const place = places.get(scope);
    if (place) {
      el.querySelectorAll("details").forEach(
        (d) => (d.open = place.open.includes(d.querySelector("summary")?.textContent ?? "")),
      );
      follow.current = place.follow;
      el.scrollTop = place.top;
      if (place.follow) bottom();
    }
    return () => {
      if (!el.clientHeight) return;
      places.set(scope, {
        top: el.scrollTop,
        follow: follow.current,
        open: Array.from(el.querySelectorAll("details[open] summary"), (s) => s.textContent ?? ""),
      });
    };
  }, [scope, memory, ready, visible]);
  useLayoutEffect(() => {
    if (!visible) return;
    if (pending && (!last.current || last.current.error)) follow.current = true;
    if ((pending || count > size.current || last.current) && follow.current) bottom();
    last.current = pending;
    size.current = count;
  }, [pending, count, visible, ready]);
  return (
    <div className="rd-panel-body">
      <div
        className="grammar-panel-scroll"
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          follow.current = el.scrollHeight - el.clientHeight - el.scrollTop < 42;
          setJump(!follow.current);
        }}
      >
        {children}
      </div>
      {jump && (pending || count > 0) && (
        <button
          className="rd-jump"
          onClick={() => {
            follow.current = true;
            bottom();
            setJump(false);
          }}
        >
          <ArrowDown size={14} />
          回到最新
        </button>
      )}
    </div>
  );
}

export function useSentenceLink(body: RefObject<HTMLDivElement | null>, sentence: string | null) {
  function clear() {
    if (typeof CSS !== "undefined" && CSS.highlights) CSS.highlights.delete("verba-grammar");
  }
  useLayoutEffect(() => clear, [sentence]);
  return (part: string) => {
    function highlight() {
      clear();
      if (!sentence || !part || !body.current || !CSS.highlights || typeof Highlight === "undefined")
        return;
      const el = Array.from(body.current.querySelectorAll<HTMLElement>("[data-sentence]")).find((s) =>
        s.textContent?.includes(sentence),
      );
      if (!el) return;
      const source = el.textContent ?? "";
      const phrase = part.trim();
      const start = source.toLowerCase().indexOf(phrase.toLowerCase(), source.indexOf(sentence));
      if (!phrase || start < 0 || start + phrase.length > source.indexOf(sentence) + sentence.length)
        return;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = new Range();
      let pos = 0,
        node,
        started = false;
      while ((node = walker.nextNode())) {
        const end = pos + (node.textContent?.length ?? 0);
        if (!started && start < end) {
          range.setStart(node, start - pos);
          started = true;
        }
        if (started && start + phrase.length <= end) {
          range.setEnd(node, start + phrase.length - pos);
          CSS.highlights.set("verba-grammar", new Highlight(range));
          break;
        }
        pos = end;
      }
    }
    return {
      tabIndex: 0,
      onMouseEnter: highlight,
      onMouseLeave: clear,
      onFocus: highlight,
      onBlur: clear,
    };
  };
}
