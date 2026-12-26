import type { Kind } from "./types.ts";

export type Filters = { kind: Kind | "all"; maxRentCents: number | null };

export const NO_FILTERS: Filters = { kind: "all", maxRentCents: null };

/** The rent filter is inclusive and looks at the rent alone. */
export function matches(offer: { kind: Kind; rentCents: number }, { kind, maxRentCents }: Filters): boolean {
  return (kind === "all" || offer.kind === kind) && (maxRentCents === null || offer.rentCents <= maxRentCents);
}

export type Group<T> = { groupKey: string; offers: T[] };

/** Every filter applies to one and the same offer; the first that passes stands for its group. */
export function filterGroups<G extends Group<{ kind: Kind; rentCents: number }>>(groups: G[], filters: Filters) {
  return groups.flatMap((group) => {
    const offer: G["offers"][number] | undefined = group.offers.find((candidate) => matches(candidate, filters));
    return offer ? [{ group, offer }] : [];
  });
}
