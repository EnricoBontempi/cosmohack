import { describe, expect, test } from "vitest";
import { CITIES, MISSIONS, PROMPTS, TOPICS } from "./catalog";
import { COUNTRIES } from "./countries";

describe("catalog", () => {
  test("has 14 missions with different keys", () => {
    expect(MISSIONS).toHaveLength(14);
    expect(new Set(MISSIONS.map((m) => m.key)).size).toBe(14);
  });

  test("only the shared kitchen cannot be first", () => {
    expect(MISSIONS.filter((m) => !m.firstAllowed).map((m) => m.key)).toEqual(["shared-kitchen"]);
  });

  test("every mission has a known topic", () => {
    const topics: string[] = TOPICS.map((t) => t.key);
    for (const mission of MISSIONS) expect(topics).toContain(mission.topic);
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
