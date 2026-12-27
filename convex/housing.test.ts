import { describe, expect, it } from "vitest";
import { api, internal } from "./_generated/api";
import { sampleSnapshots } from "../shared/housing/fixtures";
import { HOUSING_BATCH_MAX, HOUSING_SAVES_MAX } from "../shared/housing/limits";
import { importOffers } from "./model/housing/import";
import { hashToken } from "./model/session";
import { addPerson, newTest, newToken, type Test } from "./test.helpers";

const offers = (t: Test) => t.run((ctx) => ctx.db.query("housingOffers").collect());
const saves = (t: Test) => t.run((ctx) => ctx.db.query("savedHomes").collect());

async function demo(t: Test, worldId?: string) {
  const token = newToken();
  await t.mutation(api.demo.start, { token, role: "new", worldId });
  const me = (await t.query(api.profiles.me, { token }))!;
  return { token, me };
}

const keys = async (t: Test, token: string) => (await t.query(api.housing.saved, { token }))!.items.map((item) => item.groupKey);

describe("housing", () => {
  it("gives a demo world the four samples once, however many join", async () => {
    const t = newTest();
    const first = await demo(t);
    await demo(t, first.me.worldId!);
    expect(await offers(t)).toHaveLength(4);
    const { state, groups } = (await t.query(api.housing.list, { token: first.token }))!;
    expect(state).toBe("ok");
    expect(groups.map((g) => g.groupKey)).toEqual(["sample-a:A1", "sample-a:A2", "sample-b:B1", "sample-b:B2"]);
    expect(groups[0].offers[0]).toMatchObject({ badge: "Sample listing", openLabel: "Open sample source", url: "/housing/sample/sample-a/A1" });
    expect(groups[0].offers[0]).not.toHaveProperty("world");
  });

  it("updates on a second import and keeps the first time it was seen", async () => {
    const t = newTest();
    const { source, offers: snapshot } = sampleSnapshots()[0];
    await t.run((ctx) => importOffers(ctx, "w", source, snapshot, 1000));
    await t.run((ctx) => importOffers(ctx, "w", source, [{ ...snapshot[0], rentCents: 61_000 }], 2000));
    const rows = await offers(t);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ rentCents: 61_000, firstSeenAt: 1000, lastSeenAt: 2000 });
  });

  it("refuses a snapshot over the limit, as a whole", async () => {
    const t = newTest();
    const { source, offers: snapshot } = sampleSnapshots()[0];
    const many = Array.from({ length: HOUSING_BATCH_MAX + 1 }, (_, i) => ({ ...snapshot[0], externalId: `N${i}` }));
    await expect(t.run((ctx) => importOffers(ctx, "w", source, many, 1))).rejects.toThrow(/INVALID_INPUT/);
    expect(await offers(t)).toEqual([]);
  });

  it("saves once, keeps each person's saves apart and removes them", async () => {
    const t = newTest();
    const first = await demo(t);
    const friend = await demo(t, first.me.worldId!);
    const save = (token: string, saved: boolean) => t.mutation(api.housing.setSaved, { token, groupKey: "sample-a:A1", saved });
    await save(first.token, true);
    await save(first.token, true);
    expect(await keys(t, first.token)).toEqual(["sample-a:A1"]);
    expect(await keys(t, friend.token)).toEqual([]);
    await save(friend.token, false);
    expect(await saves(t)).toHaveLength(1);
    await save(first.token, false);
    await save(first.token, false);
    expect(await saves(t)).toEqual([]);
  });

  it("stops at thirty saves", async () => {
    const t = newTest();
    const { token, me } = await demo(t);
    const owner = await hashToken(token);
    await t.run(async (ctx) => {
      for (let i = 0; i < HOUSING_SAVES_MAX; i++) {
        await ctx.db.insert("savedHomes", { world: me.worldId!, owner, groupKey: `old-${i}` });
      }
    });
    await expect(t.mutation(api.housing.setSaved, { token, groupKey: "sample-a:A1", saved: true })).rejects.toThrow(/HOUSING_LIMIT/);
    await t.mutation(api.housing.setSaved, { token, groupKey: "old-0", saved: false });
    await t.mutation(api.housing.setSaved, { token, groupKey: "sample-a:A1", saved: true });
  });

  it("never crosses worlds, and the real world has no samples", async () => {
    const t = newTest();
    await demo(t);
    const real = await addPerson(t);
    expect(await t.query(api.housing.list, { token: real.token })).toEqual({ state: "off", groups: [], notices: [] });
    await expect(t.mutation(api.housing.setSaved, { token: real.token, groupKey: "sample-a:A1", saved: true })).rejects.toThrow(/NOT_FOUND/);
    expect(await t.query(api.housing.sample, { token: real.token, source: "sample-a", externalId: "A1" })).toBeNull();
  });

  const isola = {
    source: "milanhousing" as const, externalId: "7", cityId: "milan" as const, kind: "room" as const, zone: "Isola", rentCents: 50_000,
    costs: { condo: { type: "included" as const }, utilities: { type: "unknown" as const } }, photos: [], url: "https://milanhousing.it/en/milan/apartmentsrooms/1-p2-7",
  };
  const feed = (t: Test) => t.mutation(internal.housingSources.applySnapshot, { world: "real", source: "milanhousing", offers: [isola], takenAt: Date.now(), complete: true });

  it("needs no profile, and whoever makes one later keeps the saves", async () => {
    const t = newTest();
    const token = newToken();
    expect(await t.query(api.housing.open, {})).toBe(false);
    await feed(t);
    expect(await t.query(api.housing.open, {})).toBe(true);
    expect((await t.query(api.housing.list, { token }))!.groups).toHaveLength(1);
    await t.mutation(api.housing.setSaved, { token, groupKey: "milanhousing:7", saved: true });
    expect(await keys(t, token)).toEqual(["milanhousing:7"]);
    expect(await keys(t, newToken())).toEqual([]);
    expect(JSON.stringify(await saves(t))).not.toContain(token);

    // In Paris too: the homes are in Milan wherever you are.
    await addPerson(t, { profile: { tokenHash: await hashToken(token) }, stay: { cityId: "paris" } });
    expect(await keys(t, token)).toEqual(["milanhousing:7"]);
    await t.mutation(api.profiles.deleteMe, { token });
    expect(await saves(t)).toEqual([]);
  });

  it("forgets the saves of one person only", async () => {
    const t = newTest();
    await feed(t);
    const [mine, theirs] = [newToken(), newToken()];
    for (const token of [mine, theirs]) await t.mutation(api.housing.setSaved, { token, groupKey: "milanhousing:7", saved: true });
    await t.mutation(api.housing.forgetSaved, { token: mine });
    expect([await keys(t, mine), await keys(t, theirs)]).toEqual([[], ["milanhousing:7"]]);
  });

  it("rejects a bad key", async () => {
    const t = newTest();
    expect(await t.query(api.housing.list, { token: "nope" })).toBeNull();
    await expect(t.mutation(api.housing.setSaved, { token: "nope", groupKey: "sample-a:A1", saved: true })).rejects.toThrow(/INVALID_INPUT/);
  });
});
