import { COMPLIMENTS, MISSIONS, type ComplimentKind, type Gender, type MissionKey, type Role, type ShowFilter } from "./catalog";
import { COMPLIMENT_MIN_PEOPLE, DECK_SIZE, RECENT_DAYS } from "./limits";

export type Filters = {
  showMe: ShowFilter;
  showMeTo: ShowFilter;
  languages: string[];
  topics: string[];
};

/** Everything canMeet needs to know about one person in one city. */
export type Side = {
  world: string;
  cityId: string;
  role: Role;
  paused: boolean;
  hidden: boolean;
  gender: Gender;
  languages: string[];
  topics: string[];
  filters: Filters;
};

export function genderMatches(filter: ShowFilter, gender: Gender): boolean {
  if (filter === "everyone") return true;
  return filter === "women" ? gender === "woman" : gender === "man";
}

/** An empty filter list means "no filter". */
function listAccepts(filter: string[], theirs: string[]): boolean {
  return filter.length === 0 || theirs.some((item) => filter.includes(item));
}

function accepts(me: Side, other: Side): boolean {
  return (
    genderMatches(me.filters.showMe, other.gender) &&
    genderMatches(me.filters.showMeTo, other.gender) &&
    listAccepts(me.filters.languages, other.languages) &&
    listAccepts(me.filters.topics, other.topics)
  );
}

export function canMeet(a: Side, b: Side): boolean {
  return (
    a.world === b.world &&
    a.cityId === b.cityId &&
    a.role !== b.role &&
    !a.paused &&
    !b.paused &&
    !a.hidden &&
    !b.hidden &&
    accepts(a, b) &&
    accepts(b, a)
  );
}

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function dayOf(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function daysBetween(earlier: string, later: string): number {
  return Math.round((Date.parse(later) - Date.parse(earlier)) / (24 * 60 * 60 * 1000));
}

function monthBefore(month: string): string {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 2, 1)).toISOString().slice(0, 7);
}

/** True from the month before arrival until the month of departure. */
export function isActiveMonth(arrive: string, leave: string, today: string): boolean {
  const month = today.slice(0, 7);
  return month >= monthBefore(arrive) && month <= leave;
}

export type ScoreInput = {
  myRole: Role;
  myTopics: string[];
  myLanguages: string[];
  theirTopics: string[];
  theirLanguages: string[];
  theirArriveMonth?: string;
  theirLeaveMonth?: string;
  theirLastActiveDay: string;
  theirSeenCount: number;
  medianSeenCount: number;
  today: string;
};

/** How high a card goes. The guide level is deliberately not an input. */
export function scoreCandidate(input: ScoreInput): number {
  let score = 3 * input.theirTopics.filter((topic) => input.myTopics.includes(topic)).length;
  if (input.theirLanguages.some((language) => input.myLanguages.includes(language))) score += 2;
  const { theirArriveMonth: arrive, theirLeaveMonth: leave } = input;
  if (input.myRole === "local" && arrive && leave && isActiveMonth(arrive, leave, input.today)) score += 2;
  if (daysBetween(input.theirLastActiveDay, input.today) <= RECENT_DAYS) score += 1;
  if (input.theirSeenCount <= input.medianSeenCount) score += 3;
  return score;
}

const LEVELS = [
  { from: 0, level: "First-timer" },
  { from: 1, level: "Guide" },
  { from: 5, level: "Go-to guide" },
  { from: 10, level: "Local legend" },
] as const;

export function guideLevel(count: number) {
  const index = LEVELS.findLastIndex((step) => count >= step.from);
  return { level: LEVELS[index].level, nextAt: LEVELS[index + 1]?.from ?? null, nextLevel: LEVELS[index + 1]?.level ?? null };
}

/** Three groups, best first: offered and wanted, offered or wanted, the rest. */
export function buildDeck(newTopics: string[], localTopics: string[], doneKeys: string[], isFirst: boolean): MissionKey[][] {
  const available = MISSIONS.filter((m) => !doneKeys.includes(m.key) && (!isFirst || m.firstAllowed));
  const wanted = (topic: string) => newTopics.includes(topic);
  const offered = (topic: string) => localTopics.includes(topic);
  const groups = [
    available.filter((m) => wanted(m.topic) && offered(m.topic)),
    available.filter((m) => wanted(m.topic) !== offered(m.topic)),
    available.filter((m) => !wanted(m.topic) && !offered(m.topic)),
  ];
  let room = DECK_SIZE;
  return groups.map((group) => {
    const keys = group.slice(0, room).map((m) => m.key);
    room -= keys.length;
    return keys;
  });
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Both get the same missions, group by group, in a different order. */
export function makeOrders<T>(groups: T[][], random: () => number): { newOrder: T[]; localOrder: T[] } {
  const shuffled = groups.map((group) => shuffle(group, random));
  return {
    newOrder: shuffled.flat(),
    localOrder: shuffled.flatMap((group) => [...group.slice(1), ...group.slice(0, 1)]),
  };
}

/** Missions somebody liked come first; otherwise deck order. */
export function buildProposalOrder(deck: string[], newVotes: Record<string, boolean>, localVotes: Record<string, boolean>): string[] {
  const liked = (key: string) => newVotes[key] === true || localVotes[key] === true;
  return [...deck.filter(liked), ...deck.filter((key) => !liked(key))];
}

/** At most two, and only those given by enough different people. */
export function topCompliments(counts: Record<string, number>): ComplimentKind[] {
  return COMPLIMENTS.map((c) => c.key)
    .filter((kind) => (counts[kind] ?? 0) >= COMPLIMENT_MIN_PEOPLE)
    .sort((a, b) => counts[b] - counts[a])
    .slice(0, 2);
}
