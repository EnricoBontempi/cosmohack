import { LIVE_AFTER_MS, LIVE_BEFORE_MS, PLACE_NAME_MAX } from "./limits";

export const liveWindow = (at: number) => ({ from: at - LIVE_BEFORE_MS, to: at + LIVE_AFTER_MS });

export function isLive(at: number, now: number): boolean {
  const { from, to } = liveWindow(at);
  return now >= from && now < to;
}

/** "2027-01-20" and "18:30", as clocks in that city show them. */
export function cityClock(ms: number, timeZone: string): { day: string; time: string } {
  const text = new Date(ms).toLocaleString("sv-SE", { timeZone, dateStyle: "short", timeStyle: "short" });
  const [day, time] = text.split(" ");
  return { day, time };
}

/** The instant when clocks in that city show this day and time. NaN if they make no sense. */
export function cityTime(day: string, time: string, timeZone: string): number {
  const wanted = Date.parse(`${day}T${time}:00Z`);
  if (Number.isNaN(wanted)) return NaN;
  const shift = (at: number) => {
    const clock = cityClock(at, timeZone);
    return Date.parse(`${clock.day}T${clock.time}:00Z`) - at;
  };
  // Twice, because the first guess can fall on the other side of a clock change.
  return wanted - shift(wanted - shift(wanted));
}

const DAY = 24 * 60 * 60 * 1000;

/** "Today, 18:30", "Tomorrow, 10:00" or "Sat 23 Jan, 10:00", always in the time of the city. */
export function meetingTime(at: number, now: number, timeZone: string): string {
  const { day, time } = cityClock(at, timeZone);
  if (day === cityClock(now, timeZone).day) return `Today, ${time}`;
  if (day === cityClock(now + DAY, timeZone).day) return `Tomorrow, ${time}`;
  const date = new Date(at).toLocaleDateString("en-GB", { timeZone, weekday: "short", day: "numeric", month: "short" });
  return `${date.replace(",", "")}, ${time}`;
}

export const isPlaceName = (name: string) => name.trim().length >= 2 && name.trim().length <= PLACE_NAME_MAX;
