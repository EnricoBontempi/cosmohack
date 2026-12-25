import { existsSync, readFileSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { CITIES } from "./catalog";
import { DEMO_BOTS, READY_PHOTOS, READY_PROFILES, demoPhotos } from "./demoPeople";

const everyone = [...DEMO_BOTS, ...Object.values(READY_PROFILES)];

test("every photo and city picture exists in public/", () => {
  const paths = [...everyone.flatMap((p) => demoPhotos(p.demoId)), ...CITIES.map((c) => `/cities/${c.key}.svg`)];
  expect(paths).toHaveLength(45);
  for (const path of paths) expect(existsSync(`public${path}`), path).toBe(true);
});

test("demo ids are unique", () => {
  expect(new Set(everyone.map((p) => p.demoId)).size).toBe(32);
});

test("has a file and a credit for every real photo", () => {
  const credits = READY_PHOTOS.length > 0 ? readFileSync("docs/CREDITS.md", "utf8") : "";
  for (const name of READY_PHOTOS) {
    expect(existsSync(`public/demo/people/${name}.webp`), name).toBe(true);
    expect(credits, name).toContain(`${name}.webp`);
  }
});

test("credits every file the app serves", () => {
  const credits = readFileSync("docs/CREDITS.md", "utf8");
  const files = readdirSync("public", { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) expect(credits).toContain(file.name);
});
