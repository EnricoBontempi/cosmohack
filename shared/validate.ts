import { CITIES, GENDERS, LANGUAGES, PROMPTS, ROLES, SHOW_OPTIONS, TOPICS, type CityId } from "./catalog";
import { COUNTRIES } from "./countries";
import { currencyOf } from "./market/money";
import { CATEGORIES, CONDITIONS } from "./market/options";
import { isZone } from "./market/zones";
import {
  KIT_ITEM_MAX,
  KIT_ITEM_MIN,
  KIT_ITEMS_MAX,
  KIT_ITEMS_MIN,
  LISTING_TEXT_MAX,
  LISTING_TEXT_MIN,
  LISTING_TITLE_MAX,
  LISTING_TITLE_MIN,
  MESSAGE_MAX,
  NICKNAME_MAX,
  NICKNAME_MIN,
  PLAN_COST_MAX,
  PLAN_LATEST_MS,
  PLAN_MAX_PEOPLE,
  PLAN_MIN_PEOPLE,
  PLAN_SOONEST_MS,
  PLAN_TEXT_MAX,
  PLAN_TEXT_MIN,
  PLAN_TITLE_MAX,
  PLAN_TITLE_MIN,
  PROMPT_MAX,
} from "./limits";
import { isPlaceName } from "./meeting";

const HOME_CITY_MAX = 40;
const HOME_UNIVERSITY_MAX = 80;
const LANGUAGES_MAX = 8;
const TOPICS_MAX = 3;

export type IdentityData = {
  nickname: string;
  adult: boolean;
  gender: string;
  homeCountry: string;
  homeCity: string;
  homeUniversity?: string;
  languages: string[];
};
export type PromptAnswer = { key: string; text: string };
export type ProfileData = IdentityData & { prompts: PromptAnswer[] };
export type StayData = {
  cityId: string;
  role: string;
  university: string;
  arriveMonth?: string;
  leaveMonth?: string;
  topics: string[];
};
export type FilterData = { showMe: string; showMeTo: string; languages: string[]; topics: string[] };

function between(text: string, min: number, max: number): boolean {
  const length = text.trim().length;
  return length >= min && length <= max;
}

/** Every item is allowed and appears once. */
function uniqueFrom(items: string[], allowed: readonly string[]): boolean {
  return new Set(items).size === items.length && items.every((item) => allowed.includes(item));
}

const keys = (list: readonly { key: string }[]) => list.map((item) => item.key);
const isMonth = (text: string | undefined) => text !== undefined && /^\d{4}-(0[1-9]|1[0-2])$/.test(text);

/** Each validator returns the name of the first wrong field, or null. */
export function validateIdentity(data: IdentityData): string | null {
  if (!between(data.nickname, NICKNAME_MIN, NICKNAME_MAX)) return "nickname";
  if (!data.adult) return "adult";
  if (!keys(GENDERS).includes(data.gender)) return "gender";
  if (!COUNTRIES.includes(data.homeCountry)) return "homeCountry";
  if (!between(data.homeCity, 1, HOME_CITY_MAX)) return "homeCity";
  if (!between(data.homeUniversity ?? "", 0, HOME_UNIVERSITY_MAX)) return "homeUniversity";
  const count = data.languages.length;
  if (count < 1 || count > LANGUAGES_MAX || !uniqueFrom(data.languages, LANGUAGES)) return "languages";
  return null;
}

export function validatePrompts(prompts: PromptAnswer[]): string | null {
  if (prompts.length !== 2 || !uniqueFrom(prompts.map((p) => p.key), keys(PROMPTS))) return "prompts";
  return prompts.every((p) => between(p.text, 1, PROMPT_MAX)) ? null : "prompts";
}

export function validateProfile(data: ProfileData): string | null {
  return validateIdentity(data) ?? validatePrompts(data.prompts);
}

