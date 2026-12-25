import { readFileSync, statSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, test } from "vitest";
import { CITIES } from "../shared/catalog.ts";
import { DEMO_BOTS } from "../shared/demoPeople.ts";
import { MISSIONS } from "../shared/missions.ts";
import { IMAGES } from "./images.mjs";

const MAX_BYTES = { person: 160_000, mission: 160_000, city: 280_000 };

describe("pictures", () => {
  test("there is one for every demo person, mission and city, each with its own name", () => {
    const ids = new Set(IMAGES.map((image) => image.id));
    expect(ids.size).toBe(IMAGES.length);
    for (const bot of DEMO_BOTS) expect(ids).toContain(bot.demoId);
    for (const mission of MISSIONS) expect(ids).toContain(`mission-${mission.key}`);
    for (const city of CITIES) expect(ids).toContain(`city-${city.key}`);
  });

  test("every one is in the app, in WebP and light", async () => {
    for (const { target, kind } of IMAGES) {
      expect((await sharp(target).metadata()).format, target).toBe("webp");
      expect(statSync(target).size, target).toBeLessThan(MAX_BYTES[kind]);
    }
  });

  test("docs/IMAGES.json is up to date (npm run photos:list)", () => {
    const { images } = JSON.parse(readFileSync("docs/IMAGES.json", "utf8"));
    expect(images.map(({ file, target, prompt }) => ({ file, target, prompt }))).toEqual(
      IMAGES.map(({ id, target, prompt }) => ({ file: `${id}.png`, target, prompt })),
    );
  });

  test("every prompt of a person says adult, their age and that they are fictional", () => {
    for (const { prompt } of IMAGES.filter((image) => image.kind === "person")) {
      expect(prompt).toMatch(/(18|19|2\d|3\d)-year-old/);
      expect(prompt).toContain("Clearly an adult");
      expect(prompt).toContain("completely fictional");
      expect(prompt).not.toContain("undefined");
    }
  });
});
