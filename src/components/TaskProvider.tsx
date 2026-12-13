"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { apiFetch } from "@/lib/api";
import { taskKinds, type Task, type TaskTab } from "@/lib/tasks";
import { useToast } from "./ToastProvider";

const Tasks = createContext<{
  active: string;
  tasks: Task[];
  destination: Task | null;
}>({
  active: "",
  tasks: [],
  destination: null,
});

export function TaskProvider({
  active,
  navigate,
  children,
  enabled,
}: {
  active: string;
  navigate: (tab: TaskTab) => void;
  children: React.ReactNode;
  enabled: boolean;
}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [destination, open] = useState<Task | null>(null);
  const notified = useRef(new Set<string>());
  const owned = useRef(new Set<string>());
  const { pushToast } = useToast();

  const publish = useEffectEvent((rows: Task[]) => {
    setTasks(rows);
    const read: string[] = [];
    const ids = new Set(rows.map((t) => t.id));
    for (const id of notified.current) if (!ids.has(id)) notified.current.delete(id);
    for (const task of rows) {
      const [tab, title, label] = taskKinds[task.kind];
      if (task.state === "running") continue;
      const current = active === tab && !document.hidden;
      const local = owned.current.delete(task.id);
      if (current) read.push(task.id);
      if (notified.current.has(task.id)) continue;
      notified.current.add(task.id);
      if (local && current && task.state !== "unknown") continue;
      if (task.state === "done") {
        pushToast(title + "已完成", "success", {
          taskId: task.id,
          label,
          onClick: () => {
            open(task);
            navigate(tab);
          },
        });
      } else {
        pushToast(
          title + (task.state === "unknown" ? "结果未确认，请先核对历史记录" : "未完成，请返回检查"),
          "error",
        );
      }
    }
    if (read.length)
      void apiFetch("/api/tasks", {
        method: "PATCH",
        body: JSON.stringify({ ids: read }),
      })
        .then((r) => {
          if (r.ok) setTasks((prev) => prev.filter((t) => !read.includes(t.id)));
        })
        .catch(() => {
          /* Unseen tasks are reconciled on return. */
        });
  });

  useEffect(() => {
    if (!enabled) return;
    let alive = true,
      timer: number | undefined,
      generation = 0;
    const waiting = new Map<string, Task>();
    async function checkTasks() {
      const seq = ++generation;
      window.clearTimeout(timer);
      if (document.hidden) return;
      try {
        const res = await apiFetch("/api/tasks", { cache: "no-store" });
        if (!res.ok) return;
        const { tasks: rows } = (await res.json()) as { tasks: Task[] };
        if (!alive || seq !== generation) return;
        for (const t of rows) waiting.delete(t.id);
        const next = [...rows, ...waiting.values()];
        publish(next);
        if (next.some((t) => t.state === "running")) timer = window.setTimeout(checkTasks, 2500);
      } catch {
        if (alive && seq === generation) timer = window.setTimeout(checkTasks, 8000);
      }
    }
    function update(event: Event) {
      const { id, kind, phase } = (event as CustomEvent).detail;
      if (phase === "start") {
        owned.current.add(id);
        const task: Task = { id, kind, state: "running", target: null };
        waiting.set(id, task);
        setTasks((prev) => [task, ...prev]);
      } else {
        waiting.delete(id);
        void checkTasks().finally(() => {
          if (id) owned.current.delete(id);
        });
      }
    }
    window.addEventListener("verba:task", update);
    window.addEventListener("online", checkTasks);
    document.addEventListener("visibilitychange", checkTasks);
    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.removeEventListener("verba:task", update);
      window.removeEventListener("online", checkTasks);
      document.removeEventListener("visibilitychange", checkTasks);
    };
  }, [enabled]);

  useEffect(() => {
    if (enabled) window.dispatchEvent(new CustomEvent("verba:task", { detail: { phase: "check" } }));
  }, [active, enabled]);

  return <Tasks.Provider value={{ active, tasks, destination }}>{children}</Tasks.Provider>;
}

export function TaskBadge({ tab }: { tab: string }) {
  const { tasks, active } = useContext(Tasks);
  const rows = tasks.filter((t) => taskKinds[t.kind][0] === tab);
  const busy = rows.some((t) => t.state === "running");
  if (!rows.length || (!busy && active === tab)) return null;
  const failed = rows.some((t) => t.state === "failed" || t.state === "unknown");
  const label = busy ? "任务进行中" : failed ? "任务需确认" : "任务已完成";
  return (
    <span
      role="status"
      aria-label={label}
      title={label}
      className={"task-dot " + (busy ? "pending" : failed ? "issue" : "")}
    />
  );
}

export function useModuleActive(tab: TaskTab) {
  return useContext(Tasks).active === tab;
}

export function useTaskTarget(tab: TaskTab, handler: (task: Task) => void) {
  const { destination, active } = useContext(Tasks);
  const handled = useRef<Task | null>(null);
  const show = useEffectEvent(handler);
  useEffect(() => {
    if (
      !destination ||
      active !== tab ||
      taskKinds[destination.kind][0] !== tab ||
      handled.current === destination
    )
      return;
    let alive = true;
    queueMicrotask(() => {
      if (alive) {
        handled.current = destination;
        show(destination);
      }
    });
    return () => {
      alive = false;
    };
  }, [destination, active, tab]);
  return active === tab;
}

// Stop media immediately on module changes, browser tab changes and page exit.
export function useMediaBoundary(active: boolean, stop: () => void) {
  const epoch = useRef(0);
  const release = useEffectEvent(stop);
  const current = useCallback(() => epoch.current, []);
  useEffect(() => {
    const pause = () => {
      epoch.current++;
      release();
    };
    const visibility = () => {
      if (document.hidden) pause();
    };
    if (!active) return;
    window.addEventListener("pagehide", pause);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("pagehide", pause);
      document.removeEventListener("visibilitychange", visibility);
      pause();
    };
  }, [active]);
  return current;
}
