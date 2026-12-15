"use client";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import type { SpeakingMessage } from "@/lib/types";
import { apiFetch } from "@/lib/api";

export function useSpeakingFeedback(
  visible: boolean,
  sessionId: number | undefined,
  messages: SpeakingMessage[],
  setMessages: Dispatch<SetStateAction<SpeakingMessage[]>>,
) {
  // Only refresh outstanding coaching rows. Never replace a newer draft, recording or reply.
  const pendingIds = messages
    .filter((m) => m.coachState === "pending")
    .map((m) => m.id)
    .slice(0, 32)
    .join(",");

  useEffect(() => {
    if (!visible || !pendingIds || !sessionId) return;
    const controller = new AbortController();
    let timer = 0;
    async function refresh() {
      try {
        const res = await apiFetch("/api/speaking/sessions/" + sessionId + "?coach=" + pendingIds, {
          headers: { "X-Verba-Passive": "1" },
          signal: controller.signal,
        });
        if (!res.ok && res.status < 500) return;
        if (res.ok) {
          const { messages: rows } = (await res.json()) as { messages: SpeakingMessage[] };
          if (controller.signal.aborted) return;
          const done = rows.filter((m) => m.coachState !== "pending");
          if (done.length)
            setMessages((list) =>
              list.map((m) => {
                const result = done.find((r) => r.id === m.id && r.sessionId === m.sessionId);
                return result
                  ? {
                      ...m,
                      feedback: result.feedback,
                      coachState: result.coachState ?? (result.feedback ? undefined : "failed"),
                    }
                  : m;
              }),
            );
          if (rows.length === done.length) return;
        }
      } catch {
        if (controller.signal.aborted) return;
      }
      timer = window.setTimeout(refresh, 1500);
    }
    timer = window.setTimeout(refresh, 850);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [visible, pendingIds, sessionId, setMessages]);
}
