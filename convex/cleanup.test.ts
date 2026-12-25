import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { addMatch, addPerson, agree, getMatch, newTest, type Test } from "./test.helpers";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const START = Date.UTC(2027, 0, 10);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
});
afterEach(() => {
  vi.useRealTimers();
});

async function sweepAt(t: Test, time: number) {
  vi.setSystemTime(time);
  await t.mutation(internal.cleanup.sweep, {});
}

const stored = (t: Test, matchId: Id<"matches">) => t.run(async (ctx) => (await ctx.db.get("matches", matchId))!);

describe("a match without a mission", () => {
  it("warns before 72 hours and closes after", async () => {
    const t = newTest();
    const match = await addMatch(t);
    await sweepAt(t, START + 47 * HOUR);
    expect((await getMatch(t, match.newcomer.token, match.matchId)).expiresSoon).toBe(false);
    await sweepAt(t, START + 71 * HOUR);
    expect((await getMatch(t, match.newcomer.token, match.matchId)).expiresSoon).toBe(true);

    await sweepAt(t, START + 73 * HOUR);
    expect(await t.query(api.matches.list, { token: match.newcomer.token })).toEqual([]);
    expect(await stored(t, match.matchId)).toMatchObject({ status: "closed", closedReason: "expired" });
  });

  it("never tells the phone when it expires", async () => {
    const t = newTest();
    const match = await addMatch(t);
    const answers = JSON.stringify([
      await getMatch(t, match.newcomer.token, match.matchId),
      await t.query(api.matches.list, { token: match.newcomer.token }),
    ]);
    expect(answers).not.toMatch(/expiresAt|remainingMs/);
  });

  it("waits exactly as long as one of the two has no free slot", async () => {
    const t = newTest();
    const busy = await addPerson(t);
    const waiting = await addMatch(t, busy);
    await sweepAt(t, START + 50 * HOUR);
    expect((await stored(t, waiting.matchId)).expiresSoon).toBe(true);

    const others = [];
    for (let i = 0; i < 3; i++) {
      const other = await addMatch(t, busy);
      await agree(t, other);
      others.push(other);
    }
    await sweepAt(t, START + 90 * HOUR);
    expect(await stored(t, waiting.matchId)).toMatchObject({ status: "active", expiresSoon: true, remainingMs: 22 * HOUR });

    await t.mutation(api.matches.unmatch, { token: busy.token, matchId: others[0].matchId });
    // The test server may nudge the clock by a millisecond.
    expect((await stored(t, waiting.matchId)).expiresAt).toBeCloseTo(START + 112 * HOUR, -1);
  });

  it("stops expiring for good once the first mission is locked", async () => {
    const t = newTest();
    const match = await addMatch(t);
    await agree(t, match);
    const { mission } = await getMatch(t, match.newcomer.token, match.matchId);
    await t.mutation(api.missions.cancel, { token: match.newcomer.token, missionId: mission!.missionId });
    await sweepAt(t, START + 100 * DAY);
    expect(await stored(t, match.matchId)).toMatchObject({ status: "active", expiresSoon: false });
  });
});

describe("a mission", () => {
  it("ends after 14 days without a stamp, even with a code on the screen", async () => {
    const t = newTest();
    const busy = await addPerson(t);
    const matches = [];
    for (let i = 0; i < 4; i++) matches.push(await addMatch(t, busy));
    await agree(t, matches[0]);
    vi.setSystemTime(START + HOUR);
    await agree(t, matches[1]);
    await agree(t, matches[2]);
    await agree(t, matches[3]); // no free slot: it waits

    const { mission } = await getMatch(t, busy.token, matches[0].matchId);
    await t.mutation(api.missions.showCode, { token: busy.token, missionId: mission!.missionId });
    await sweepAt(t, START + 14 * DAY + 60_000);

    expect(await t.run((ctx) => ctx.db.query("codes").collect())).toEqual([]);
    expect((await getMatch(t, busy.token, matches[0].matchId)).mission).toBeNull();
    expect((await getMatch(t, busy.token, matches[3].matchId)).mission).not.toBeNull();
    expect((await t.query(api.profiles.me, { token: busy.token }))!.openMissions).toBe(3);
    expect(await t.query(api.passport.get, { token: busy.token })).toMatchObject({ stamps: [] });
  });
});
