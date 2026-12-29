// What is in the form of a listing, and what of it goes to the server.
import type { CityId } from "../../../shared/catalog";
import { parsePrice } from "../../../shared/market/money";
import type { Category, Condition } from "../../../shared/market/options";
import { checkPickup } from "../../../shared/market/pickup";
import { cleanLine, cleanText, isPrice, validateKit, validateListing } from "../../../shared/validate";

export type Draft = {
  title: string;
  category: Category | "";
  condition: Condition | "";
  kit: boolean;
  items: string[];
  description: string;
  gift: boolean;
  price: string;
  zone: string;
  dated: boolean;
  from: string;
  to: string;
};

export const emptyDraft = (today: string): Draft => ({
  title: "",
  category: "",
  condition: "",
  kit: false,
  items: ["", ""],
  description: "",
  gift: false,
  price: "",
  zone: "",
  dated: false,
  from: today,
  to: "",
});

export type Stored = {
  title: string;
  category: Category;
  condition: Condition;
  items: string[];
  description: string;
  price: number | null;
  zone: string;
  pickupFrom: string;
  pickupTo: string | null;
};

export function draftOf(listing: Stored, today: string): Draft {
  // Days that are over are not kept: renewing starts from "any time".
  const over = listing.pickupTo !== null && listing.pickupTo < today;
  const dated = !over && (listing.pickupTo !== null || listing.pickupFrom > today);
  return {
    title: listing.title,
    category: listing.category,
    condition: listing.condition,
    kit: listing.items.length > 0,
    items: listing.items.length > 0 ? listing.items : ["", ""],
    description: listing.description,
    gift: listing.price === null,
    price: listing.price === null ? "" : String(listing.price),
    zone: listing.zone,
    dated,
    from: dated && listing.pickupFrom > today ? listing.pickupFrom : today,
    to: dated ? (listing.pickupTo ?? "") : "",
  };
}

export type Wrong = "photos" | "title" | "category" | "condition" | "items" | "description" | "price" | "zone" | "dates";

export function toData(draft: Draft, today: string) {
  return {
    title: cleanLine(draft.title),
    category: draft.category as Category,
    condition: draft.condition as Condition,
    items: draft.kit ? draft.items.map(cleanLine).filter(Boolean) : [],
    description: cleanText(draft.description),
    price: draft.gift ? null : (parsePrice(draft.price) ?? Number.NaN),
    zone: draft.zone,
    pickupFrom: draft.dated ? draft.from : today,
    pickupTo: draft.dated && draft.to ? draft.to : undefined,
  };
}

/** The first field that is wrong, in the order of the page. The same rules as the server. */
export function wrongField(draft: Draft, cityId: CityId, today: string, photos: number): Wrong | null {
  if (photos === 0) return "photos";
  const data = toData(draft, today);
  const found = validateListing({ ...data, price: null }, cityId) as Wrong | null;
  if (found && found !== "zone") return found;
  if (draft.kit && validateKit(data.items)) return "items";
  if (data.price !== null && !isPrice(data.price, cityId)) return "price";
  if (found) return found;
  return checkPickup({ from: data.pickupFrom, to: data.pickupTo }, today) ? null : "dates";
}
