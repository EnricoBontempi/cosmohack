import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "./_generated/api";
import { sampleSnapshots } from "../shared/housing/fixtures";
import { HOUSING_BATCH_MAX, HOUSING_STALE_MS } from "../shared/housing/limits";
import { samplePath } from "../shared/housing/sources";
import type { Offer, SourceId } from "../shared/housing/types";
import { addPerson, newTest, type Test } from "./test.helpers";

beforeEach(() => {
  vi.useFakeTimers({ now: Date.UTC(2027, 0, 10) });
});
afterEach(() => {
  vi.useRealTimers();
});

const [{ offers: fromA }, { offers: fromB }] = sampleSnapshots();

/** A made-up offer of a source, based on a sample. */
function offer(source: SourceId, externalId: string, change: Partial<Offer> = {}): Offer {
  return { ...fromA[0], source, externalId, url: samplePath(source, externalId), ...change };
}

async function setup() {
  const t = newTest();
  const person = await addPerson(t);
  const read = async () => (await t.query(api.housing.list, { token: person.token }))!;
  const saved = async () => (await t.query(api.housing.saved, { token: person.token }))!.items;
  const save = (groupKey: string, value = true) => t.mutation(api.housing.setSaved, { token: person.token, groupKey, saved: value });
  return { t, read, saved, save };
}

type Extra = { complete?: boolean; confirmedEmpty?: boolean; takenAt?: number };

const apply = (t: Test, source: SourceId, offers: Offer[], extra: Extra = {}) =>
  t.mutation(internal.housingSources.applySnapshot, { world: "real", source, offers, takenAt: Date.now(), complete: true, ...extra });

const sweep = (t: Test) => t.mutation(internal.housingSources.sweep, {});
const rows = (t: Test) => t.run((ctx) => ctx.db.query("housingOffers").collect());
const ids = (groups: { offers: { externalId: string }[] }[]) => groups.map((group) => group.offers.map((o) => o.externalId));

describe("identity", () => {
  it("keeps two rooms at one address apart", async () => {
    const { t, read } = await setup();
    await apply(t, "sample-a", [offer("sample-a", "R1"), offer("sample-a", "R2")]);
    await apply(t, "sample-b", [offer("sample-b", "R3")]);
    expect((await read()).groups).toHaveLength(3);
  });

  it("does not join a room and an apartment with the same reference", async () => {
    const { t, read } = await setup();
    await apply(t, "sample-a", [offer("sample-a", "R1", { unitRef: "u1" })]);
    await apply(t, "sample-b", [offer("sample-b", "R2", { unitRef: "u1", kind: "apartment" })]);
    expect((await read()).groups).toHaveLength(2);
  });

  it("joins two saved homes into one, counted and removed once", async () => {
    const { t, read, saved, save } = await setup();
    await apply(t, "sample-a", [offer("sample-a", "A", { rentCents: 60_000 })]);
    vi.advanceTimersByTime(1000);
    await apply(t, "sample-b", [offer("sample-b", "B", { rentCents: 61_000 })]);
    await save("sample-a:A");
    await save("sample-b:B");

    vi.advanceTimersByTime(1000);
    await apply(t, "sample-b", [offer("sample-b", "B", { rentCents: 61_000, unitRef: "u1" })]);
    await apply(t, "sample-a", [offer("sample-a", "A", { rentCents: 60_000, unitRef: "u1" })]);
    const { groups } = await read();
    expect(groups.map((g) => g.groupKey)).toEqual(["sample-a:A"]);
    // The one confirmed last comes first, and each keeps its own price.
    expect(groups[0].offers.map((o) => [o.externalId, o.rentCents])).toEqual([["A", 60_000], ["B", 61_000]]);
    expect((await saved()).map((item) => item.groupKey)).toEqual(["sample-a:A"]);
    // The old key still works.
    await save("sample-b:B", false);
    expect(await saved()).toEqual([]);
    expect(await t.run((ctx) => ctx.db.query("housingSaves").collect())).toEqual([]);
  });

  it("splits them again when the reference changes", async () => {
    const { t, read } = await setup();
    await apply(t, "sample-a", [offer("sample-a", "A", { unitRef: "u1" })]);
    vi.advanceTimersByTime(1000);
    await apply(t, "sample-b", [offer("sample-b", "B", { unitRef: "u1" })]);
    expect((await read()).groups).toHaveLength(1);
    await apply(t, "sample-a", [offer("sample-a", "A", { unitRef: "u2" })]);
    expect((await read()).groups.map((g) => g.groupKey).sort()).toEqual(["sample-a:A", "sample-b:B"]);
  });
});

