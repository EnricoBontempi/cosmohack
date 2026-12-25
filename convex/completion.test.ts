import { describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { addMatch, addPerson, agree, getMatch, newTest, type Test } from "./test.helpers";

type Match = Awaited<ReturnType<typeof addMatch>>;

const confirm = (t: Test, token: string, missionId: Id<"missions">) => t.mutation(api.missions.confirmDone, { token, missionId });
const openMission = async (t: Test, match: Match) => (await getMatch(t, match.newcomer.token, match.matchId)).mission!.missionId;
const stamps = (t: Test) => t.run((ctx) => ctx.db.query("stamps").collect());
const passport = (t: Test, token: string) => t.query(api.passport.get, { token });

async function complete(t: Test, match: Match) {
  await agree(t, match);
  const missionId = await openMission(t, match);
  await confirm(t, match.newcomer.token, missionId);
  return await confirm(t, match.local.token, missionId);
}

describe("completion", () => {
  test("needs both confirmations", async () => {
    const t = newTest();
    const match = await addMatch(t);
    await agree(t, match);
    const missionId = await openMission(t, match);
    expect(await confirm(t, match.newcomer.token, missionId)).toEqual({ completed: false });
    expect(await confirm(t, match.newcomer.token, missionId)).toEqual({ completed: false });
    expect(await stamps(t)).toHaveLength(0);
    expect((await getMatch(t, match.local.token, match.matchId)).mission).toMatchObject({ iConfirmed: false, otherConfirmed: true });

    expect(await confirm(t, match.local.token, missionId)).toEqual({ completed: true });
    expect(await stamps(t)).toHaveLength(1);
    expect(await passport(t, match.local.token)).toMatchObject({ role: "local", guidedCount: 1, level: "Guide", nextLevelAt: 5, countries: ["IT"] });
    expect(await passport(t, match.newcomer.token)).toMatchObject({ role: "new", cityId: "milan", cities: ["milan"] });
    const view = await getMatch(t, match.newcomer.token, match.matchId);
    expect(view).toMatchObject({ chatOpen: true, mission: null, doneCount: 1, lastDone: { missionId } });
    expect(view.round).not.toBeNull();
    await expect(confirm(t, match.newcomer.token, missionId)).rejects.toThrow("MISSION_NOT_OPEN");
  });

  test("counts different people, not missions", async () => {
    const t = newTest();
    const match = await addMatch(t);
    await complete(t, match);
    await complete(t, match);
    expect(await passport(t, match.local.token)).toMatchObject({ guidedCount: 1 });
    await complete(t, await addMatch(t, undefined, match.local));
    expect(await passport(t, match.local.token)).toMatchObject({ guidedCount: 2 });
  });

  test("the same mission with another Local gives one stamp", async () => {
    const t = newTest();
    const newcomer = await addPerson(t);
    const first = await addMatch(t, newcomer);
    const second = await addMatch(t, newcomer);
    const firstKey = await agree(t, first);
    // Force the same mission on the second couple.
    for (const token of [second.newcomer.token, second.local.token]) {
      await t.mutation(api.matches.vote, { token, matchId: second.matchId, missionKey: firstKey, yes: true });
    }
    for (const match of [first, second]) {
      const missionId = await openMission(t, match);
      await confirm(t, match.newcomer.token, missionId);
      await confirm(t, match.local.token, missionId);
    }
    expect(await stamps(t)).toHaveLength(1);
  });

  test("a cancelled mission gives no stamp", async () => {
    const t = newTest();
    const match = await addMatch(t);
    await agree(t, match);
    await t.mutation(api.missions.cancel, { token: match.local.token, missionId: await openMission(t, match) });
    expect(await stamps(t)).toHaveLength(0);
    expect((await getMatch(t, match.local.token, match.matchId)).chatOpen).toBe(true);
  });
});

describe("compliments", () => {
  async function done(t: Test, match: Match) {
    await complete(t, match);
    return (await getMatch(t, match.newcomer.token, match.matchId)).lastDone!.missionId;
  }
  const give = (t: Test, token: string, missionId: Id<"missions">, kind = "laugh") => t.mutation(api.missions.compliment, { token, missionId, kind });
  const top = async (t: Test, token: string) => ((await passport(t, token)) as { topCompliments: string[] }).topCompliments;

  test("show up once three different people gave the same one", async () => {
    const t = newTest();
    const local = await addPerson(t, { stay: { role: "local" } });
    const first = await addMatch(t, undefined, local);
    // Three times from the same person counts as one.
    for (let i = 0; i < 3; i++) await give(t, first.newcomer.token, await done(t, first));
    for (let i = 0; i < 2; i++) {
      expect(await top(t, local.token)).toEqual([]);
      const match = await addMatch(t, undefined, local);
      await give(t, match.newcomer.token, await done(t, match));
    }
    expect(await top(t, local.token)).toEqual(["laugh"]);
  });

  test("are one per mission, after it is done, and never from a Local", async () => {
    const t = newTest();
    const match = await addMatch(t);
    await agree(t, match);
    const missionId = await openMission(t, match);
    await expect(give(t, match.newcomer.token, missionId)).rejects.toThrow("NOT_FOUND");
    await confirm(t, match.newcomer.token, missionId);
    await confirm(t, match.local.token, missionId);

    await expect(give(t, match.local.token, missionId)).rejects.toThrow("NOT_FOUND");
    await expect(give(t, match.newcomer.token, missionId, "rude")).rejects.toThrow("INVALID_INPUT");
    await give(t, match.newcomer.token, missionId, "taste");
    await give(t, match.newcomer.token, missionId, "laugh");
    const rows = await t.run((ctx) => ctx.db.query("compliments").collect());
    expect(rows.map((row) => row.kind)).toEqual(["taste"]);
  });
});
