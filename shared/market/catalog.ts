// The 100 invented listings of the demo. Only the server and the scripts read them: never the app.
import type { CityId } from "../catalog.ts";
import data from "./catalog.json" with { type: "json" };
import type { CurrencyCode } from "./money.ts";
import type { Category, Condition } from "./options.ts";

export type SampleListing = {
  id: string;
  cityId: CityId;
  title: string;
  description: string;
  category: Category;
  condition: Condition;
  offer: "sale" | "gift";
  price: number | null;
  currency: CurrencyCode;
  kind: "single" | "kit";
  items: string[];
  zone: string;
  /** Days from the day the demo starts, in the city. */
  pickup: { fromDay: number; toDay: number | null };
  seller: string;
  /** What a demo character may say about it. */
  chat: { thing: string; plural: boolean; condition: string; reason: string; question: string; answer: string };
  image: { file: string; target: string; format: string; width: number; height: number; prompt: string };
};

// JSON knows strings only: catalog.test.ts checks that the values are the ones of the types.
export const LISTINGS = data.listings as SampleListing[];
