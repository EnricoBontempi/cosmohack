import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "./_generated/api";
import type { Id, TableNames } from "./_generated/dataModel";
import schema from "./schema";
import { addMatch, addPerson, agree, getMatch, meet, newTest, newToken, type Test } from "./test.helpers";

const HOUR = 60 * 60 * 1000;

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

const finish = (t: Test) => t.finishAllScheduledFunctions(vi.runAllTimers);
const tables = Object.keys(schema.tables) as TableNames[];
const everything = (t: Test) =>
  t.run(async (ctx) => Object.fromEntries(await Promise.all(tables.map(async (name) => [name, await ctx.db.query(name).collect()] as const))));
const storeFile = (t: Test) => t.run((ctx) => ctx.storage.store(new Blob(["photo"], { type: "image/jpeg" })));
const fileExists = (t: Test, id: Id<"_storage">) => t.run(async (ctx) => (await ctx.db.system.get("_storage", id)) !== null);

describe("delete everything", () => {
  it("leaves no trace of the person, while the other keeps the stamp and the number", async () => {
    const t = newTest();
    const match = await addMatch(t);
    const { newcomer, local } = match;
    const storageId = await storeFile(t);
    await t.mutation(api.profiles.setPhotos, { token: newcomer.token, photos: [{ storageId }] });
    await agree(t, match);
    const { mission } = await getMatch(t, newcomer.token, match.matchId);
    await meet(t, match, mission!.missionId);
    await agree(t, match);
    await t.mutation(api.messages.send, { token: newcomer.token, matchId: match.matchId, text: "hello" });
    // Everything a meeting leaves behind: the plan, a code on the screen and a position.
    const next = (await getMatch(t, newcomer.token, match.matchId)).mission!.missionId;
    await t.mutation(api.missions.proposeMeeting, { token: newcomer.token, missionId: next, at: Date.now() + 5 * 60_000, placeName: "Main gate" });
    await t.mutation(api.missions.acceptMeeting, { token: local.token, missionId: next, version: 1 });
    await t.mutation(api.missions.showCode, { token: newcomer.token, missionId: next });
    await t.mutation(api.live.share, { token: newcomer.token, missionId: next, lat: 45.46, lng: 9.19 });
    await t.mutation(api.wishes.add, { token: newcomer.token, missionKey: "coffee" });
    await t.mutation(api.profiles.setStudentBadge, { token: newcomer.token, on: true });
    const other = await addPerson(t, { stay: { role: "local" } });
    await t.mutation(api.safety.report, { token: newcomer.token, profileId: other.profileId, reason: "fake" });

    await t.mutation(api.profiles.deleteMe, { token: newcomer.token });
    await finish(t);

    const { guided, ...rest } = await everything(t);
    expect([rest.missions, rest.codes, rest.positions]).toEqual([[], [], []]);
    expect(JSON.stringify(rest)).not.toContain(newcomer.profileId);
    expect(guided).toHaveLength(1);
    expect(await fileExists(t, storageId)).toBe(false);
    expect(await t.query(api.passport.get, { token: local.token })).toMatchObject({ guidedCount: 1 });
    expect((await t.query(api.profiles.me, { token: local.token }))!.openMissions).toBe(0);
    expect(await t.query(api.profiles.me, { token: newcomer.token })).toBeNull();

    // The other way round: the newcomer's stamp survives the Local.
    const second = await addMatch(t);
    await agree(t, second);
    const open = await getMatch(t, second.newcomer.token, second.matchId);
    await meet(t, second, open.mission!.missionId);
    await t.mutation(api.profiles.deleteMe, { token: second.local.token });
    await finish(t);
    expect(await t.query(api.passport.get, { token: second.newcomer.token })).toMatchObject({ stamps: [{}] });
  });

  it("purges more rows than fit in one batch", async () => {
    const t = newTest();
    const match = await addMatch(t);
    await agree(t, match);
    await t.run(async (ctx) => {
      for (let i = 0; i < 250; i++) {
        await ctx.db.insert("messages", { world: "real", matchId: match.matchId, from: match.local.profileId, text: "x" });
      }
    });
    await t.mutation(api.profiles.deleteMe, { token: match.local.token });
    await finish(t);
    const { messages, matches } = await everything(t);
    expect([messages, matches]).toEqual([[], []]);
  });
});

describe("old demo worlds", () => {
  it("disappear whole after a day, leaving younger ones and the real world alone", async () => {
    const t = newTest();
    const start = async () => {
      const token = newToken();
      await t.mutation(api.demo.start, { token, role: "new" });
      return (await t.query(api.profiles.me, { token }))!.worldId!;
    };
    vi.setSystemTime(Date.UTC(2027, 0, 10));
    const old = await start();
    vi.advanceTimersByTime(2 * HOUR);
    const young = await start();
    const real = await addPerson(t);
    const storageId = await storeFile(t);
    await t.run(async (ctx) => {
      const bot = (await ctx.db.query("profiles").withIndex("by_world", (q) => q.eq("world", old)).first())!;
      await ctx.db.patch("profiles", bot._id, { photos: [{ storageId }] });
    });
    vi.setSystemTime(Date.UTC(2027, 0, 11, 1)); // 25 hours and 23 hours later

    await t.mutation(internal.cleanup.oldWorlds, {});
    await finish(t);

    const rows = await everything(t);
    expect(rows.worlds.map((w) => w._id)).toEqual([young]);
    const text = JSON.stringify(rows);
    expect(text).not.toContain(old);
    expect(text).toContain(young);
    expect(text).toContain(real.profileId);
    expect(await fileExists(t, storageId)).toBe(false);
  });

  it("removes the saved homes of one person and, with the world, the sample listings", async () => {
    const t = newTest();
    const [first, second] = [newToken(), newToken()];
    await t.mutation(api.demo.start, { token: first, role: "new" });
    const { worldId } = (await t.query(api.profiles.me, { token: first }))!;
    await t.mutation(api.demo.start, { token: second, role: "new", worldId: worldId! });
    for (const token of [first, second]) await t.mutation(api.housing.setSaved, { token, groupKey: "sample-a:A1", saved: true });

    await t.mutation(api.profiles.deleteMe, { token: first });
    await finish(t);
    expect((await everything(t)).housingSaves).toHaveLength(1);
    expect((await everything(t)).housingOffers).toHaveLength(4);

    vi.advanceTimersByTime(25 * HOUR);
    await t.mutation(internal.cleanup.oldWorlds, {});
    await finish(t);
    const { housingSaves, housingOffers } = await everything(t);
    expect([housingSaves, housingOffers]).toEqual([[], []]);
  });
});
