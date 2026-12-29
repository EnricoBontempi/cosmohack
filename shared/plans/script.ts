// What demo characters write. Fixed sentences, no AI: they never quote a title, a place or a message,
// because they have not read them.
import { addDays, cityClock } from "../meeting.ts";

const INTROS = [
  "Hi, I'm {name}, looking forward to meeting you!",
  "Hey everyone! Excited for {when}!",
  "{name} here. I'm in!",
  "Hello! First time doing something like this, happy to be here.",
  "Hi all, count me in 🙌",
  "Hey! {name} here, nice to meet you all.",
  "Yes! I needed a plan like this.",
  "Hello hello, {name} joining the party.",
  "Hi! I don't know anyone here yet, so perfect.",
];
/** Only for somebody who is new in the city, and says where they come from. */
const NEW_INTROS = ["Hi, I'm {name}, from {city} originally. Nice to meet you!", "Hey, {name} here. Still new in town, so this is great."];
const HOSTS = [
  "Hi everyone, glad you're here! Ask me anything.",
  "Welcome! Say hi so we know who's who.",
  "Hey all, {name} here. Happy to have you!",
  "Hi! Small group, good company. See you there.",
  "Welcome in! I'll be there a few minutes early.",
];
const WELCOMES = ["Welcome! Glad you're coming.", "Hey, good to have you here!", "Nice, one more! Welcome.", "Welcome to the group 👋"];
const NODS = ["Nice! See you there.", "Good to have you with us!", "Can't wait to meet everyone.", "This is going to be fun."];
const FULL_CREW = "We have a full crew, love it!";
const EXCITED = ["What a nice group. Can't wait!", FULL_CREW, "So excited for {when}!", "See you all there 😄", "This is going to be a good one."];

export type Speaker = { name: string; city: string; isNew: boolean };

/** A number that is always the same for the same id, to start each list at a different sentence. */
export function seedOf(id: string): number {
  let seed = 2166136261;
  for (const letter of id) seed = Math.imul(seed ^ letter.codePointAt(0)!, 16777619) >>> 0;
  return seed;
}

const pick = (list: string[], seed: number) => list[seed % list.length];
const fill = (line: string, values: Record<string, string>) => line.replace(/\{(\w+)\}/g, (_, key: string) => values[key]);

/**
 * One greeting per character, in the order they join, none twice. The first two newcomers say where
 * they are from. Without `when`, sentences that would age are left out.
 */
export function introLines(speakers: Speaker[], seed: number, when?: string): string[] {
  const common = when === undefined ? INTROS.filter((line) => !line.includes("{when}")) : INTROS;
  let newcomers = 0;
  return speakers.map((speaker, k) => {
    const own = speaker.isNew ? NEW_INTROS[newcomers++] : undefined;
    return fill(own ?? pick(common, seed + k), { name: speaker.name, city: speaker.city, when: when ?? "" });
  });
}

export const hostLine = (name: string, seed: number) => fill(pick(HOSTS, seed), { name });
export const welcomeLine = (seed: number) => pick(WELCOMES, seed);
export const nodLine = (seed: number) => pick(NODS, seed);

/** Two different sentences; the one about a full crew only when it is true. */
export function excitedLine(index: number, seed: number, when: string, full: boolean): string {
  const list = full ? EXCITED : EXCITED.filter((line) => line !== FULL_CREW);
  return fill(pick(list, seed + index), { when });
}

/** "tonight", "today", "tomorrow", "Friday", or "it" when further away. */
export function whenWord(startsAt: number, now: number, timeZone: string): string {
  const { day, time } = cityClock(startsAt, timeZone);
  const today = cityClock(now, timeZone).day;
  if (day === today) return time >= "17:00" ? "tonight" : "today";
  if (day === addDays(today, 1)) return "tomorrow";
  const soon = [2, 3, 4, 5, 6].some((days) => day === addDays(today, days));
  return soon ? new Date(startsAt).toLocaleDateString("en-US", { timeZone, weekday: "long" }) : "it";
}
