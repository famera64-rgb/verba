import { apiFetch } from "./api";
import type { MemoryChange, MemoryTarget, StudyPlan } from "./study";
import type { VocabWord } from "./types";

export function operationId() {
  return crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), n =>
    n.toString(16).padStart(8, "0")).join("");
}

export function memoryTarget(w: VocabWord): MemoryTarget {
  return { id: w.id, word: w.word, createdAt: w.createdAt, revision: w.memoryRevision ?? "" };
}

export async function saveMemory(word: VocabWord, rating: MemoryChange["rating"], plan: StudyPlan) {
  const edit = {
    ...memoryTarget(word), rating, token: operationId(), day: plan.day, generation: plan.generation,
  };
  // A lost response can follow a successful commit. Replay the identical request once.
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await apiFetch("/api/vocab/" + word.id, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(edit), signal: AbortSignal.timeout(8000),
      });
      if (res.status >= 500) throw Error();
      const data = await res.json() as { word?: VocabWord; error?: string };
      return { ...data, ok: res.ok && !!data.word, missing: res.status === 404 };
    } catch (error) {
      if (attempt) throw error;
    }
  }
}

// A note or example may also have been saved while the request was in flight.
export function mergeMemory(current: VocabWord, before: VocabWord, after: VocabWord) {
  if (current.id !== before.id || current.createdAt !== before.createdAt ||
      current.word !== before.word || current.memoryRevision !== before.memoryRevision ||
      after.word !== before.word || after.createdAt !== before.createdAt) return current;
  const { status, memoryRevision, easeFactor, intervalDays, repetitions,
    lastReviewedAt, nextReviewAt, studiedTodayDate } = after;
  return { ...current, status, memoryRevision, easeFactor, intervalDays, repetitions,
    lastReviewedAt, nextReviewAt, studiedTodayDate };
}
