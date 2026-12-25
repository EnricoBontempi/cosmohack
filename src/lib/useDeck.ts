import { useRef, useState } from "react";

/**
 * Keeps the local order of a stack of cards. New server data never reorders what is
 * already there, and a card that was decided stays away while the server answers.
 */
export function useDeck<T>(items: T[], idOf: (item: T) => string, resetKey = "") {
  const [decided, setDecided] = useState<ReadonlySet<string>>(new Set());
  const [frozen, setFrozen] = useState(false);
  const memory = useRef({ resetKey, order: [] as string[], items: [] as T[] });

  if (memory.current.resetKey !== resetKey) {
    memory.current = { resetKey, order: [], items: [] };
    if (decided.size > 0) setDecided(new Set());
  }
  // While a finger is on a card, nothing underneath it may change.
  if (!frozen) memory.current.items = items;

  const byId = new Map(memory.current.items.map((item) => [idOf(item), item]));
  const kept = memory.current.order.filter((id) => byId.has(id));
  const added = [...byId.keys()].filter((id) => !kept.includes(id));
  memory.current.order = [...kept, ...added];

  const [top, next] = memory.current.order.filter((id) => !decided.has(id)).map((id) => byId.get(id)!);

  return {
    top: top as T | undefined,
    next: next as T | undefined,
    upcoming: memory.current.order.filter((id) => !decided.has(id)).slice(1, 3).map((id) => byId.get(id)!),
    setFrozen,
    decide: (id: string) => setDecided((old) => new Set(old).add(id)),
    putBack: (id: string) => {
      memory.current.order = [id, ...memory.current.order.filter((other) => other !== id)];
      setDecided((old) => new Set([...old].filter((other) => other !== id)));
    },
  };
}
