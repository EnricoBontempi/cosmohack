// What the feed remembers while the app is open: the filters and the last listing opened.
import type { Category } from "../../../shared/market/options";

export type Filters = { categories: Category[]; maxPrice: number | "free" | null };
export const NO_FILTERS: Filters = { categories: [], maxPrice: null };

type Stored = { owner: string; filters: Filters; at: string };

const KEY = "unilife.market";

/** Another person or another city starts over. */
export function readFeed(owner: string): Stored {
  const stored = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Stored | null;
  return stored?.owner === owner ? stored : { owner, filters: NO_FILTERS, at: "" };
}

export const writeFeed = (stored: Stored) => sessionStorage.setItem(KEY, JSON.stringify(stored));

export function matches(listing: { category: Category; price: number | null }, { categories, maxPrice }: Filters) {
  if (categories.length > 0 && !categories.includes(listing.category)) return false;
  if (maxPrice === null) return true;
  // A gift is within any price.
  return listing.price === null || (maxPrice !== "free" && listing.price <= maxPrice);
}
