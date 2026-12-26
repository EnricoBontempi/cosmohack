import { useState } from "react";
import type { Choice } from "../../../shared/housing/compare";
import type { Filters } from "../../../shared/housing/filter";
import type { Destination } from "../../../shared/housing/points";
import { HOUSING_PAGE } from "../../../shared/housing/limits";

export type HousingState = {
  kind: Filters["kind"];
  /** What is written in the field, and the last value of it that made sense. */
  maxRentText: string;
  maxRentCents: number | null;
  zone: string | null;
  /** The chosen places, never stored or sent anywhere. */
  destinations: Destination[];
  /** The one the radius is measured from. */
  activeId: string | null;
  radiusText: string;
  radiusMetres: number | null;
  /** Saved homes picked to compare, in the order they were picked. */
  choices: Choice[];
  shown: number;
  /** The card at the top of the feed, to come back to it. */
  anchor: string | null;
};

const EMPTY: HousingState = { kind: "all", maxRentText: "", maxRentCents: null, zone: null, destinations: [], activeId: null, radiusText: "", radiusMetres: null, choices: [], shown: HOUSING_PAGE, anchor: null };

// In memory only, so it lasts across sections and is gone with the page. One person in one city at a time.
let kept: { key: string; state: HousingState } = { key: "", state: EMPTY };

export function useHousingState(key: string) {
  const [state, setState] = useState(() => (kept.key === key ? kept.state : EMPTY));
  function update(change: Partial<HousingState>) {
    setState((old) => {
      const next = { ...old, ...change };
      kept = { key, state: next };
      return next;
    });
  }
  return [state, update] as const;
}

export type HousingStore = ReturnType<typeof useHousingState>;

export function filtersOf({ kind, maxRentCents, zone, destinations, activeId, radiusMetres }: HousingState): Filters {
  const from = destinations.find(({ id }) => id === activeId);
  return { kind, maxRentCents, zone, radius: from && radiusMetres !== null ? { from, metres: radiusMetres } : null };
}
