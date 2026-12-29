import { describe, expect, it } from "vitest";
import { CITIES } from "../catalog.ts";
import { PLAN_MAX_PEOPLE, PLAN_MIN_PEOPLE } from "../limits.ts";
import { cityClock } from "../meeting.ts";
import { isPlanTime, validatePlan } from "../validate.ts";
import { ACTIVITIES } from "./catalog.ts";
import { fillSteps } from "./fill.ts";
import { excitedLine, hostLine, introLines, whenWord } from "./script.ts";
import { spotsLeft } from "./texts.ts";
import { planStart } from "./when.ts";

const HOUR = 60 * 60 * 1000;
const at = Date.parse;

describe("planStart", () => {
  it("keeps the day when it is far enough and moves it when it is not", () => {
    const when = { dayOffset: 0, time: "18:00" };
    expect(planStart(when, at("2027-01-20T10:00:00Z"), "Europe/Rome")).toBe(at("2027-01-20T17:00:00Z"));
    expect(planStart(when, at("2027-01-20T16:00:00Z"), "Europe/Rome")).toBe(at("2027-01-21T17:00:00Z"));
  });

  it("counts days from the day of the city, at midnight and at eleven at night", () => {
    // 23:30 UTC is already tomorrow in Tokyo.
    expect(planStart({ dayOffset: 1, time: "10:00" }, at("2027-01-20T23:30:00Z"), "Asia/Tokyo")).toBe(at("2027-01-22T01:00:00Z"));
    expect(planStart({ dayOffset: 0, time: "00:30" }, at("2027-01-20T22:00:00Z"), "Europe/Rome")).toBe(at("2027-01-21T23:30:00Z"));
    // Tomorrow 00:30 is still only an hour and a half away: one more day.
    expect(planStart({ dayOffset: 0, time: "23:00" }, at("2027-01-20T22:00:00Z"), "Europe/Rome")).toBe(at("2027-01-21T22:00:00Z"));
  });

  it("keeps the same clock time across a change of clocks", () => {
    const spring = planStart({ dayOffset: 0, time: "18:00" }, at("2027-03-27T19:00:00Z"), "Europe/Rome");
    expect(cityClock(spring, "Europe/Rome")).toEqual({ day: "2027-03-28", time: "18:00" });
    const autumn = planStart({ dayOffset: 1, time: "18:00" }, at("2027-10-30T19:00:00Z"), "Europe/Rome");
    expect(cityClock(autumn, "Europe/Rome")).toEqual({ day: "2027-10-31", time: "18:00" });
  });

  it("leaves at least 6 future plans per city a whole day after the demo starts, at any hour", () => {
    for (let hour = 0; hour < 24; hour++) {
      const start = at("2027-03-27T00:00:00Z") + hour * HOUR;
      for (const city of CITIES) {
        const starts = ACTIVITIES.filter((a) => a.cityId === city.key).map((a) => planStart(a.when, start, city.timeZone));
        for (const value of starts) expect(value).toBeGreaterThanOrEqual(start + 2 * HOUR);
        expect(starts.filter((value) => value > start + 24 * HOUR).length).toBeGreaterThanOrEqual(6);
      }
    }
  });
});

describe("fillSteps", () => {
  it("fills every size of group and ends within a minute", () => {
    for (let capacity = PLAN_MIN_PEOPLE; capacity <= PLAN_MAX_PEOPLE; capacity++) {
      const steps = fillSteps(capacity);
      expect(steps.filter((s) => s.type === "join")).toHaveLength(capacity - 1);
      expect(steps.filter((s) => s.type === "greet")).toHaveLength(capacity - 1);
      expect(steps.map((s) => s.at)).toEqual(steps.map((s) => s.at).toSorted((a, b) => a - b));
      expect(steps.at(-1)!.at).toBeLessThan(60_000);
      // Nobody greets before joining.
      for (const [position, step] of steps.entries()) {
        if (step.type === "greet") expect(steps.slice(0, position).some((s) => s.type === "join" && s.index === step.index)).toBe(true);
      }
    }
    expect(fillSteps(3).at(-1)!.at).toBe(27_000);
    expect(fillSteps(8).at(-1)!.at).toBe(54_000);
  });
});

