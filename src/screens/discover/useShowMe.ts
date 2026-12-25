import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { ShowFilter } from "../../../shared/catalog";
import type { Me } from "../../lib/session";

/** The quick way to change filters, without opening the panel. */
export function useShowMe(token: string, me: Me) {
  const setFilters = useMutation(api.profiles.setFilters);
  return {
    showOnly: (showMe: ShowFilter) => setFilters({ token, filters: { ...me.filters, showMe } }),
    // Who can see me is a choice about safety: one tap never undoes it.
    showEveryone: () => setFilters({ token, filters: { showMe: "everyone", showMeTo: me.filters.showMeTo, languages: [], topics: [] } }),
  };
}
