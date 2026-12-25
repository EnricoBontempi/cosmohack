import { afterEach, describe, expect, test, vi } from "vitest";
import { DEMO_BOTS } from "../shared/demoPeople";
import { CITIES } from "../shared/catalog";
import { api } from "./_generated/api";
import { addPerson, newTest, newToken, type PersonOverrides, type Test } from "./test.helpers";

afterEach(() => vi.useRealTimers());

const today = () => new Date(Date.now()).toISOString().slice(0, 10);
const feed = async (t: Test, token: string, boost?: string) => (await t.query(api.discover.feed, { token, today: today(), boost }))!;
const ids = async (t: Test, token: string) => (await feed(t, token)).cards.map((c) => c.profileId);
const local = (t: Test, over: PersonOverrides = {}) => addPerson(t, { ...over, stay: { role: "local", ...over.stay } });
const open = { showMe: "everyone", showMeTo: "everyone", languages: [], topics: [] } as const;
const filters = (over: object) => ({ ...open, languages: [], topics: [], ...over });

describe("feed", () => {
  test("leaves out everyone who does not fit, one reason at a time", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const good = await local(t);
    await addPerson(t); // same role
    await local(t, { stay: { cityId: "madrid" } });
    await local(t, { stay: { active: false } });
    await local(t, { profile: { world: "demo" } });
    await local(t, { profile: { paused: true } });
    await local(t, { profile: { hidden: true } });
    await local(t, { profile: { photos: [] } });
    const swiped = await local(t);
    const blocked = await local(t);
    const blocker = await local(t);
    await t.mutation(api.discover.swipe, { token: me.token, profileId: swiped.profileId, yes: false });
    await t.run(async (ctx) => {
      await ctx.db.insert("blocks", { world: "real", from: me.profileId, to: blocked.profileId });
      await ctx.db.insert("blocks", { world: "real", from: blocker.profileId, to: me.profileId });
    });

    expect(await ids(t, me.token)).toEqual([good.profileId]);
    expect(await t.query(api.discover.profile, { token: me.token, profileId: blocker.profileId })).toBeNull();
  });

  test("applies filters both ways and counts only mine as hidden", async () => {
    const t = newTest();
    const me = await addPerson(t, { profile: { gender: "woman", filters: filters({ showMe: "women" }) } });
    await local(t, { profile: { gender: "man" } });
    const woman = await local(t, { profile: { gender: "woman" } });
    await local(t, { profile: { gender: "woman", filters: filters({ showMe: "men" }) } });

    const result = await feed(t, me.token);
    expect(result.cards.map((c) => c.profileId)).toEqual([woman.profileId]);
    expect(result.hiddenByMyFilters).toBe(1);
  });

  test("never returns the score or seenCount", async () => {
    const t = newTest();
    const me = await addPerson(t);
    await local(t);
    const text = JSON.stringify(await feed(t, me.token));
    for (const word of ["seenCount", "score", "hidden\"", "tokenHash"]) expect(text).not.toContain(word);
  });

  test("moves up people seen less, and the guide level does not matter", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const popular = await local(t, { stay: { seenCount: 9, guidedCount: 50 } });
    const quiet = await local(t, { stay: { seenCount: 0 } });
    await local(t, { stay: { seenCount: 1 } });
    const order = await ids(t, me.token);
    expect(order[0]).toBe(quiet.profileId);
    expect(order.at(-1)).toBe(popular.profileId);
  });

  test("puts the asked topic first", async () => {
    const t = newTest();
    const me = await addPerson(t);
    await local(t);
    const sporty = await local(t, { stay: { topics: ["sport"] } });
    expect((await feed(t, me.token, "sport")).cards[0].profileId).toBe(sporty.profileId);
  });

  test("returns null without a profile", async () => {
    expect(await newTest().query(api.discover.feed, { token: newToken(), today: today() })).toBeNull();
  });

  const demos = CITIES.flatMap((city) => (["new", "local"] as const).map((role) => [city.key, role] as const));

  test.each(demos)("in the %s demo a %s first sees someone shy, then four who like them", async (cityId, role) => {
    const t = newTest();
    const token = newToken();
    await t.mutation(api.demo.start, { token, role, cityId });
    const cards = (await feed(t, token)).cards.slice(0, 5);
    const replies = cards.map((card) => DEMO_BOTS.find((b) => b.nickname === card.nickname && b.cityId === cityId && b.role !== role)!.reply);
    expect(replies).toEqual(["shy", "likes", "likes", "likes", "likes"]);
  });

  test.each(demos)("in the %s demo a %s has people to see with every gender filter, and only those", async (cityId, role) => {
    const t = newTest();
    const token = newToken();
    await t.mutation(api.demo.start, { token, role, cityId });
    for (const [showMe, gender, count] of [["women", "woman", 4], ["men", "man", 4], ["nonbinary", "nonbinary", 3]] as const) {
      await t.mutation(api.profiles.setFilters, { token, filters: { showMe, showMeTo: "everyone", languages: [], topics: [] } });
      const { cards, hiddenByMyFilters } = await feed(t, token);
      expect(cards).toHaveLength(count);
      expect(hiddenByMyFilters).toBe(11 - count);
      for (const card of cards) {
        expect(DEMO_BOTS.find((b) => b.nickname === card.nickname && b.cityId === cityId && b.role !== role)!.gender).toBe(gender);
      }
    }
  });
});

