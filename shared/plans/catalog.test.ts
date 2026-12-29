import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CITIES } from "../catalog.ts";
import { DEMO_BOTS } from "../demoPeople.ts";
import { PLACES } from "../feed/index.ts";
import { PLAN_COST_MAX } from "../limits.ts";
import { validatePlan } from "../validate.ts";
import { ACTIVITIES } from "./catalog.ts";

const CATEGORIES = ["food", "outdoors", "culture", "sport", "nightlife", "creative", "games", "daytrip"];
const bot = (demoId: string) => DEMO_BOTS.find((person) => person.demoId === demoId);
const unique = (values: string[]) => expect(new Set(values).size).toBe(values.length);
/** Rough distance, good enough to catch a place put in the wrong city. */
const kilometres = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) =>
  Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180)) * 111;

describe("the catalogue of plans", () => {
  it("has 100 activities, 10 per city", () => {
    expect(ACTIVITIES).toHaveLength(100);
    for (const city of CITIES) expect(ACTIVITIES.filter((a) => a.cityId === city.key), city.key).toHaveLength(10);
  });

  it("repeats no id, title, file, target or prompt", () => {
    unique(ACTIVITIES.map((a) => a.id));
    unique(ACTIVITIES.map((a) => a.title));
    unique(ACTIVITIES.map((a) => a.image.file));
    unique(ACTIVITIES.map((a) => a.image.target));
    unique(ACTIVITIES.map((a) => a.image.prompt));
  });

  it("is named after its city and keeps to the limits of the form", () => {
    for (const a of ACTIVITIES) {
      expect(a.id.startsWith(`${a.cityId}-`), a.id).toBe(true);
      expect(a.image.file).toBe(`plan-${a.id}.png`);
      expect(a.image.target).toBe(`public/plans/${a.id}.webp`);
      expect([a.image.format, a.image.width, a.image.height]).toEqual(["9:16", 1080, 1920]);
      expect(CATEGORIES).toContain(a.category);
      expect(validatePlan({ ...a, placeName: a.place.name }), a.id).toBeNull();
      expect(a.costNote.length).toBeLessThanOrEqual(PLAN_COST_MAX);
      expect(a.when.time).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      expect([0, 1, 2, 3, 4, 5, 6]).toContain(a.when.dayOffset);
    }
  });

  it("uses people of its own city, a Local as organiser, and leaves a free spot", () => {
    for (const a of ACTIVITIES) {
      const people = [a.organiser, ...a.participants];
      unique(people);
      for (const id of people) expect(bot(id)?.cityId, `${a.id} ${id}`).toBe(a.cityId);
      expect(bot(a.organiser)!.role).toBe("local");
      expect(people.length).toBeGreaterThanOrEqual(2);
      expect(people.length).toBeLessThan(a.capacity);
    }
  });

  it("never books a character twice on a day, nor on day 0 and day 1, nor more than three times", () => {
    for (const person of DEMO_BOTS) {
      const days = ACTIVITIES.filter((a) => [a.organiser, ...a.participants].includes(person.demoId)).map((a) => a.when.dayOffset);
      expect(days.length, person.demoId).toBeLessThanOrEqual(3);
      expect(new Set(days).size, person.demoId).toBe(days.length);
      expect(days.includes(0) && days.includes(1), person.demoId).toBe(false);
    }
  });

  it("puts every place near its city and cites https pages", () => {
    for (const a of ACTIVITIES) {
      const places = PLACES[a.cityId];
      const centre = {
        lat: places.reduce((sum, p) => sum + p.lat, 0) / places.length,
        lng: places.reduce((sum, p) => sum + p.lng, 0) / places.length,
      };
      expect(kilometres(a.place, centre), a.id).toBeLessThan(80);
      expect(a.sources.length).toBeGreaterThan(0);
      for (const source of a.sources) expect(source.startsWith("https://"), source).toBe(true);
    }
  });

  it("is never imported by the app, directly or through shared/", () => {
    const code = (folder: string) =>
      readdirSync(folder, { recursive: true, encoding: "utf8" })
        .filter((file) => /\.tsx?$/.test(file) && !file.endsWith(".test.ts") && file !== "plans/catalog.ts")
        .map((file) => `${folder}/${file}`);
    for (const file of [...code("src"), ...code("shared")]) {
      // Next to the catalogue, "./catalog" means it; elsewhere it is the catalogue of cities and topics.
      const itself = file.startsWith("shared/plans/") ? /(plans\/|"\.\/)catalog(\.json|\.ts)?"/ : /plans\/catalog(\.json|\.ts)?"/;
      expect(readFileSync(file, "utf8"), file).not.toMatch(itself);
    }
  });
});
