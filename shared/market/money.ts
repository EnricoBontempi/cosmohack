// Prices are whole numbers in the currency of the city, or null for a gift. No cents, no floating point.
import type { CityId } from "../catalog.ts";

export type CurrencyCode = "EUR" | "DKK" | "USD" | "JPY" | "THB" | "INR";

type Currency = { code: CurrencyCode; write: (amount: string) => string; max: number; tiers: [number, number, number] };

const euro: Currency = { code: "EUR", write: (n) => `€${n}`, max: 500, tiers: [10, 25, 50] };

const BY_CITY: Record<CityId, Currency> = {
  milan: euro,
  madrid: euro,
  paris: euro,
  berlin: euro,
  lisbon: euro,
  copenhagen: { code: "DKK", write: (n) => `${n} kr`, max: 4000, tiers: [75, 200, 400] },
  newyork: { code: "USD", write: (n) => `$${n}`, max: 500, tiers: [10, 25, 50] },
  tokyo: { code: "JPY", write: (n) => `¥${n}`, max: 80_000, tiers: [1500, 4000, 8000] },
  bangkok: { code: "THB", write: (n) => `฿${n}`, max: 20_000, tiers: [300, 800, 1500] },
  mumbai: { code: "INR", write: (n) => `₹${n}`, max: 50_000, tiers: [500, 1000, 2000] },
};

export const currencyOf = (cityId: CityId) => BY_CITY[cityId];

const byCode = (code: CurrencyCode) => Object.values(BY_CITY).find((currency) => currency.code === code)!;

/** "€25", "¥1,500", "Free". */
export const formatPrice = (price: number | null, code: CurrencyCode) =>
  price === null ? "Free" : byCode(code).write(price.toLocaleString("en-US"));

/** "$" and "kr" alone are ambiguous: the page and the form add the code. */
export const formatPriceWithCode = (price: number | null, code: CurrencyCode) =>
  price === null ? "Free" : `${formatPrice(price, code)} · ${code}`;

/** The symbol next to the field of the form. */
export const currencySymbol = (code: CurrencyCode) => byCode(code).write("").trim();

/** What was typed, only if it is digits: "12,50" is wrong, not 12. */
export const parsePrice = (text: string): number | null => (/^\d+$/.test(text) ? Number(text) : null);
