import { describe, expect, test } from "vitest";
import { CITIES, LANGUAGES } from "./catalog";
import { COUNTRIES } from "./countries";
import { DEMO_BOTS, PORTRAITS, readyProfile, type DemoBot } from "./demoPeople";
import { validateIdentity, validatePrompts, validateStay } from "./validate";

const groups = CITIES.flatMap((city) =>
  (["local", "new"] as const).map((role) => [city.key, role, DEMO_BOTS.filter((b) => b.cityId === city.key && b.role === role)] as const),
);

test("every made-up person would pass the same checks as a real one, and is an adult", () => {
  for (const bot of DEMO_BOTS) {
    expect(validateIdentity({ ...bot, adult: true }), bot.demoId).toBeNull();
    expect(validatePrompts(bot.prompts), bot.demoId).toBeNull();
    const dates = bot.role === "new" ? { arriveMonth: "2027-01", leaveMonth: "2027-06" } : {};
    expect(validateStay({ cityId: bot.cityId, role: bot.role, university: "Other", topics: bot.topics, ...dates }), bot.demoId).toBeNull();
    expect(bot.languages.every((l) => LANGUAGES.includes(l)) && COUNTRIES.includes(bot.homeCountry), bot.demoId).toBe(true);
    expect(bot.age, bot.demoId).toBeGreaterThanOrEqual(21);
    expect(bot.role === "new" ? bot.homeUniversity : !bot.homeUniversity, bot.demoId).toBeTruthy();
  }
});

test("ids, sentences and photo scenes are all different", () => {
  expect(new Set(PORTRAITS.map((p) => p.demoId)).size).toBe(DEMO_BOTS.length + 2);
  expect(new Set(PORTRAITS.map((p) => p.scene)).size).toBe(PORTRAITS.length);
  const sentences = DEMO_BOTS.flatMap((b) => b.prompts.map((p) => `${p.key} ${p.text}`));
  expect(new Set(sentences).size).toBe(sentences.length);
});

test.each(groups)("%s %s: four women, four men, three non-binary people", (_city, _role, people) => {
  const count = (gender: string) => people.filter((p) => p.gender === gender).length;
  expect([count("woman"), count("man"), count("nonbinary")]).toEqual([4, 4, 3]);
});

test("newcomers come from another country, most locals from this one", () => {
  for (const [cityId, role, people] of groups) {
    const country = CITIES.find((c) => c.key === cityId)!.country;
    const fromHere = people.filter((p) => p.homeCountry === country).length;
    if (role === "new") expect(fromHere, cityId).toBe(0);
    else expect(fromHere, cityId).toBeGreaterThan(people.length / 2);
  }
});

describe("looks fit where people are from", () => {
  const NATURAL_BLOND = ["blond", "dark blond"];
  const blond = (p: DemoBot) => NATURAL_BLOND.includes(p.look.hair ?? "");
  const share = (people: DemoBot[]) => people.filter(blond).length / people.length;

  test("half or more of the Nordics are blond", () => {
    expect(share(DEMO_BOTS.filter((b) => ["DK", "SE", "NO", "FI", "IS"].includes(b.homeCountry)))).toBeGreaterThanOrEqual(0.5);
  });

  test("nobody from Africa, Asia or the Middle East is", () => {
    const places = ["MA", "EG", "TN", "KE", "GH", "NG", "SN", "IR", "LB", "SY", "JO", "TR", "IN", "CN", "TW", "JP", "KR", "PH"];
    expect(DEMO_BOTS.filter((b) => places.includes(b.homeCountry) && blond(b))).toEqual([]);
  });

  test("hair is missing only under a hijab", () => {
    for (const { look, demoId } of PORTRAITS) expect(look.hair === undefined, demoId).toBe(look.style === "hijab");
  });
});

test("the ready profiles work in every city, and the newcomer's home is another one of ours", () => {
  for (const city of CITIES) {
    for (const role of ["new", "local"] as const) {
      const me = readyProfile(role, city.key);
      expect(validateIdentity({ ...me, adult: true })).toBeNull();
      expect(validatePrompts(me.prompts)).toBeNull();
      expect(me.homeCity === city.name).toBe(role === "local");
    }
  }
});
