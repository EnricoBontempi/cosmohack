import { afterEach, describe, expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { addMatch, addPerson, agree, getMatch, newTest, vote, type Test } from "./test.helpers";

afterEach(() => vi.useRealTimers());

const usage = async (t: Test, profileId: Id<"profiles">) =>
  (await t.run((ctx) => ctx.db.query("usage").withIndex("by_profile", (q) => q.eq("profileId", profileId)).unique()))!.openMissions;
const raw = async (t: Test, matchId: Id<"matches">) => (await t.run((ctx) => ctx.db.get("matches", matchId)))!;

/** An active match has a round or a mission, never both and never neither. */
async function checkRule(t: Test) {
  const matches = await t.run((ctx) => ctx.db.query("matches").collect());
  for (const m of matches.filter((x) => x.status === "active")) expect(Boolean(m.roundId) !== Boolean(m.missionId)).toBe(true);
}

/** A newcomer with three open missions and a fourth match still choosing. */
async function full(t: Test) {
  const newcomer = await addPerson(t);
  const open = [];
  for (let i = 0; i < 3; i++) {
    const match = await addMatch(t, newcomer);
    await agree(t, match);
    open.push(match);
  }
  return { newcomer, open, fourth: await addMatch(t, newcomer) };
}

const cancel = async (t: Test, match: Awaited<ReturnType<typeof addMatch>>) => {
  const { mission } = await getMatch(t, match.newcomer.token, match.matchId);
  await t.mutation(api.missions.cancel, { token: match.newcomer.token, missionId: mission!.missionId });
};

/** Both refuse every card, which opens a proposal. */
async function refuseAll(t: Test, match: Awaited<ReturnType<typeof addMatch>>, likedByLocal?: string) {
  const { cards } = (await getMatch(t, match.newcomer.token, match.matchId)).round!;
  for (const key of cards) {
    await vote(t, match.newcomer.token, match.matchId, key, false);
    await vote(t, match.local.token, match.matchId, key, key === likedByLocal);
  }
  return cards;
}

test("a double yes locks the mission and counts it for both", async () => {
  const t = newTest();
  const match = await addMatch(t);
  await checkRule(t);
  const key = await agree(t, match);
  const view = await getMatch(t, match.local.token, match.matchId);
  expect(view).toMatchObject({ mission: { missionKey: key }, round: null, chatOpen: true });
  expect(await usage(t, match.newcomer.profileId)).toBe(1);
  expect(await usage(t, match.local.profileId)).toBe(1);
  await checkRule(t);
});

describe("three open missions", () => {
  test("the fourth waits, and only the person at the limit is told", async () => {
    const t = newTest();
    const { newcomer, open, fourth } = await full(t);
    const key = (await getMatch(t, newcomer.token, fourth.matchId)).round!.cards[0];
    expect(await vote(t, fourth.local.token, fourth.matchId, key, true)).toEqual({ result: "saved" });
    expect(await vote(t, newcomer.token, fourth.matchId, key, true)).toEqual({ result: "yourLimit" });
    expect((await getMatch(t, newcomer.token, fourth.matchId)).round).toMatchObject({ phase: "yourLimit", key });
    const { cards } = (await getMatch(t, fourth.local.token, fourth.matchId)).round!;
    for (const card of cards) await vote(t, fourth.local.token, fourth.matchId, card, false);
    expect((await getMatch(t, fourth.local.token, fourth.matchId)).round).toMatchObject({ phase: "waiting", key: null });

    await cancel(t, open[0]);
    expect((await getMatch(t, newcomer.token, fourth.matchId)).mission).toMatchObject({ missionKey: key });
    expect(await usage(t, newcomer.profileId)).toBe(3);
    await checkRule(t);
  });

  test("waits for both people to have a free slot", async () => {
    const t = newTest();
    const a = await full(t);
    const local = a.fourth.local;
    const others = [];
    for (let i = 0; i < 3; i++) {
      const match = await addMatch(t, undefined, local);
      await agree(t, match);
      others.push(match);
    }
    await agree(t, a.fourth);
    await cancel(t, a.open[0]);
    expect((await getMatch(t, a.newcomer.token, a.fourth.matchId)).mission).toBeNull();
    await cancel(t, others[0]);
    expect((await getMatch(t, a.newcomer.token, a.fourth.matchId)).mission).not.toBeNull();
    await checkRule(t);
  });

  test("an accepted proposal looks unanswered to the person below the limit", async () => {
    const t = newTest();
    const { newcomer, fourth } = await full(t);
    await refuseAll(t, fourth);
    const key = (await getMatch(t, newcomer.token, fourth.matchId)).round!.key!;
    const accept = (token: string, accepted: boolean) =>
      t.mutation(api.matches.answerProposal, { token, matchId: fourth.matchId, missionKey: key, accept: accepted });
    await accept(fourth.local.token, true);
    expect(await accept(newcomer.token, true)).toEqual({ result: "yourLimit" });
    expect((await getMatch(t, fourth.local.token, fourth.matchId)).round).toMatchObject({ phase: "proposal", iAccepted: true, key });
    await accept(fourth.local.token, false);
    expect((await getMatch(t, newcomer.token, fourth.matchId)).round).toMatchObject({ phase: "proposal" });
  });

  test("pauses the 72 hours and resumes with the same time left", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-10T12:00:00Z"));
    const t = newTest();
    const newcomer = await addPerson(t);
    const waiting = await addMatch(t, newcomer);
    vi.advanceTimersByTime(10 * 3600_000);
    const open = [];
    for (let i = 0; i < 3; i++) {
      const match = await addMatch(t, newcomer);
      await agree(t, match);
      open.push(match);
    }
    expect(await raw(t, waiting.matchId)).toMatchObject({ remainingMs: 62 * 3600_000 });
    expect((await raw(t, waiting.matchId)).expiresAt).toBeUndefined();
    vi.advanceTimersByTime(100 * 3600_000);
    await cancel(t, open[0]);
    expect((await raw(t, waiting.matchId)).expiresAt).toBe(Date.now() + 62 * 3600_000);
  });
});

