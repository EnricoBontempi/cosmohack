import { HOUSING_AHEAD_MS } from "../../../../shared/housing/limits";
import { publish } from "../../../../shared/housing/normalize";
import type { Charge, Kind, Offer } from "../../../../shared/housing/types";
import { areaAt } from "../areas";
import { SourceError, type Provider } from "./reader";

// A student housing service that manages its rooms. One page lists them all, and each has a page of its own.

const LIST = "https://milanhousing.it/en/milan/apartmentsrooms/1-p2";
// Beds in shared rooms are not in here, so they are left out.
const KINDS: Record<string, Kind> = { "single room": "room", "special single room": "room", "studio apartment": "apartment", "entire apartment": "apartment" };
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const NOT_FOR_ALL: Record<string, string> = { female: "For women only", male: "For men only" };

const ENTITIES: Record<string, string> = { euro: "€", nbsp: " ", amp: "&" };
const flat = (html: string) => html.replace(/\s+/g, " ");
const text = (html: string) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&(\w+);/g, (whole, name: string) => ENTITIES[name] ?? whole)
    .trim();

/** "€ 1300" is 130000 cents. Anything with separators or more than one number is not an amount. */
export function amount(line: string): number | undefined {
  const match = /^(?:€\s?(\d{1,6})|(\d{1,6})\s?€)$/.exec(line.trim());
  return match ? Number(match[1] ?? match[2]) * 100 : undefined;
}

export type Listed = { id: string; kind: Kind | undefined; free: boolean };

/** Green dot: free. The other colours are already taken or optioned by somebody. */
export function parseList(html: string): Listed[] {
  const page = flat(html);
  const items = [...page.matchAll(/<li><a href="[^"]*\/1-p2-(\d+)">(.*?)<\/a><\/li>/g)];
  return items.map(([, id, card]) => {
    const dot = /<ul class="booked">.*?<li class="b(\d)">/.exec(card)?.[1];
    if (dot === undefined) throw new SourceError("changed");
    const kind = [...card.matchAll(/<span>([^<]*)<\/span>/g)].map(([, label]) => KINDS[text(label)]).find(Boolean);
    return { id, kind, free: dot === "0" };
  });
}

function section(page: string, title: string): string[] {
  const list = new RegExp(`<h2>${title}</h2><ul>(.*?)</ul></div>`).exec(page)?.[1] ?? "";
  // Each line may carry a hidden explanation: not ours to read.
  return list
    .split("<li")
    .slice(1)
    .map((line) => text(line.replace(/^[^>]*>/, "").replace(/<div class="hidden".*$/, "")));
}

const field = (page: string, name: string) => text(new RegExp(`<div>${name}</div>(.*?)</span>`).exec(page)?.[1] ?? "");
const after = (lines: string[], name: string) => lines.find((line) => line.startsWith(`${name}:`))?.slice(name.length + 1).trim() ?? "";

/** "from 1 March 2027" */
export function parseDay(words: string): string | undefined {
  const match = /^from (\d{1,2}) ([a-z]+) (\d{4})$/i.exec(words);
  const month = match ? MONTHS.indexOf(match[2].toLowerCase()) + 1 : 0;
  return match && month > 0 ? `${match[3]}-${String(month).padStart(2, "0")}-${match[1].padStart(2, "0")}` : undefined;
}

const BILLS = ["electricity", "gas", "heating", "water", "internet"];
const billsIn = (line: string) => BILLS.filter((bill) => line.toLowerCase().includes(bill));

/** A lump sum is an estimate, because it is settled later, and only if it covers every bill still to pay. */
export function utilities(included: string[], extra: string[]): Charge {
  const lumps = extra.filter((line) => line.startsWith("lump-sum"));
  const covered = lumps.flatMap(billsIn);
  const open = extra.filter((line) => !lumps.includes(line)).flatMap(billsIn);
  if (lumps.length === 0 && open.length === 0) return included.flatMap(billsIn).includes("electricity") ? { type: "included" } : { type: "unknown" };
  const perMonth = /^lump-sum \(subject to balance\): €\s?(\d+)\s?\/\s?month/.exec(lumps[0] ?? "");
  if (lumps.length === 1 && perMonth && open.every((bill) => covered.includes(bill))) return { type: "estimate", cents: Number(perMonth[1]) * 100 };
  return { type: "excluded" };
}

function notesOf(page: string, conditions: string[], extra: string[]): string[] {
  const stay = after(conditions, "minimum stay");
  const repainting = amount(after(extra, "final repainting"));
  return [
    "For students",
    NOT_FOR_ALL[field(page, "Gender")],
    /^[\d.]+ months?$/.test(stay) ? `Minimum stay: ${stay}` : undefined,
    repainting ? `Repainting at the end: €${repainting / 100}` : undefined,
  ].filter((note) => note !== undefined);
}

/** Null when the page is not that listing any more, or no longer says what it costs. */
export function parseHome(html: string, id: string, kind: Kind): Offer | null {
  const page = flat(html);
  if (new RegExp(`<h1>ID</h1><h1[^>]*>${id}</h1>`).exec(page) === null) return null;
  const conditions = section(page, "Conditions");
  const [included, extra] = [section(page, "Included"), section(page, "To be paid extra")];
  const pin = /setView\(\[(-?[\d.]+), ?(-?[\d.]+)\]/.exec(page);
  const point = pin && { lat: Number(pin[1]), lng: Number(pin[2]) };
  const pictures = [...page.matchAll(/<li data-thumb="([^"]*)" data-src="([^"]+)"/g)].filter(([, , src]) => URL.canParse(src));
  const [depositCents, feeCents] = [amount(after(conditions, "safe deposit")), amount(after(conditions, "administration fee"))];
  return publish({
    source: "milanhousing",
    externalId: id,
    kind,
    zone: point ? areaAt(point) : undefined,
    rentCents: amount(field(page, "Price")) ?? 0,
    costs: {
      condo: included.some((line) => line.startsWith("condominium expenses")) ? { type: "included" } : { type: "unknown" },
      utilities: utilities(included, extra),
      ...(depositCents === undefined ? {} : { depositCents }),
      ...(feeCents === undefined ? {} : { feeCents }),
    },
    availableFrom: parseDay(field(page, "Availability")),
    // They show a pin and no address, so we don't claim it is the door.
    position: point ? { ...point, precision: "approximate" } : undefined,
    photos: pictures.map(([, thumb, src], index) => ({ path: new URL(src).href, ...(URL.canParse(thumb) ? { thumb: new URL(thumb).href } : {}), alt: `Photo ${index + 1} of the home`, credit: "Photo: Milan Housing" })),
    notes: notesOf(page, conditions, extra),
    url: `${LIST}-${id}`,
  });
}

export const readMilanHousing: Provider = async (get, now) => {
  const { body } = await get(LIST);
  const listed = parseList(body);
  // The map on the same page has a pin for each home: if the two disagree, we are missing some.
  const pins = new Set([...body.matchAll(/marker-popup" href="[^"]*\/1-p2-(\d+)"/g)].map(([, id]) => id));
  if (listed.length === 0) throw new SourceError("changed");
  let complete = listed.length >= pins.size;
  let skipped = 0;
  const offers: Offer[] = [];
  for (const { id, kind, free } of listed) {
    if (!free || !kind) {
      skipped++;
      continue;
    }
    const offer = parseHome((await get(`${LIST}-${id}`)).body, id, kind);
    if (!offer) complete = false;
    else if (Date.parse(offer.availableFrom ?? "") > now + HOUSING_AHEAD_MS) skipped++;
    else offers.push(offer);
  }
  return { offers, complete, skipped };
};
