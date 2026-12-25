import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import { newTest, newToken } from "./test.helpers";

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
    expect((await messages()).at(-1)!.text).toBe("Today works. 6pm, outside the metro?");
    await t.mutation(api.messages.send, { token, matchId, text: "See you" });
    await wait();
    expect((await messages()).at(-1)).toMatchObject({ mine: false, text: "No umbrella? Brave." });

    await t.mutation(api.missions.confirmDone, { token, missionId: (await match()).mission!.missionId });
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
