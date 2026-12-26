import { describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import { sampleSnapshots } from "../shared/housing/fixtures";
import { HOUSING_BATCH_MAX, HOUSING_SAVES_MAX } from "../shared/housing/limits";
import { importOffers } from "./model/housing/import";
import { addPerson, newTest, newToken, type Test } from "./test.helpers";

const offers = (t: Test) => t.run((ctx) => ctx.db.query("housingOffers").collect());
const saves = (t: Test) => t.run((ctx) => ctx.db.query("housingSaves").collect());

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
    await t.run(async (ctx) => {
      for (let i = 0; i < HOUSING_SAVES_MAX; i++) {
        await ctx.db.insert("housingSaves", { world: me.worldId!, profileId: me.profileId, cityId: "milan", groupKey: `old-${i}` });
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
    expect(await t.query(api.housing.list, { token: real.token })).toEqual({ state: "unavailable", groups: [], notices: [] });
    await expect(t.mutation(api.housing.setSaved, { token: real.token, groupKey: "sample-a:A1", saved: true })).rejects.toThrow(/NOT_FOUND/);
    expect(await t.query(api.housing.sample, { token: real.token, source: "sample-a", externalId: "A1" })).toBeNull();
  });

  it("is for Milan only, and rejects a bad key", async () => {
    const t = newTest();
    const away = await addPerson(t, { stay: { cityId: "paris" } });
    expect((await t.query(api.housing.list, { token: away.token }))!.state).toBe("outside");
    await expect(t.mutation(api.housing.setSaved, { token: away.token, groupKey: "sample-a:A1", saved: true })).rejects.toThrow(/HOUSING_CITY/);
    expect(await t.query(api.housing.list, { token: newToken() })).toBeNull();
  });
});
