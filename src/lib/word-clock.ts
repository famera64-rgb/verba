// Word progress belongs to the playing text, not the entire conversation.
export function createWordClock() {
  let index = -1;
  const listeners = new Set<() => void>();
  return {
    read: () => index,
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => { listeners.delete(fn); };
    },
    set(next: number) {
      if (index === next) return;
      index = next;
      listeners.forEach(fn => fn());
    },
  };
}