test("no agreement proposes the liked mission first, and Change goes round", async () => {
  const t = newTest();
  const match = await addMatch(t);
  const { cards } = (await getMatch(t, match.newcomer.token, match.matchId)).round!;
  await refuseAll(t, match, cards[3]);
  const view = async () => (await getMatch(t, match.newcomer.token, match.matchId)).round!;
  expect(await view()).toMatchObject({ phase: "proposal", key: cards[3], iAccepted: false });

  const change = (key: string) =>
    t.mutation(api.matches.answerProposal, { token: match.newcomer.token, matchId: match.matchId, missionKey: key, accept: false });
  const seen = [];
  for (let i = 0; i < cards.length; i++) {
    seen.push((await view()).key!);
    await change(seen[i]);
  }
  expect(new Set(seen).size).toBe(cards.length);
  expect((await view()).key).toBe(cards[3]);
  await expect(change(seen[1])).rejects.toThrow("STALE");
});

test("voting is checked", async () => {
  const t = newTest();
  const match = await addMatch(t);
  const stranger = await addPerson(t);
  const key = (await getMatch(t, match.newcomer.token, match.matchId)).round!.cards[0];
  await expect(vote(t, stranger.token, match.matchId, key, true)).rejects.toThrow("NOT_FOUND");
  expect(await t.query(api.matches.get, { token: stranger.token, matchId: match.matchId })).toBeNull();
  await expect(vote(t, match.newcomer.token, match.matchId, "shared-kitchen", true)).rejects.toThrow("INVALID_INPUT");
});

test("unmatch frees the slots and hides the match", async () => {
  const t = newTest();
  const match = await addMatch(t);
  await agree(t, match);
  await t.mutation(api.matches.unmatch, { token: match.local.token, matchId: match.matchId });
  expect(await usage(t, match.newcomer.profileId)).toBe(0);
  expect(await usage(t, match.local.profileId)).toBe(0);
  expect(await t.query(api.matches.list, { token: match.newcomer.token })).toEqual([]);
  expect(await t.query(api.matches.get, { token: match.newcomer.token, matchId: match.matchId })).toBeNull();
});
