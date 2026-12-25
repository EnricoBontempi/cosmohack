import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ARRIVED, YOU_CHOOSE } from "../shared/demoScript";
import { PLACES, placesFor } from "../shared/feed";
import { distance } from "../shared/geo";
import { DEMO_WALK_STEP_MS } from "../shared/limits";
import { cityClock } from "../shared/meeting";
import { api } from "./_generated/api";
import { newTest, newToken } from "./test.helpers";

const HOUR = 60 * 60 * 1000;

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

async function play(role: "new" | "local") {
  const t = newTest();
  const token = newToken();
  await t.mutation(api.demo.start, { token, role });
  const feed = (await t.query(api.discover.feed, { token, today: new Date(Date.now()).toISOString().slice(0, 10) }))!;
  const { matchId } = await t.mutation(api.discover.swipe, { token, profileId: feed.cards[1].profileId, yes: true });
  const wait = () => t.finishAllScheduledFunctions(vi.runAllTimers);
  await wait();
  const match = async () => (await t.query(api.matches.get, { token, matchId: matchId! }))!;
  const messages = async () => (await t.query(api.messages.list, { token, matchId: matchId! }))!;
  return { t, token, matchId: matchId!, match, messages, wait };
}

async function lockByLiking({ t, token, matchId, match, wait }: Awaited<ReturnType<typeof play>>) {
  for (const key of (await match()).round!.cards) {
    const { result } = await t.mutation(api.matches.vote, { token, matchId, missionKey: key, yes: true });
    if (result === "locked") break;
  }
  await wait();
}

describe("demo characters", () => {
  test.each(["new", "local"] as const)("a %s gets from a match to a stamp, with an answer at every step", async (role) => {
    const game = await play(role);
    const { t, token, matchId, match, messages, wait } = game;
    await lockByLiking(game);
    expect((await match()).mission).not.toBeNull();
    expect((await messages()).map((m) => m.text)).toEqual(["It's a plan. I know exactly where."]);

    await t.mutation(api.messages.send, { token, matchId, text: "Today?" });
    await wait();
    expect((await messages()).at(-1)!.text).toBe("Today works. Put a time on the plan up there and I'll say yes.");
    await t.mutation(api.messages.send, { token, matchId, text: "See you" });
    await wait();
    expect((await messages()).at(-1)).toMatchObject({ mine: false, text: "No umbrella? Brave." });

    await t.mutation(api.missions.showCode, { token, missionId: (await match()).mission!.missionId });
    await wait();
    expect((await match()).doneCount).toBe(1);
    const passport = await t.query(api.passport.get, { token });
    if (role === "new") expect(passport).toMatchObject({ stamps: { length: 3 } });
    else expect(passport).toMatchObject({ guidedCount: 5, level: "Go-to guide" });
  });

  test("does not like the first card, so the first yes never decides alone", async () => {
    const { t, token, matchId, match } = await play("new");
    const [first, second] = (await match()).round!.cards;
    expect(await t.mutation(api.matches.vote, { token, matchId, missionKey: first, yes: true })).toEqual({ result: "saved" });
    expect(await t.mutation(api.matches.vote, { token, matchId, missionKey: second, yes: true })).toEqual({ result: "locked" });
  });

  test("says yes to a time and a place, then walks there", async () => {
    const game = await play("new");
    const { t, token, matchId, match, messages, wait } = game;
    await lockByLiking(game);
    const { missionId } = (await match()).mission!;
    const place = PLACES.milan[0];
    await t.mutation(api.missions.proposeMeeting, { token, missionId, at: Date.now() + 2 * HOUR, placeKey: place.key });
    vi.advanceTimersByTime(2000);
    await t.finishInProgressScheduledFunctions();
    expect((await match()).mission!.meeting).toMatchObject({ accepted: true, place: { name: place.name } });
    expect((await t.query(api.live.get, { token, matchId }))!.theirs).toBeNull();

    await t.mutation(api.demo.jumpToMeeting, { token, missionId });
    vi.advanceTimersByTime(1);
    await t.finishInProgressScheduledFunctions();
    const start = (await t.query(api.live.get, { token, matchId }))!.theirs!;
    expect(distance(start, place)).toBeGreaterThan(300);
    vi.advanceTimersByTime(DEMO_WALK_STEP_MS);
    await t.finishInProgressScheduledFunctions();
    expect(distance((await t.query(api.live.get, { token, matchId }))!.theirs!, place)).toBeLessThan(distance(start, place));
    await wait();
    expect((await messages()).filter((m) => m.text === ARRIVED)).toHaveLength(1);
    // The window is over: nobody's position stays.
    expect(await t.run((ctx) => ctx.db.query("positions").collect())).toEqual([]);
  });

  test("proposes a place when asked to choose", async () => {
    const game = await play("new");
    const { t, token, matchId, match, wait } = game;
    await lockByLiking(game);
    await t.mutation(api.messages.send, { token, matchId, text: YOU_CHOOSE });
    await wait();
    const { missionKey, meeting } = (await match()).mission!;
    expect(meeting).toMatchObject({ mine: false, accepted: false, version: 1 });
    expect(meeting!.place.key).toBe(placesFor("milan", missionKey)[0].key);
    expect(cityClock(meeting!.at, "Europe/Rome").time).toBe("18:00");
  });

  test("is always up for what was saved from the feed", async () => {
    const t = newTest();
    const token = newToken();
    await t.mutation(api.demo.start, { token, role: "new" });
    await t.mutation(api.wishes.add, { token, missionKey: "coffee" });
    const feed = (await t.query(api.discover.feed, { token, today: new Date(Date.now()).toISOString().slice(0, 10) }))!;
    const { matchId } = await t.mutation(api.discover.swipe, { token, profileId: feed.cards[1].profileId, yes: true });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const view = await t.query(api.matches.get, { token, matchId: matchId! });
    expect(view!.round!.cards.slice(0, 2)).toContain("coffee");
    expect(await t.mutation(api.matches.vote, { token, matchId: matchId!, missionKey: "coffee", yes: true })).toEqual({ result: "locked" });
  });

  test("accepts a proposal", async () => {
    const { t, token, matchId, match, wait } = await play("new");
    for (const key of (await match()).round!.cards) {
      await t.mutation(api.matches.vote, { token, matchId, missionKey: key, yes: false });
    }
    await wait();
    const { round } = await match();
    expect(round).toMatchObject({ phase: "proposal" });
    expect(await t.mutation(api.matches.answerProposal, { token, matchId, missionKey: round!.key!, accept: true })).toEqual({ result: "locked" });
  });

  test("leaves a closed match alone", async () => {
    const game = await play("new");
    const { t, token, matchId, messages, wait } = game;
    for (const key of (await game.match()).round!.cards) {
      const { result } = await t.mutation(api.matches.vote, { token, matchId, missionKey: key, yes: true });
      if (result === "locked") break;
    }
    await t.mutation(api.matches.unmatch, { token, matchId });
    await wait();
    expect(await t.run((ctx) => ctx.db.query("messages").collect())).toEqual([]);
    expect(await messages()).toBeNull();
  });
});