describe("snapshots", () => {
  it("is harmless to repeat, and ignores older ones", async () => {
    const { t, read } = await setup();
    const taken = Date.now();
    await apply(t, "sample-a", [offer("sample-a", "A", { rentCents: 70_000, sourceUpdatedAt: 200 })], { takenAt: taken });
    await apply(t, "sample-a", [offer("sample-a", "A", { rentCents: 70_000, sourceUpdatedAt: 200 })], { takenAt: taken });
    expect(await rows(t)).toHaveLength(1);
    await apply(t, "sample-a", [offer("sample-a", "A", { rentCents: 1, sourceUpdatedAt: 100 })]);
    await apply(t, "sample-a", [offer("sample-a", "Z")], { takenAt: taken - 1 });
    expect((await read()).groups.map((g) => g.offers[0].rentCents)).toEqual([70_000]);
  });

  it("withdraws only on a complete snapshot, and keeps the other variant", async () => {
    const { t, read, saved, save } = await setup();
    await apply(t, "sample-a", [offer("sample-a", "A", { unitRef: "u1" }), offer("sample-a", "C")]);
    await apply(t, "sample-b", [offer("sample-b", "B", { unitRef: "u1" })]);
    await save("sample-a:A");

    await apply(t, "sample-a", [offer("sample-a", "C")], { complete: false });
    expect(ids((await read()).groups).flat().sort()).toEqual(["A", "B", "C"]);
    expect((await read()).notices).toMatchObject([{ sourceName: "Sample source A" }]);

    await apply(t, "sample-a", [offer("sample-a", "C")]);
    const [item] = await saved();
    expect(item).toMatchObject({ gone: null, offers: [{ externalId: "B", url: "/housing/sample/sample-b/B" }] });
    expect((await read()).notices).toEqual([]);
    const gone = (await rows(t)).find((row) => row.externalId === "A")!;
    expect([gone.status, gone.url, gone.photos, gone.rentCents]).toEqual(["withdrawn", "", [], 0]);

    await t.mutation(internal.housingSources.withdrawOffers, { world: "real", source: "sample-b", externalIds: ["B"] });
    expect(await saved()).toEqual([{ groupKey: item.groupKey, offers: [], gone: "removed" }]);
  });

  it("changes nothing for a list that is too long or empty without a word", async () => {
    const { t, read } = await setup();
    await apply(t, "sample-a", [offer("sample-a", "A")]);
    await apply(t, "sample-a", Array.from({ length: HOUSING_BATCH_MAX + 1 }, (_, i) => offer("sample-a", `N${i}`)));
    await apply(t, "sample-a", []);
    expect(ids((await read()).groups)).toEqual([["A"]]);
    expect((await read()).notices).toHaveLength(1);

    await apply(t, "sample-a", [], { confirmedEmpty: true });
    expect(await read()).toEqual({ state: "ok", groups: [], notices: [] });
  });
});

describe("time", () => {
  it("hides what is not confirmed for 24 hours, and brings it back", async () => {
    const { t, read, saved, save } = await setup();
    await apply(t, "sample-a", [offer("sample-a", "A")]);
    await save("sample-a:A");
    await t.mutation(internal.housingSources.reportFailure, { world: "real", source: "sample-a" });

    vi.advanceTimersByTime(HOUSING_STALE_MS - 1);
    await sweep(t);
    expect((await read()).groups).toHaveLength(1);
    vi.advanceTimersByTime(1);
    await sweep(t);
    expect((await read()).state).toBe("unavailable");
    expect(await saved()).toMatchObject([{ gone: "unknown", offers: [] }]);

    await apply(t, "sample-a", [offer("sample-a", "A")]);
    expect((await read()).groups).toHaveLength(1);
    expect(await saved()).toMatchObject([{ gone: null }]);
  });

  it("removes a listing and a picture the moment they expire", async () => {
    const { t, read } = await setup();
    const soon = Date.now() + 60_000;
    const [picture] = fromB[0].photos;
    await apply(t, "sample-a", [offer("sample-a", "A", { expiresAt: soon })]);
    await apply(t, "sample-b", [offer("sample-b", "B", { photos: [{ ...picture, expiresAt: soon }] })]);
    vi.advanceTimersByTime(59_999);
    await t.finishInProgressScheduledFunctions();
    expect((await read()).groups).toHaveLength(2);
    vi.advanceTimersByTime(1);
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const { groups } = await read();
    expect(groups.map((g) => [g.offers[0].externalId, g.offers[0].photos])).toEqual([["B", []]]);
  });
});

describe("revocation and total failure", () => {
  it("removes a revoked source at once and never takes it back", async () => {
    const { t, read } = await setup();
    await apply(t, "sample-a", [offer("sample-a", "A")]);
    await apply(t, "sample-b", [offer("sample-b", "B")]);
    await t.mutation(internal.housingSources.revoke, { world: "real", source: "sample-a" });
    await apply(t, "sample-a", [offer("sample-a", "A")]);
    expect(ids((await read()).groups)).toEqual([["B"]]);
    await t.mutation(internal.housingSources.revoke, { world: "real", source: "sample-b" });
    expect((await read()).state).toBe("unavailable");
  });
});
