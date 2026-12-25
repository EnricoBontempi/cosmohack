import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { CITIES } from "./catalog";
import { DEMO_BOTS, READY_PROFILES, demoPhotos } from "./demoPeople";

const everyone = [...DEMO_BOTS, ...Object.values(READY_PROFILES)];

test("every photo and city picture exists in public/", () => {
  const paths = [...everyone.flatMap((p) => demoPhotos(p.demoId)), ...CITIES.map((c) => `/cities/${c.key}.svg`)];
  expect(paths).toHaveLength(45);
  for (const path of paths) expect(existsSync(`public${path}`), path).toBe(true);
});

test("demo ids are unique", () => {
  expect(new Set(everyone.map((p) => p.demoId)).size).toBe(32);
});
