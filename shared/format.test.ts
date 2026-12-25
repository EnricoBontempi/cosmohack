import { expect, test } from "vitest";
import { costLabel, cityFromHomeCity, flag, guideLine, headline, passportLine } from "./format";

test("flag", () => expect(flag("IT")).toBe("🇮🇹"));

test("home city matching ignores case and accents", () => {
  expect(cityFromHomeCity(" MILÁNO ")).toBe("milan");
  expect(cityFromHomeCity("København")).toBe("copenhagen");
  expect(cityFromHomeCity("Bari")).toBeNull();
});

test("headline", () => {
  const base = { cityId: "madrid", homeCountry: "IT", leaveMonth: null };
  expect(headline({ ...base, role: "new", homeCity: "Milan", leaveMonth: "2027-06" })).toBe("from Milan 🇮🇹, in Madrid until June");
  expect(headline({ ...base, role: "local", homeCity: "Madrid" })).toBe("Madrid local");
  expect(headline({ ...base, role: "local", homeCity: "Seville" })).toBe("Madrid local, from Seville");
});

test("guide line never shows a zero", () => {
  expect(guideLine(0)).toBe("First-timer · Be the first");
  expect(guideLine(1)).toBe("Guide · Showed 1 person around");
  expect(guideLine(10)).toBe("Local legend · Showed 10 people around");
});

test("passport line", () => {
  expect(passportLine(0)).toBe("Be the first to show someone around.");
  expect(passportLine(1)).toBe("You showed 1 person around");
  expect(passportLine(4)).toBe("You showed 4 people around");
});

test("the price of a mission has no currency, because it is shown from Milan to Tokyo", () => {
  expect(["Free", "€", "€€"].map((cost) => costLabel(cost))).toEqual(["Free", "Cheap", "Mid-price"]);
});
