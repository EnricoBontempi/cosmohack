import { describe, expect, test } from "vitest";
import { CITIES, PROMPTS, TOPICS } from "./catalog";
import { COUNTRIES } from "./countries";
import { MISSIONS, missionsIn } from "./missions";

describe("catalog", () => {
  test("missions have different keys and stamps, and texts that fit the card", () => {
    expect(new Set(MISSIONS.map((m) => m.key)).size).toBe(MISSIONS.length);
    expect(new Set(MISSIONS.map((m) => m.stamp)).size).toBe(MISSIONS.length);
    for (const mission of MISSIONS) {
      expect(mission.title.length, mission.key).toBeLessThanOrEqual(50);
      expect(mission.how.length, mission.key).toBeLessThanOrEqual(80);
      expect(mission.stamp.length, mission.key).toBeLessThanOrEqual(12);
    }
  });

  test("only the shared kitchen cannot be first", () => {
    expect(MISSIONS.filter((m) => m.firstAllowed === false).map((m) => m.key)).toEqual(["shared-kitchen"]);
  });

  test("25 missions work anywhere, and every city adds 7 of its own", () => {
    expect(MISSIONS.filter((m) => !m.city)).toHaveLength(25);
    for (const city of CITIES) {
      const own = MISSIONS.filter((m) => m.city === city.key);
      expect(own, city.key).toHaveLength(7);
      expect(own.every((m) => m.key.startsWith(`${city.key}-`))).toBe(true);
      expect(missionsIn(city.key)).toHaveLength(32);
    }
  });

  test("there is something to do for every topic, anywhere", () => {
    for (const topic of TOPICS) expect(MISSIONS.some((m) => m.topic === topic.key && !m.city), topic.key).toBe(true);
  });

  test("every city ends with Other", () => {
    for (const city of CITIES) expect(city.universities.at(-1)).toBe("Other");
  });

  test("has six prompts", () => {
    expect(PROMPTS).toHaveLength(6);
  });

  test("has 249 countries without duplicates", () => {
    expect(COUNTRIES).toHaveLength(249);
    expect(new Set(COUNTRIES).size).toBe(249);
  });
});
