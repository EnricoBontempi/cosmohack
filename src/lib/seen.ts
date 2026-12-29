// What this phone has already shown once.
export type SeenList = "mylocal.seenMatches" | "mylocal.seenStamps" | "mylocal.safety" | "mylocal.planSafety" | "mylocal.marketSafety";

type Stored = { token: string; ids: string[] };

/** A different key means a different person, so the list starts empty. */
export function readSeen(list: SeenList, token: string): Set<string> {
  const stored = JSON.parse(localStorage.getItem(list) ?? "null") as Stored | null;
  return new Set(stored?.token === token ? stored.ids : []);
}

export function markSeen(list: SeenList, token: string, id: string) {
  const ids = [...readSeen(list, token).add(id)];
  localStorage.setItem(list, JSON.stringify({ token, ids } satisfies Stored));
}
