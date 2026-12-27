import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { HousingStore } from "./store";
import { useSaves } from "./useSaves";

/** Everything the Housing screens share. It is read once above them, so going from one to another never starts over. */
export function useHomes(token: string, store: HousingStore) {
  return { token, store, list: useQuery(api.housing.list, { token }), saves: useSaves(token) };
}

export type Homes = ReturnType<typeof useHomes>;
