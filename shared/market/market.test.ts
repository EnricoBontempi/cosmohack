import { describe, expect, it } from "vitest";
import { CITIES, type CityId } from "../catalog.ts";
import { cityClock } from "../meeting.ts";
import { cleanText, isPrice, validateKit, validateListing } from "../validate.ts";
import { currencyOf, formatPrice, formatPriceWithCode, parsePrice } from "./money.ts";
import { checkPickup, expiryOf, isDay, pickupLine, shortPickupLine } from "./pickup.ts";
import { askLine, questionOf, suggestedQuestions, thanksLine } from "./script.ts";
import { changeLine } from "./texts.ts";
import { ELSEWHERE, ZONES, zonePhrase } from "./zones.ts";

const today = "2027-01-10";

describe("the words of a pick-up", () => {
  it.each([
    [{ from: "2027-01-10" }, "Pick up any time"],
    [{ from: "2027-01-02" }, "Pick up any time"],
    [{ from: "2027-01-10", to: "2027-01-25" }, "Pick up until 25 Jan"],
    [{ from: "2027-01-20" }, "Pick up from 20 Jan"],
    [{ from: "2027-01-20", to: "2027-01-25" }, "Pick up 20–25 Jan"],
    [{ from: "2027-01-30", to: "2027-02-02" }, "Pick up 30 Jan–2 Feb"],
    [{ from: "2027-01-20", to: "2027-01-20" }, "Pick up on 20 Jan"],
    [{ from: "2028-01-20", to: "2028-01-25" }, "Pick up 20–25 Jan 2028"],
    [{ from: "2027-12-30", to: "2028-01-02" }, "Pick up 30 Dec–2 Jan 2028"],
  ])("%o reads %s", (pickup, line) => expect(pickupLine(pickup, today)).toBe(line));

  it("can drop its first words", () => {
    expect(shortPickupLine({ from: "2027-01-01" }, today)).toBe("Any time");
    expect(shortPickupLine({ from: "2027-01-20", to: "2027-01-25" }, today)).toBe("20–25 Jan");
  });
});

describe("the days of a pick-up", () => {
  it("must exist, run forwards and stay within six months", () => {
    expect(isDay("2027-02-28")).toBe(true);
    for (const wrong of ["2027-02-30", "2027-13-01", "tomorrow", ""]) expect(isDay(wrong), wrong).toBe(false);
    expect(checkPickup({ from: "2027-01-01" }, today)).toEqual({ from: today });
    expect(checkPickup({ from: today, to: "2027-07-09" }, today)).toEqual({ from: today, to: "2027-07-09" });
    for (const wrong of [
      { from: today, to: "2027-01-09" },
      { from: "2027-01-20", to: "2027-01-19" },
      { from: today, to: "2027-07-10" },
      { from: "2027-08-01" },
      { from: "2027-02-30" },
    ]) {
      expect(checkPickup(wrong, today), JSON.stringify(wrong)).toBeNull();
    }
  });

  // Ahead of UTC, behind it, and the nights when clocks change.
  it.each([
    ["Asia/Tokyo", "2027-01-31", "2027-01-31T15:00:00.000Z"],
    ["America/New_York", "2027-12-31", "2028-01-01T05:00:00.000Z"],
    ["Europe/Rome", "2027-03-27", "2027-03-27T23:00:00.000Z"],
    ["Europe/Rome", "2027-03-28", "2027-03-28T22:00:00.000Z"],
    ["Europe/Rome", "2027-10-31", "2027-10-31T23:00:00.000Z"],
  ])("ends at midnight in %s after %s", (zone, to, instant) => {
    const at = expiryOf({ from: to, to }, 0, zone);
    expect(new Date(at).toISOString()).toBe(instant);
    expect(cityClock(at - 1, zone).day).toBe(to);
    expect(cityClock(at, zone).time).toBe("00:00");
  });

  it("without an end lasts 30 days", () => expect(expiryOf({ from: today }, 1000, "Europe/Rome")).toBe(1000 + 30 * 24 * 60 * 60 * 1000));
});

