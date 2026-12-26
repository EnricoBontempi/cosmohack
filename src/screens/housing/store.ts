import { useState } from "react";
import type { Filters } from "../../../shared/housing/filter";
import { HOUSING_PAGE } from "../../../shared/housing/limits";

export type HousingState = {
  kind: Filters["kind"];
  /** What is written in the field, and the last value of it that made sense. */
  maxRentText: string;
  maxRentCents: number | null;
  shown: number;
  /** The card at the top of the feed, to come back to it. */
  anchor: string | null;
};

const EMPTY: HousingState = { kind: "all", maxRentText: "", maxRentCents: null, shown: HOUSING_PAGE, anchor: null };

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