export function validateStay(stay: StayData): string | null {
  const city = CITIES.find((c) => c.key === stay.cityId);
  if (!city) return "cityId";
  if (!(ROLES as readonly string[]).includes(stay.role)) return "role";
  if (!(city.universities as readonly string[]).includes(stay.university)) return "university";
  if (stay.role === "new") {
    if (!isMonth(stay.arriveMonth)) return "arriveMonth";
    // Whoever is staying, or does not know yet, has no date.
    if (stay.leaveMonth !== undefined && (!isMonth(stay.leaveMonth) || stay.leaveMonth < stay.arriveMonth!)) return "leaveMonth";
  } else {
    if (stay.arriveMonth !== undefined) return "arriveMonth";
    if (stay.leaveMonth !== undefined) return "leaveMonth";
  }
  const count = stay.topics.length;
  if (count < 1 || count > TOPICS_MAX || !uniqueFrom(stay.topics, keys(TOPICS))) return "topics";
  return null;
}

export function validateFilters(filters: FilterData): string | null {
  if (!keys(SHOW_OPTIONS).includes(filters.showMe)) return "showMe";
  if (!keys(SHOW_OPTIONS).includes(filters.showMeTo)) return "showMeTo";
  if (!uniqueFrom(filters.languages, LANGUAGES)) return "languages";
  return uniqueFrom(filters.topics, keys(TOPICS)) ? null : "topics";
}

export function validateMessage(text: string): string | null {
  return between(text, 1, MESSAGE_MAX) ? null : "text";
}

/** A place is either one of ours, by key, or a typed name. Never both. */
export type PlanData = { title: string; description: string; capacity: number; costNote?: string; placeKey?: string; placeName?: string };

export function validatePlan(plan: PlanData): string | null {
  if (!between(plan.title, PLAN_TITLE_MIN, PLAN_TITLE_MAX)) return "title";
  if (!between(plan.description, PLAN_TEXT_MIN, PLAN_TEXT_MAX)) return "description";
  const typed = plan.placeName !== undefined && isPlaceName(plan.placeName);
  if (plan.placeKey !== undefined ? plan.placeName !== undefined : !typed) return "place";
  if (!Number.isInteger(plan.capacity) || plan.capacity < PLAN_MIN_PEOPLE || plan.capacity > PLAN_MAX_PEOPLE) return "capacity";
  return between(plan.costNote ?? "", 0, PLAN_COST_MAX) ? null : "costNote";
}

export function isPlanTime(startsAt: number, now: number): boolean {
  return Number.isInteger(startsAt) && startsAt >= now + PLAN_SOONEST_MS && startsAt <= now + PLAN_LATEST_MS;
}

/** Trimmed, with runs of empty lines reduced to one. */
export const cleanText = (text: string) =>
  text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** One line: a title or a piece of a kit. */
export const cleanLine = (text: string) => text.replace(/\s+/g, " ").trim();

export const isPrice = (price: number, cityId: CityId) => Number.isSafeInteger(price) && price >= 1 && price <= currencyOf(cityId).max;

export function validateKit(items: string[]): string | null {
  if (items.length < KIT_ITEMS_MIN || items.length > KIT_ITEMS_MAX) return "items";
  return items.every((item) => between(cleanLine(item), KIT_ITEM_MIN, KIT_ITEM_MAX)) ? null : "items";
}

/** The fields of a listing, in the order of the form. No items means a single object. */
export type ListingData = {
  title: string;
  category: string;
  condition: string;
  items: string[];
  description: string;
  price: number | null;
  zone: string;
};

export function validateListing(listing: ListingData, cityId: CityId): string | null {
  if (!between(cleanLine(listing.title), LISTING_TITLE_MIN, LISTING_TITLE_MAX)) return "title";
  if (!keys(CATEGORIES).includes(listing.category)) return "category";
  if (!keys(CONDITIONS).includes(listing.condition)) return "condition";
  if (listing.items.length > 0 && validateKit(listing.items)) return "items";
  if (!between(cleanText(listing.description), LISTING_TEXT_MIN, LISTING_TEXT_MAX)) return "description";
  if (listing.price !== null && !isPrice(listing.price, cityId)) return "price";
  return isZone(cityId, listing.zone) ? null : "zone";
}