describe("money", () => {
  it("accepts whole numbers from 1 to the maximum of the currency", () => {
    for (const city of CITIES) {
      const { max } = currencyOf(city.key);
      expect(isPrice(1, city.key) && isPrice(max, city.key)).toBe(true);
      for (const wrong of [0, -1, 1.5, Number.NaN, Infinity, max + 1]) expect(isPrice(wrong, city.key), `${city.key} ${wrong}`).toBe(false);
    }
  });

  it("reads digits only", () => {
    expect(parsePrice("12")).toBe(12);
    for (const wrong of ["12,50", "12.5", "-3", "1e3", " 4", ""]) expect(parsePrice(wrong), wrong).toBeNull();
  });

  it.each([
    ["milan", "€25", "EUR", 25],
    ["copenhagen", "150 kr", "DKK", 150],
    ["newyork", "$25", "USD", 25],
    ["tokyo", "¥80,000", "JPY", 80_000],
    ["bangkok", "฿300", "THB", 300],
    ["mumbai", "₹1,000", "INR", 1000],
  ] as [CityId, string, string, number][])("writes the currency of %s as %s", (city, text, code, amount) => {
    const currency = currencyOf(city);
    expect(currency.code).toBe(code);
    expect(formatPrice(amount, currency.code)).toBe(text);
    expect(formatPriceWithCode(amount, currency.code)).toBe(`${text} · ${code}`);
    expect(formatPrice(null, currency.code)).toBe("Free");
  });
});

describe("the form", () => {
  const good = { title: "Desk lamp", category: "home", condition: "good", items: [], description: "A lamp that works well.", price: 10, zone: "Piola" };

  it("names the first wrong field", () => {
    expect(validateListing(good, "milan")).toBeNull();
    const wrong = [
      [{ title: "ab" }, "title"],
      [{ title: "x".repeat(61) }, "title"],
      [{ category: "cars" }, "category"],
      [{ condition: "broken" }, "condition"],
      [{ items: ["one"] }, "items"],
      [{ items: ["a", "bb"] }, "items"],
      [{ description: "short" }, "description"],
      [{ price: 0 }, "price"],
      [{ zone: "Via Roma 1" }, "zone"],
    ] as const;
    for (const [change, field] of wrong) expect(validateListing({ ...good, ...change, items: [..."items" in change ? change.items : []] }, "milan"), field).toBe(field);
    expect(validateListing({ ...good, zone: ELSEWHERE, price: null }, "milan")).toBeNull();
    expect(validateKit(Array(13).fill("cup"))).toBe("items");
  });

  it("trims and keeps one empty line at most", () => expect(cleanText("  a  \n\n\n\nb \n")).toBe("a\n\nb"));
  it("has eight zones per city", () => expect(Object.values(ZONES).every((zones) => zones.length === 8)).toBe(true));
  it("says where", () => {
    expect(zonePhrase("Piola", "Milan")).toBe("around Piola");
    expect(zonePhrase(ELSEWHERE, "Milan")).toBe("in Milan");
  });
});

describe("the sentences", () => {
  it("offers the right questions", () => {
    expect(suggestedQuestions(false).map((q) => q.key)).toEqual(["available", "condition", "pickup", "zone", "reason"]);
    expect(suggestedQuestions(true, "Does it fold?").map((q) => q.key)).toContain("included");
    expect(questionOf("Does it fold?", "Does it fold?")).toBe("special");
    expect(questionOf("Is it still available?")).toBe("available");
    expect(questionOf("is it still available")).toBeNull();
  });

  it("writes every request without a gap", () => {
    for (const gift of [true, false]) {
      for (const kit of [true, false]) {
        for (const zone of ["Piola", ELSEWHERE]) {
          for (const step of [0, 1, 2] as const) {
            const line = askLine(step, { name: "Ann", category: "bikes", condition: "good", gift, kit, zone }, 7);
            expect(line).not.toMatch(/\{|\}|undefined|price|€/);
          }
        }
      }
    }
    expect(thanksLine("removed")).toBeNull();
    expect(thanksLine("sold")).toContain("new home");
  });

  it("tells a chat what changed", () => {
    expect(changeLine({ type: "price", from: 25, to: null }, "EUR", today)).toBe("Price changed from €25 to Free");
    expect(changeLine({ type: "title", from: "A", to: "B" }, "EUR", today)).toBe("Title changed from “A” to “B”");
    expect(changeLine({ type: "pickup", from: "2027-01-20", to: "2027-01-25" }, "EUR", today)).toBe("New pick-up: 20–25 Jan");
    expect(changeLine({ type: "status", to: "sold" }, "EUR", today)).toBe("Marked as sold");
  });
});
