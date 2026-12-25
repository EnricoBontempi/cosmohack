import { describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import { addMatch, addPerson, agree, newTest, type Test } from "./test.helpers";

const today = new Date().toISOString().slice(0, 10);
type Ready = Awaited<ReturnType<typeof addPerson>>;

const cardsOf = async (t: Test, who: Ready) => (await t.query(api.discover.feed, { token: who.token, today }))!.cards.map((c) => c.profileId);
const seeProfile = (t: Test, who: Ready, other: Ready) => t.query(api.discover.profile, { token: who.token, profileId: other.profileId });
const matchesOf = async (t: Test, who: Ready) => (await t.query(api.matches.list, { token: who.token }))!;
const block = (t: Test, who: Ready, other: Ready) => t.mutation(api.safety.block, { token: who.token, profileId: other.profileId });
const report = (t: Test, who: Ready, other: Ready) =>
  t.mutation(api.safety.report, { token: who.token, profileId: other.profileId, reason: "rude" });

describe("block", () => {
  it("removes each of the two from the other's cards, profiles and matches, whoever blocks", async () => {
    for (const blocker of ["newcomer", "local"] as const) {
      const t = newTest();
      const match = await addMatch(t);
      const { newcomer, local } = match;
      const [a, b] = blocker === "newcomer" ? [newcomer, local] : [local, newcomer];
      await block(t, a, b);
      for (const [me, other] of [[a, b], [b, a]]) {
        expect(await cardsOf(t, me)).not.toContain(other.profileId);
        expect(await seeProfile(t, me, other)).toBeNull();
        expect(await matchesOf(t, me)).toEqual([]);
        expect(await t.query(api.matches.get, { token: me.token, matchId: match.matchId })).toBeNull();
      }
    }
  });

  it("is never what \"Undo last no\" takes back", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const skipped = await addPerson(t, { stay: { role: "local" } });
    const blocked = await addPerson(t, { stay: { role: "local" } });
    await t.mutation(api.discover.swipe, { token: me.token, profileId: skipped.profileId, yes: false });
    await block(t, me, blocked);
    expect(await t.mutation(api.discover.undoNo, { token: me.token })).toEqual({ profileId: skipped.profileId });
    expect(await t.mutation(api.discover.undoNo, { token: me.token })).toEqual({ profileId: null });
    await t.mutation(api.safety.unblock, { token: me.token, profileId: blocked.profileId });
    expect(await cardsOf(t, me)).toEqual([skipped.profileId]);
  });

  it("works before any swipe, and an unblock does not bring the card back", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const other = await addPerson(t, { stay: { role: "local" } });
    await block(t, me, other);
    expect(await cardsOf(t, me)).toEqual([]);
    expect(await cardsOf(t, other)).toEqual([]);
    expect(await t.query(api.safety.blocked, { token: me.token })).toEqual([{ profileId: other.profileId, nickname: "Test" }]);

    await t.mutation(api.safety.unblock, { token: me.token, profileId: other.profileId });
    expect(await t.query(api.safety.blocked, { token: me.token })).toEqual([]);
    expect(await cardsOf(t, me)).toEqual([]);
  });

  it("cancels the open mission and frees the slot of both", async () => {
    const t = newTest();
    const match = await addMatch(t);
    await agree(t, match);
    await block(t, match.local, match.newcomer);
    for (const who of [match.newcomer, match.local]) {
      expect((await t.query(api.profiles.me, { token: who.token }))!.openMissions).toBe(0);
    }
    const [mission] = await t.run((ctx) => ctx.db.query("missions").collect());
    expect(mission.status).toBe("cancelled");
  });

  it("refuses myself and people of another world", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const elsewhere = await addPerson(t, { profile: { world: "demo" }, stay: { role: "local" } });
    await expect(block(t, me, me)).rejects.toThrow("NOT_FOUND");
    await expect(block(t, me, elsewhere)).rejects.toThrow("NOT_FOUND");
  });
});

describe("report", () => {
  it("blocks, and counts the same person only once", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const other = await addPerson(t, { stay: { role: "local" } });
    for (let i = 0; i < 3; i++) await report(t, me, other);
    expect(await cardsOf(t, me)).toEqual([]);
    expect(await cardsOf(t, await addPerson(t))).toEqual([other.profileId]);
  });

  it("hides someone from everyone after three different people", async () => {
    const t = newTest();
    const other = await addPerson(t, { stay: { role: "local" } });
    for (let i = 0; i < 3; i++) await report(t, await addPerson(t), other);
    expect(await cardsOf(t, await addPerson(t))).toEqual([]);
  });

  it("accepts only the four reasons", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const other = await addPerson(t, { stay: { role: "local" } });
    await expect(t.mutation(api.safety.report, { token: me.token, profileId: other.profileId, reason: "boring" })).rejects.toThrow("INVALID_INPUT");
  });
});
