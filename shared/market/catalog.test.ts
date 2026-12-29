import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CITIES } from "../catalog.ts";
import { DEMO_BOTS } from "../demoPeople.ts";
import { validateKit, validateListing } from "../validate.ts";
import { LISTINGS } from "./catalog.ts";
import { currencyOf } from "./money.ts";
import { CATEGORIES } from "./options.ts";
import { pickupLine } from "./pickup.ts";
import { answerTo, answerToFreeText, suggestedQuestions, type AnswerContext } from "./script.ts";

const bot = (demoId: string) => DEMO_BOTS.find((person) => person.demoId === demoId);
const unique = (values: string[]) => expect(new Set(values).size).toBe(values.length);
const of = (cityId: string) => LISTINGS.filter((l) => l.cityId === cityId);

describe("the catalogue of listings", () => {
  it("has 100 listings, 10 per city, 20 of them gifts", () => {
    expect(LISTINGS).toHaveLength(100);
    for (const city of CITIES) expect(of(city.key), city.key).toHaveLength(10);
    expect(LISTINGS.filter((l) => l.offer === "gift")).toHaveLength(20);
  });

  it("repeats no id, title, file, target or prompt", () => {
    unique(LISTINGS.map((l) => l.id));
    unique(LISTINGS.map((l) => l.title));
    unique(LISTINGS.map((l) => l.image.file));
    unique(LISTINGS.map((l) => l.image.target));
    unique(LISTINGS.map((l) => l.image.prompt));
  });

  it("is named after its city and passes the checks of the form", () => {
    for (const l of LISTINGS) {
      expect(l.id.startsWith(`${l.cityId}-`), l.id).toBe(true);
      expect(l.image.file).toBe(`market-${l.id}.png`);
      expect(l.image.target).toBe(`public/market/${l.id}.webp`);
      expect([l.image.format, l.image.width, l.image.height]).toEqual(["9:16", 1080, 1920]);
      expect(validateListing(l, l.cityId), l.id).toBeNull();
      expect(l.kind === "kit", l.id).toBe(l.items.length > 0);
      if (l.kind === "kit") expect(validateKit(l.items), l.id).toBeNull();
      expect(l.offer === "gift", l.id).toBe(l.price === null);
      expect(l.currency, l.id).toBe(currencyOf(l.cityId).code);
      expect(l.pickup.fromDay).toBeGreaterThanOrEqual(0);
      if (l.pickup.toDay !== null) {
        expect(l.pickup.toDay).toBeGreaterThanOrEqual(3);
        expect(l.pickup.toDay).toBeGreaterThan(l.pickup.fromDay);
      }
    }
  });

  it("is composed city by city: every category, 2 gifts, one leaving, 6-8 sellers", () => {
    for (const city of CITIES) {
      const own = of(city.key);
      for (const category of CATEGORIES) expect(own.some((l) => l.category === category.key), `${city.key} ${category.key}`).toBe(true);
      expect(own.filter((l) => l.offer === "gift")).toHaveLength(2);
      expect(own.some((l) => l.title.startsWith(`Leaving ${city.name}`)), city.key).toBe(true);
      const sellers = own.map((l) => l.seller);
      expect(new Set(sellers).size).toBeGreaterThanOrEqual(6);
      expect(new Set(sellers).size).toBeLessThanOrEqual(8);
      const twice = [...new Set(sellers)].filter((id) => sellers.filter((s) => s === id).length >= 2);
      expect(twice.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("is sold by people of its own city, and only a newcomer with a date of departure is leaving", () => {
    for (const l of LISTINGS) {
      expect(bot(l.seller)?.cityId, l.id).toBe(l.cityId);
      if (l.title.startsWith("Leaving")) {
        expect(bot(l.seller)!.role, l.id).toBe("new");
        // As createWorld does it: one in three of the characters stays for good.
        expect(DEMO_BOTS.findIndex((person) => person.demoId === l.seller) % 3, l.id).toBeGreaterThan(0);
      }
    }
  });

  it("writes nothing that would age or repeat what the fields say", () => {
    for (const l of LISTINGS) {
      const words = [l.title, l.description, ...l.items, ...Object.values(l.chat).map(String)].join(" ");
      expect(words, l.id).not.toMatch(/[€$¥฿₹]|\b(today|tomorrow|tonight|this week|next week|kr|euros?|dollars?)\b/i);
      expect(words, l.id).not.toMatch(/\b(January|February|March|April|June|July|August|September|October|November|December)\b/);
      expect(words, l.id).not.toMatch(/\{|\}|undefined/);
    }
  });

  it("says the same condition in the field and in what the seller says", () => {
    const words = { new: "New.", likeNew: "Like new.", good: "Good.", worn: "Well used." };
    // Plants are not "good" in words: they are healthy.
    for (const l of LISTINGS) expect(l.chat.condition.startsWith(words[l.condition]) || l.chat.condition.startsWith("Healthy"), l.id).toBe(true);
  });

  it("has a complete answer to every question of every listing", () => {
    for (const l of LISTINGS) {
      const context: AnswerContext = {
        chat: l.chat,
        cityId: l.cityId,
        status: "available",
        price: l.price,
        currency: l.currency,
        items: l.items,
        zone: l.zone,
        pickup: pickupLine({ from: "2027-01-20", to: "2027-01-25" }, "2027-01-10"),
      };
      const questions = suggestedQuestions(l.kind === "kit", l.chat.question);
      for (const status of ["available", "reserved"] as const) {
        const answers = [...questions.map((q) => answerTo(q.key, { ...context, status })), answerToFreeText(0, { ...context, status }), answerToFreeText(1, { ...context, status })];
        for (const answer of answers) {
          expect(answer, l.id).toBeTruthy();
          expect(answer, l.id).not.toMatch(/\{|\}|undefined|null/);
          expect(answer!.length, l.id).toBeLessThanOrEqual(500);
        }
      }
      expect(answerToFreeText(2, context)).toBeNull();
    }
  });

  it("is never imported by the app, directly or through shared/", () => {
    const code = (folder: string) =>
      readdirSync(folder, { recursive: true, encoding: "utf8" })
        .filter((file) => /\.tsx?$/.test(file) && !file.endsWith(".test.ts") && file !== "market/catalog.ts")
        .map((file) => `${folder}/${file}`);
    for (const file of [...code("src"), ...code("shared")]) {
      const itself = file.startsWith("shared/market/") ? /(market\/|"\.\/)catalog(\.json|\.ts)?"/ : /market\/catalog(\.json|\.ts)?"/;
      expect(readFileSync(file, "utf8"), file).not.toMatch(itself);
    }
  });
});
