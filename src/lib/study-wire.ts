import type { StudyAction, StudyPlan } from "./study";
import type { VocabWord } from "./types";

// Cache hints only. The server still selects and orders every item itself.
export function knownWindow(p: StudyPlan) {
  return [...p.queue.learn,...p.queue.review].map(w=>w.id);
}

export function answerPatch(plan: StudyPlan, a: StudyAction, known: unknown) {
  const { studied, candidates, weak, retry, queue, ...next } = plan;
  const changed = studied.find(w => w.id === a.id);
  if (!changed || plan.head !== a.token || plan.version !== a.version + 1 ||
      plan.generation !== a.generation || !candidates.length) return null;
  const cached = new Set(Array.isArray(known) ? known.slice(0,24) : []);
  const project = (w: VocabWord) => cached.has(w.id) ? w.id : w;
  return {
    next, changed,
    queue: {learn:queue.learn.map(project),review:queue.review.map(project)},
    order: studied.map(w => w.id),
    weak: weak.map(w => w.id),
    retry: retry.map(w => ({id:w.id,method:w.method})),
  };
}

export function applyAnswer(base: StudyPlan, a: StudyAction, patch: NonNullable<ReturnType<typeof answerPatch>>): StudyPlan | null {
  const { next, changed, order, weak, retry, queue } = patch;
  if (base.head !== a.parent || base.version !== a.version || base.day !== a.day ||
      base.generation !== next.generation || next.head !== a.token ||
      next.version !== base.version+1 || changed.id !== a.id) return null;
  const cached = new Map([...base.queue.learn,...base.queue.review].map(w=>[w.id,w]));
  const unpack = (w:number|VocabWord) => typeof w==="number" ? cached.get(w)! : w;
  const learnQueue=queue.learn.map(unpack), reviewQueue=queue.review.map(unpack);
  if (learnQueue.some(w=>!w) || reviewQueue.some(w=>!w)) return null;
  const words = new Map(base.studied.map(w => [w.id,w]));
  words.set(changed.id,changed);
  if (order.some(id => !words.has(id))) return null;
  const studied = order.map(id => words.get(id)!);
  return {
    ...next, queue:{learn:learnQueue,review:reviewQueue}, studied, candidates: studied,
    weak: weak.map(id => words.get(id)!),
    retry: retry.map(({id,method}) => ({...words.get(id)!,method})),
  };
}