describe("what characters write", () => {
  const speakers = (count: number) => Array.from({ length: count }, (_, i) => ({ name: `N${i}`, city: "Lyon", isNew: i % 2 === 0 }));

  it("never repeats a sentence in one plan", () => {
    for (let seed = 0; seed < 50; seed++) {
      const lines = [hostLine("Ada", seed), ...introLines(speakers(PLAN_MAX_PEOPLE - 1), seed, "tonight")];
      lines.push(excitedLine(0, seed, "tonight", true), excitedLine(1, seed, "tonight", true));
      expect(new Set(lines).size, lines.join(" | ")).toBe(lines.length);
      expect(lines.join(" ")).not.toMatch(/[{}]|undefined/);
    }
  });

  it("lets only newcomers say where they come from, and drops dated sentences without a day", () => {
    const lines = introLines(speakers(4), 1);
    expect(lines[0]).toContain("Lyon");
    expect(lines[2]).toContain("new in town");
    expect(introLines([{ name: "Ada", city: "Lyon", isNew: false }], 1)[0]).not.toContain("Lyon");
    for (let seed = 0; seed < 20; seed++) expect(introLines([{ name: "Ada", city: "Lyon", isNew: false }], seed)[0]).not.toContain("Excited for");
  });

  it("claims a full crew only when the plan is full", () => {
    for (let seed = 0; seed < 20; seed++) expect(excitedLine(0, seed, "today", false)).not.toContain("full crew");
  });

  it("says tonight only when it is true", () => {
    const now = at("2027-01-20T09:00:00Z");
    expect(whenWord(at("2027-01-20T17:00:00Z"), now, "Europe/Rome")).toBe("tonight");
    expect(whenWord(at("2027-01-20T13:00:00Z"), now, "Europe/Rome")).toBe("today");
    expect(whenWord(at("2027-01-21T19:00:00Z"), now, "Europe/Rome")).toBe("tomorrow");
    expect(whenWord(at("2027-01-22T19:00:00Z"), now, "Europe/Rome")).toBe("Friday");
    expect(whenWord(at("2027-01-30T19:00:00Z"), now, "Europe/Rome")).toBe("it");
  });
});

describe("rules of the form", () => {
  const plan = { title: "Picnic", description: "Bring something to share.", capacity: 6, placeName: "The park" };

  it("checks every field", () => {
    expect(validatePlan(plan)).toBeNull();
    expect(validatePlan({ ...plan, title: "  a " })).toBe("title");
    expect(validatePlan({ ...plan, description: "short" })).toBe("description");
    expect(validatePlan({ ...plan, capacity: 2 })).toBe("capacity");
    expect(validatePlan({ ...plan, capacity: 9 })).toBe("capacity");
    expect(validatePlan({ ...plan, capacity: 4.5 })).toBe("capacity");
    expect(validatePlan({ ...plan, costNote: "x".repeat(31) })).toBe("costNote");
    expect(validatePlan({ ...plan, placeName: " " })).toBe("place");
    expect(validatePlan({ ...plan, placeKey: "somewhere" })).toBe("place");
  });

  it("takes a start from 30 minutes to 30 days ahead", () => {
    expect(isPlanTime(HOUR / 2, 0)).toBe(true);
    expect(isPlanTime(HOUR / 2 - 1, 0)).toBe(false);
    expect(isPlanTime(30 * 24 * HOUR, 0)).toBe(true);
    expect(isPlanTime(30 * 24 * HOUR + 1, 0)).toBe(false);
    expect(isPlanTime(HOUR + 0.5, 0)).toBe(false);
  });

  it("counts the free spots", () => {
    expect(spotsLeft(6, 4)).toBe("2 spots left");
    expect(spotsLeft(6, 5)).toBe("1 spot left");
    expect(spotsLeft(6, 6)).toBe("Full");
  });
});
