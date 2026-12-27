import { useState } from "react";
import type { Choice } from "../../../shared/housing/compare";
import type { Filters } from "../../../shared/housing/filter";
import type { Destination } from "../../../shared/housing/points";

export type HousingState = {
  kind: Filters["kind"];
  /** What is written in the field, and the last value of it that made sense. */
  maxRentText: string;
  maxRentCents: number | null;
  zone: string | null;
  sort: "newest" | "rent";
  destinations: Destination[];
  /** The one the radius is measured from. */
  activeId: string | null;
  radiusText: string;
  radiusMetres: number | null;
  /** Saved homes picked to compare, in the order they were picked. */
  choices: Choice[];
};

/** The card at the top of the feed and how far it was from the edge, to come back to it. */
type Place = { groupKey: string; offset: number };

export const NO_FILTERS = { kind: "all", maxRentText: "", maxRentCents: null, zone: null, radiusText: "", radiusMetres: null } as const;

const KEY = "unilife.housing";

type Kept = { key: string; state: HousingState; place: Place | null };
let kept: Kept | null = null;

/** A point typed by hand stays in memory: it may be somebody's front door. */
const isOwn = ({ id }: Destination) => id.startsWith("own-");

function store() {
  if (!kept) return;
  const { state } = kept;
  const destinations = state.destinations.filter((destination) => !isOwn(destination));
  const lost = destinations.length < state.destinations.length;
  // Without its point a radius means nothing.
  const radius = lost ? { activeId: destinations[0]?.id ?? null, radiusText: "", radiusMetres: null } : {};
  sessionStorage.setItem(KEY, JSON.stringify({ ...kept, state: { ...state, destinations, ...radius } }));
}

function recall(key: string): Kept | null {
  if (kept?.key === key) return kept;
  const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Kept | null;
  return saved?.key === key ? saved : null;
}

/** Filters, choices and place last as long as the tab. One person at a time: another key starts over. */
export function useHousingState(key: string, first?: Destination) {
  const [state, setState] = useState<HousingState>(() => {
    kept = recall(key) ?? {
      key,
      place: null,
      state: { ...NO_FILTERS, sort: "newest", destinations: first ? [first] : [], activeId: first?.id ?? null, choices: [] },
    };
    return kept.state;
  });
  function update(change: Partial<HousingState>) {
    kept = { ...kept!, state: { ...kept!.state, ...change } };
    store();
    setState(kept.state);
  }
  return [state, update] as const;
}

export type HousingStore = ReturnType<typeof useHousingState>;

export const keptPlace = () => kept?.place ?? null;

/** Does not draw anything again: it is called while the finger scrolls. */
export function keepPlace(place: Place | null) {
  if (!kept) return;
  kept.place = place;
  store();
}

export function filtersOf({ kind, maxRentCents, zone, destinations, activeId, radiusMetres }: HousingState): Filters {
  const from = destinations.find(({ id }) => id === activeId);
  return { kind, maxRentCents, zone, radius: from && radiusMetres !== null ? { from, metres: radiusMetres } : null };
}

/** How many filters are set inside the panel. The type has its own buttons in sight. */
export const panelFilters = ({ maxRentCents, zone, radiusMetres }: HousingState) => [maxRentCents, zone, radiusMetres].filter((value) => value !== null).length;
