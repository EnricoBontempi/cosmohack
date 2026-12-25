import { describe, expect, test } from "vitest";
import { GENDERS, SHOW_OPTIONS } from "./catalog";
import { buildDeck, buildProposalOrder, canMeet, dayOf, genderMatches, guideLevel, isActiveMonth, makeOrders, median, scoreCandidate, topCompliments, type ScoreInput, type Side } from "./rules";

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
  const groups = buildDeck(["food", "bureaucracy"], ["food", "hidden"], [], true);

  test("has 8 missions, no kitchen the first time, shared topics first", () => {
    expect(groups.flat()).toHaveLength(8);
    expect(groups.flat()).not.toContain("shared-kitchen");
    expect(groups[0]).toEqual(["sandwich", "coffee"]);
    expect(groups.flat().slice(0, 2)).toEqual(["sandwich", "coffee"]);
  });

  test("allows the kitchen later and leaves out missions already done", () => {
    const later = buildDeck(["food"], ["food"], ["coffee"], false).flat();
    expect(later).toContain("shared-kitchen");
    expect(later).not.toContain("coffee");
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
