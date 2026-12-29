// When something can be picked up: days of the calendar of the city of the listing, never instants.
import { LISTING_LATEST_DAYS, LISTING_OPEN_MS } from "../limits.ts";
import { addDays, cityTime } from "../meeting.ts";

/** "2027-01-20", and a day that exists. */
export function isDay(text: string): boolean {
  const ms = Date.parse(`${text}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(ms) && new Date(ms).toISOString().startsWith(text);
}

export type Pickup = { from: string; to?: string };

/** The days as they are stored, or null if they make no sense. A start already past means today. */
export function checkPickup({ from, to }: Pickup, today: string): Pickup | null {
  if (!isDay(from) || (to !== undefined && !isDay(to))) return null;
  const start = from < today ? today : from;
  const latest = addDays(today, LISTING_LATEST_DAYS);
  if (start > latest || (to !== undefined && (to < today || to < from || to > latest))) return null;
  return to === undefined ? { from: start } : { from: start, to };
}

/** The end of the last day in the city, or 30 days from now when there is none. */
export function expiryOf({ to }: Pickup, now: number, timeZone: string): number {
  return to === undefined ? now + LISTING_OPEN_MS : cityTime(addDays(to, 1), "00:00", timeZone);
}

const parts = (day: string) => {
  const date = new Date(`${day}T00:00:00Z`);
  return {
    day: date.getUTCDate(),
    month: date.toLocaleDateString("en-GB", { timeZone: "UTC", month: "short" }).slice(0, 3),
    year: day.slice(0, 4),
  };
};

/** "20 Jan", with the year only when it is not the current one. */
export function shortDay(day: string, today: string): string {
  const { day: number, month, year } = parts(day);
  return year === today.slice(0, 4) ? `${number} ${month}` : `${number} ${month} ${year}`;
}

/** "Pick up 20–25 Jan". `today` is the day in the city of the listing. */
export function pickupLine({ from, to }: Pickup, today: string): string {
  if (to === from) return `Pick up on ${shortDay(from, today)}`;
  if (from <= today) return to === undefined ? "Pick up any time" : `Pick up until ${shortDay(to, today)}`;
  if (to === undefined) return `Pick up from ${shortDay(from, today)}`;
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  return `Pick up ${sameMonth ? parts(from).day : shortDay(from, today)}–${shortDay(to, today)}`;
}

/** The same without "Pick up", for a line that would not fit. */
export function shortPickupLine(pickup: Pickup, today: string): string {
  const rest = pickupLine(pickup, today).slice("Pick up ".length);
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}