describe("seeSkipped", () => {
  test("brings back who I skipped, but not a yes, a block or someone my filters hide", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const [skipped, liked, blocked, hidden] = [
      await local(t),
      await local(t),
      await local(t),
      await local(t, { profile: { gender: "man" } }),
    ];
    const swipe = (profileId: typeof me.profileId, yes: boolean) => t.mutation(api.discover.swipe, { token: me.token, profileId, yes });
    for (const person of [skipped, blocked, hidden]) await swipe(person.profileId, false);
    await swipe(liked.profileId, true);
    await t.mutation(api.safety.block, { token: me.token, profileId: blocked.profileId });
    await t.mutation(api.safety.unblock, { token: me.token, profileId: blocked.profileId });
    await t.mutation(api.profiles.setFilters, { token: me.token, filters: { showMe: "women", showMeTo: "everyone", languages: [], topics: [] } });

    expect(await feed(t, me.token)).toMatchObject({ cards: [], skipped: 1 });
    await t.mutation(api.discover.seeSkipped, { token: me.token });
    expect(await ids(t, me.token)).toEqual([skipped.profileId]);
    expect((await feed(t, me.token)).skipped).toBe(0);
  });
});

describe("swipe", () => {
  const swipe = (t: Test, token: string, profileId: Awaited<ReturnType<typeof local>>["profileId"], yes: boolean) =>
    t.mutation(api.discover.swipe, { token, profileId, yes });

  test("15 yes a day, unlimited no, and it starts again tomorrow", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-10T12:00:00Z"));
    const t = newTest();
    const me = await addPerson(t);
    const locals = [];
    for (let i = 0; i < 18; i++) locals.push(await local(t));
    for (let i = 0; i < 15; i++) await swipe(t, me.token, locals[i].profileId, true);
    expect((await feed(t, me.token)).yesLeft).toBe(0);
    await expect(swipe(t, me.token, locals[15].profileId, true)).rejects.toThrow("YES_LIMIT");
    await swipe(t, me.token, locals[16].profileId, false);
    vi.setSystemTime(new Date("2027-01-11T00:00:01Z"));
    await swipe(t, me.token, locals[15].profileId, true);
    expect((await feed(t, me.token)).yesLeft).toBe(14);
  });

  test("undo removes only the last no", async () => {
    vi.useFakeTimers();
    const t = newTest();
    const me = await addPerson(t);
    const first = await local(t);
    const second = await local(t);
    await swipe(t, me.token, first.profileId, false);
    vi.advanceTimersByTime(1000);
    await swipe(t, me.token, second.profileId, false);
    expect(await t.mutation(api.discover.undoNo, { token: me.token })).toEqual({ profileId: second.profileId });
    expect(await ids(t, me.token)).toEqual([second.profileId]);
  });

  test("two yes make exactly one match, even when repeated", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const you = await local(t);
    expect(await swipe(t, me.token, you.profileId, true)).toEqual({ matchId: null });
    const { matchId } = await swipe(t, you.token, me.profileId, true);
    expect(matchId).not.toBeNull();
    expect(await swipe(t, me.token, you.profileId, true)).toEqual({ matchId });
    expect(await swipe(t, you.token, me.profileId, true)).toEqual({ matchId });
    expect(await t.run((ctx) => ctx.db.query("matches").collect())).toHaveLength(1);
  });

  test("an unanswered yes and a yes to someone who said no look the same", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const undecided = await local(t);
    const saidNo = await local(t);
    await swipe(t, saidNo.token, me.profileId, false);
    expect(await swipe(t, me.token, undecided.profileId, true)).toEqual(await swipe(t, me.token, saidNo.profileId, true));
  });

  test("needs a photo and a person I can meet", async () => {
    const t = newTest();
    const bare = await addPerson(t, { profile: { photos: [] } });
    const me = await addPerson(t);
    const you = await local(t);
    const paused = await local(t, { profile: { paused: true } });
    await expect(swipe(t, bare.token, you.profileId, true)).rejects.toThrow("PROFILE_INCOMPLETE");
    await expect(swipe(t, me.token, paused.profileId, true)).rejects.toThrow("NOT_AVAILABLE");
    await expect(swipe(t, me.token, me.profileId, true)).rejects.toThrow("NOT_AVAILABLE");
  });
});
