import { describe, expect, test } from "vitest";
import { CITIES, GENDERS, SHOW_OPTIONS } from "./catalog";
import { missionByKey, missionsIn } from "./missions";
import { buildDeck, buildProposalOrder, canMeet, dayOf, genderMatches, guideLevel, isActiveMonth, makeOrders, median, scoreCandidate, topCompliments, type DeckInput, type ScoreInput, type Side } from "./rules";

const open = { showMe: "everyone", showMeTo: "everyone", languages: [], topics: [] } as const;
const side = (over: Partial<Side>): Side => ({
  world: "w", cityId: "milan", role: "new", paused: false, hidden: false, gender: "woman",
  languages: ["en"], topics: ["food"], filters: { ...open, languages: [], topics: [] }, ...over,
});
const me = side({});
const you = side({ role: "local", gender: "man" });

describe("genderMatches", () => {
  const expected = {
    everyone: { woman: true, man: true, nonbinary: true, undisclosed: true },
    women: { woman: true, man: false, nonbinary: false, undisclosed: false },
    men: { woman: false, man: true, nonbinary: false, undisclosed: false },
    nonbinary: { woman: false, man: false, nonbinary: true, undisclosed: false },
  };
  test("full table", () => {
    for (const filter of SHOW_OPTIONS)
      for (const gender of GENDERS) expect(genderMatches(filter.key, gender.key)).toBe(expected[filter.key][gender.key]);
  });

  test("applies to both filters of both people", () => {
    for (const field of ["showMe", "showMeTo"] as const) {
      expect(canMeet(side({ filters: { ...me.filters, [field]: "women" } }), you)).toBe(false);
      expect(canMeet(me, side({ ...you, filters: { ...you.filters, [field]: "men" } }))).toBe(false);
      expect(canMeet(side({ filters: { ...me.filters, [field]: "men" } }), you)).toBe(true);
    }
  });
});

describe("canMeet", () => {
  test("accepts a matching pair", () => expect(canMeet(me, you)).toBe(true));

  test.each<[string, Partial<Side>]>([
    ["world", { world: "other" }],
    ["city", { cityId: "madrid" }],
    ["role", { role: "new" }],
    ["paused", { paused: true }],
    ["hidden", { hidden: true }],
    ["language filter", { filters: { ...you.filters, languages: ["it"] } }],
    ["topic filter", { filters: { ...you.filters, topics: ["sport"] } }],
  ])("is false when only the %s changes", (_name, over) => {
    expect(canMeet(me, { ...you, ...over })).toBe(false);
    expect(canMeet({ ...you, ...over }, me)).toBe(false);
  });

  test("is symmetric for every gender and filter", () => {
    const people = GENDERS.flatMap((g) =>
      SHOW_OPTIONS.flatMap((a) => SHOW_OPTIONS.map((b) => ({ gender: g.key, filters: { showMe: a.key, showMeTo: b.key, languages: [], topics: [] } }))),
    );
    for (const a of people)
      for (const b of people) {
        const first = side(a);
        const second = side({ ...b, role: "local" });
        expect(canMeet(first, second)).toBe(canMeet(second, first));
      }
  });
});

test("guide levels", () => {
  expect([0, 1, 4, 5, 9, 10].map((n) => guideLevel(n).level)).toEqual(["First-timer", "Guide", "Guide", "Go-to guide", "Go-to guide", "Local legend"]);
  expect(guideLevel(4).nextAt).toBe(5);
  expect(guideLevel(10).nextAt).toBeNull();
});

test("median", () => {
  expect(median([])).toBe(0);
  expect(median([3, 1, 2])).toBe(2);
  expect(median([1, 2, 3, 4])).toBe(2.5);
});

test("dates", () => {
  expect(dayOf(Date.UTC(2027, 0, 2, 23, 59))).toBe("2027-01-02");
  expect(isActiveMonth("2027-02", "2027-06", "2027-01-15")).toBe(true);
  expect(isActiveMonth("2027-02", "2027-06", "2026-12-31")).toBe(false);
  expect(isActiveMonth("2027-02", "2027-06", "2027-07-01")).toBe(false);
  expect(isActiveMonth("2027-02", undefined, "2030-01-01")).toBe(true);
});

