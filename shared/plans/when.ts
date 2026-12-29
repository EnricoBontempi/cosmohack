import { addDays, cityClock, cityTime } from "../meeting.ts";

const TOO_SOON_MS = 2 * 60 * 60 * 1000;

/** When a catalogue plan starts, seen from now: never in the next two hours. */
export function planStart(when: { dayOffset: number; time: string }, now: number, timeZone: string): number {
  const day = addDays(cityClock(now, timeZone).day, when.dayOffset);
  const startsAt = cityTime(day, when.time, timeZone);
  return startsAt < now + TOO_SOON_MS ? planStart({ ...when, dayOffset: when.dayOffset + 1 }, now, timeZone) : startsAt;
}
