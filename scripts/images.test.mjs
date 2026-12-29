import { readFileSync, statSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, test } from "vitest";
import { CITIES } from "../shared/catalog.ts";
import { DEMO_BOTS } from "../shared/demoPeople.ts";
import { LISTINGS } from "../shared/market/catalog.ts";
import { MISSIONS } from "../shared/missions.ts";
import { ACTIVITIES } from "../shared/plans/catalog.ts";
import { PHOTO_CREDITS } from "../shared/feed/credits.ts";
import { POSTS, postPhoto } from "../shared/feed/index.ts";
import { IMAGES, shareOut } from "./images.mjs";

const MAX_BYTES = { person: 160_000, mission: 160_000, city: 280_000, feed: 230_000, plan: 230_000, market: 230_000 };

describe("pictures", () => {
  test("there is one for every demo person, mission and city, each with its own name", () => {
    const ids = new Set(IMAGES.map((image) => image.id));
    expect(ids.size).toBe(IMAGES.length);
    for (const bot of DEMO_BOTS) expect(ids).toContain(bot.demoId);
    for (const mission of MISSIONS) expect(ids).toContain(`mission-${mission.key}`);
    for (const city of CITIES) expect(ids).toContain(`city-${city.key}`);
    for (const activity of ACTIVITIES) expect(ids).toContain(`plan-${activity.id}`);
    expect(LISTINGS).toHaveLength(100);
    for (const listing of LISTINGS) expect(ids).toContain(`market-${listing.id}`);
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

  test("every post of the feed has its own picture: a credited photo or an illustration to generate", () => {
    const targets = new Set(IMAGES.map((image) => image.target));
    for (const { key } of Object.values(POSTS).flat()) {
      const file = `public${postPhoto(key)}`;
      if (PHOTO_CREDITS[key]) expect(statSync(file).size, file).toBeLessThan(MAX_BYTES.feed);
      else expect(targets).toContain(file);
    }
  });

  test("the two halves are even, and adding pictures moves none of the old ones", () => {
    const { images } = JSON.parse(readFileSync("docs/IMAGES.json", "utf8"));
    const inA = images.filter((image) => image.half === "A").length;
    expect(images.every((image) => image.half === "A" || image.half === "B")).toBe(true);
    expect(Math.abs(inA * 2 - images.length)).toBeLessThanOrEqual(1);

    const known = new Map(images.map(({ file, half }) => [file.replace(".png", ""), half]));
    const after = shareOut([{ id: "new-1" }, ...IMAGES, { id: "new-2" }], known);
    for (const [id, half] of known) expect(after.get(id), id).toBe(half);
    expect(after.get("new-1")).not.toBe(after.get("new-2"));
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