test("score adds up each rule and ignores the guide level", () => {
  const input: ScoreInput = {
    myRole: "local", myTopics: ["food", "hidden"], myLanguages: ["en"], theirTopics: ["food", "hidden"], theirLanguages: ["en"],
    theirArriveMonth: "2027-01", theirLeaveMonth: "2027-06", theirLastActiveDay: "2027-01-10", theirSeenCount: 1, medianSeenCount: 1, today: "2027-01-11",
  };
  expect(scoreCandidate(input)).toBe(14);
  expect(scoreCandidate({ ...input, myRole: "new" })).toBe(12);
  expect(scoreCandidate({ ...input, theirSeenCount: 2 })).toBe(11);
  expect(scoreCandidate({ ...input, theirLastActiveDay: "2027-01-01" })).toBe(13);
  const famous = { ...input, guidedCount: 50 };
  expect(scoreCandidate(famous)).toBe(14);
});

describe("deck", () => {
  const input: DeckInput = { cityId: "milan", newTopics: ["food", "bureaucracy"], localTopics: ["food", "hidden"], doneKeys: [], isFirst: true };
  const topicOf = (key: string) => missionByKey(key)!.topic;
  // A fixed sequence, so a failure can be repeated.
  const sequence = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const groups = buildDeck(input, sequence(7));

  test("has 8 different missions, no kitchen the first time, shared topics first", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const deck = buildDeck(input, sequence(seed));
      expect(new Set(deck.flat()).size).toBe(8);
      expect(deck.flat()).not.toContain("shared-kitchen");
      expect(deck[0].map(topicOf)).toEqual(["food", "food", "food", "food"]);
      expect(deck[1].map(topicOf)).not.toContain("food");
      expect(deck[2]).toHaveLength(1);
    }
  });

  test("always has something of the city, and nothing of another one", () => {
    for (const { key } of CITIES) {
      for (let seed = 1; seed <= 20; seed++) {
        const cities = buildDeck({ ...input, cityId: key }, sequence(seed)).flat().map((mission) => missionByKey(mission)!.city);
        expect(cities).toContain(key);
        expect(cities.every((city) => city === undefined || city === key)).toBe(true);
      }
    }
  });

  test("fills up to 8 when nothing is shared", () => {
    expect(buildDeck({ ...input, newTopics: ["study"], localTopics: ["sport"] }, sequence(3)).flat()).toHaveLength(8);
  });

  test("allows the kitchen later and leaves out missions already done", () => {
    const all = missionsIn("milan").map((m) => m.key as string);
    const doneKeys = all.filter((key) => key !== "shared-kitchen" && key !== "coffee");
    expect(buildDeck({ ...input, doneKeys, isFirst: false }, sequence(1)).flat().sort()).toEqual(["coffee", "shared-kitchen"]);
    expect(buildDeck({ ...input, doneKeys: all, isFirst: false }, sequence(1)).flat()).toEqual([]);
  });

  test("puts saved missions first, once, and still stops at 8", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const deck = buildDeck({ ...input, wished: ["museum-day", "coffee", "coffee", "made-up"] }, sequence(seed));
      expect(deck[0].every((key) => ["museum-day", "coffee"].includes(key))).toBe(true);
      expect(deck[0]).toContain("coffee");
      expect(deck.flat()).toHaveLength(8);
      expect(new Set(deck.flat()).size).toBe(8);
    }
    expect(buildDeck({ ...input, wished: ["coffee"], doneKeys: ["coffee"] }, sequence(1)).flat()).not.toContain("coffee");
  });

  test("gives two different orders of the same keys", () => {
    const { newOrder, localOrder } = makeOrders(groups, () => 0.3);
    expect([...localOrder].sort()).toEqual([...newOrder].sort());
    expect(localOrder).not.toEqual(newOrder);
  });

  test("proposes liked missions first", () => {
    expect(buildProposalOrder(["a", "b", "c", "d"], { c: true, a: false }, { b: true })).toEqual(["b", "c", "a", "d"]);
  });
});

test("compliments need three people and show at most two", () => {
  expect(topCompliments({ taste: 2 })).toEqual([]);
  expect(topCompliments({ taste: 3 })).toEqual(["taste"]);
  expect(topCompliments({ taste: 3, laugh: 5, shortcuts: 4 })).toEqual(["laugh", "shortcuts"]);
});
