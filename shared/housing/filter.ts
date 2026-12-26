import { hasPrecisePosition, withinRadius, type Radius } from "./distance.ts";
import type { Kind, Position } from "./types.ts";

export type Filters = { kind: Kind | "all"; maxRentCents: number | null; zone?: string | null; radius?: Radius | null };

export const NO_FILTERS: Filters = { kind: "all", maxRentCents: null };

type Filterable = { kind: Kind; rentCents: number; zone?: string | null; position?: Position | null };

/** The rent filter is inclusive and looks at the rent alone. */
export function matches(offer: Filterable, { kind, maxRentCents, zone, radius }: Filters): boolean {
  return (
    (kind === "all" || offer.kind === kind) &&
    (maxRentCents === null || offer.rentCents <= maxRentCents) &&
    (!zone || offer.zone === zone) &&
    (!radius || withinRadius(offer.position, radius))
  );
}

export type Group<T> = { groupKey: string; offers: T[] };

/** Every filter applies to one and the same offer; the first that passes stands for its group. */
export function filterGroups<G extends Group<Filterable>>(groups: G[], filters: Filters) {
  return groups.flatMap((group) => {
    const offer: G["offers"][number] | undefined = group.offers.find((candidate) => matches(candidate, filters));
    return offer ? [{ group, offer }] : [];
  });
}

/** Homes the radius leaves out only because we don't know exactly where they are. */
export function leftOutByRadius(groups: Group<Filterable>[], filters: Filters): number {
  if (!filters.radius) return 0;
  return filterGroups(groups, { ...filters, radius: null }).filter(({ group }) => !group.offers.some((offer) => hasPrecisePosition(offer.position))).length;
}
