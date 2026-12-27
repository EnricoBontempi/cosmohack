import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HOUSING_STALE_MS, HOUSING_SYNC_LOCK_MS } from "../shared/housing/limits";
import type { RealId } from "../shared/housing/types";
import { api, internal } from "./_generated/api";
import { fakeHome, fakeSites } from "./housing.fake.helpers";
import { areaAt } from "./model/housing/areas";
import { amount, parseDay, utilities } from "./model/housing/providers/milanhousing";
import { addPerson, newTest, type Test } from "./test.helpers";

type Sites = Parameters<typeof fakeSites>[0];
const net = vi.fn<(url: string) => Response | Promise<Response>>();

beforeEach(() => {
  vi.useFakeTimers({ now: Date.UTC(2027, 0, 10) });
  vi.stubGlobal("fetch", async (url: string) => await net(url));
  vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  net.mockReset();
});

async function read(t: Test, source: RealId) {
  const reading = t.action(internal.housingSync.sync, { source });
  await vi.runAllTimersAsync();
  await reading;
}

async function enable(t: Test, source: RealId) {
  await t.mutation(internal.housingSync.enable, { source });
  await vi.runAllTimersAsync();
  await t.finishInProgressScheduledFunctions();
}

async function setup(sites: Sites) {
  net.mockImplementation(fakeSites(sites));
  const t = newTest();
  const { token } = await addPerson(t);
  const list = async () => (await t.query(api.housing.list, { token }))!;
  const offer = async (key: string) => (await list()).groups.find((group) => group.groupKey === key)?.offers[0];
  const keys = async () => (await list()).groups.map((group) => group.groupKey);
  const source = async (name: RealId) => (await t.run((ctx) => ctx.db.query("housingSources").collect())).find((row) => row.source === name);
  return { t, token, sites, list, offer, keys, source };
}

const both = (): Sites => ({
  homes: [fakeHome({ id: 900 }), fakeHome({ id: 901, type: 14, condo: 0, now: true, from: "20200101", address: "Navigli" })],
  rooms: [{ id: 11, gender: "female" }, { id: 12, label: "studio apartment" }],
});

describe("reading the sources", () => {
  it("does nothing until a source is switched on", async () => {
    const { t, list } = await setup(both());
    await t.mutation(internal.housingSync.syncAll, {});
    await vi.runAllTimersAsync();
    await t.finishInProgressScheduledFunctions();
    expect(net).not.toHaveBeenCalled();
    expect((await list()).state).toBe("off");
  });

  it("brings both sources into one feed, and only into the real world", async () => {
    const { t, list, keys, offer } = await setup(both());
    await enable(t, "milanolocare");
    await enable(t, "milanhousing");
    expect((await list()).state).toBe("ok");
    expect(await keys()).toEqual(["milanhousing:11", "milanhousing:12", "milanolocare:900", "milanolocare:901"]);

    expect(await offer("milanolocare:900")).toMatchObject({
      sourceName: "milanolocare", badge: null, openLabel: "Open source", url: "https://www.milanolocare.it/immobile/home-900/",
      kind: "apartment", zone: "Gorla", rentCents: 90_000, availableFrom: "2027-02-01", sourceUpdatedAt: Date.UTC(2027, 0, 2, 10), notes: [],
      costs: { condo: { type: "fixed", cents: 8_000 }, utilities: { type: "unknown" } }, position: { precision: "precise" },
    });
    // The second picture is not HTTPS, so it is not shown.
    expect((await offer("milanolocare:900"))!.photos.map(({ path, thumb }) => [path, thumb])).toEqual([["https://www.milanolocare.it/1-large.jpg", undefined]]);
    // A zero nobody filled in is not a free condo, and an area is not an address.
    expect(await offer("milanolocare:901")).toMatchObject({ kind: "room", availableFrom: "now", costs: { condo: { type: "unknown" } }, position: { precision: "approximate" } });

    expect(await offer("milanhousing:11")).toMatchObject({
      kind: "room", rentCents: 50_000, url: "https://milanhousing.it/en/milan/apartmentsrooms/1-p2-11", availableFrom: "2027-03-01",
      costs: { condo: { type: "included" }, utilities: { type: "excluded" }, depositCents: 100_000, feeCents: 30_000 },
      notes: ["For students", "For women only", "Minimum stay: 12 months"], position: { precision: "approximate" }, sourceUpdatedAt: null,
    });
    // Spaces are encoded, and a picture on another site is left out.
    expect((await offer("milanhousing:11"))!.photos.map(({ path, thumb }) => [path, thumb])).toEqual([["https://milanhousing.it/upload/room%2011.jpg", "https://milanhousing.it/upload/small%2011.jpg"]]);

    const demo = "d".repeat(64);
    await t.mutation(api.demo.start, { token: demo, role: "new" });
    expect((await t.query(api.housing.list, { token: demo }))!.groups.every((group) => group.offers[0].badge === "Sample listing")).toBe(true);
  });

  it("leaves out what is not a home to rent now", async () => {
    const { t, keys } = await setup({
      homes: [
        fakeHome({ id: 1 }), fakeHome({ id: 2, state: "affittato" }), fakeHome({ id: 3, state: "" }), fakeHome({ id: 4, type: 43 }),
        fakeHome({ id: 5, town: "Sesto San Giovanni" }), fakeHome({ id: 6, from: "20290101" }), fakeHome({ id: 7, rent: 0 }),
      ],
      rooms: [{ id: 11 }, { id: 12, dot: 1 }, { id: 13, label: "bed in twin shared room" }],
    });
    await enable(t, "milanolocare");
    await enable(t, "milanhousing");
    expect(await keys()).toEqual(["milanolocare:1", "milanhousing:11"]);
  });

  it("can be repeated: same homes, new prices, and the ones taken down go away", async () => {
    const { t, token, sites, keys, offer } = await setup(both());
    await enable(t, "milanolocare");
    await t.mutation(api.housing.setSaved, { token, groupKey: "milanolocare:901", saved: true });
    await read(t, "milanolocare");
    expect(await t.run(async (ctx) => (await ctx.db.query("housingOffers").collect()).length)).toBe(2);
    sites.homes = [fakeHome({ id: 900, rent: 850 }), fakeHome({ id: 901, type: 14, state: "affittato" })];
    await read(t, "milanolocare");
    expect(await keys()).toEqual(["milanolocare:900"]);
    expect((await offer("milanolocare:900"))!.rentCents).toBe(85_000);
    expect((await t.query(api.housing.saved, { token }))!.items).toEqual([{ groupKey: "milanolocare:901", offers: [], gone: "removed" }]);
  });
});

describe("when a source misbehaves", () => {
  it.each([
    ["fewer homes than it says", "milanolocare", { total: 5 }],
    ["a listed room whose page is gone", "milanhousing", { lost: [12] }],
    ["more pins on the map than rooms in the list", "milanhousing", { pins: [11, 12, 13] }],
    ["an empty list", "milanhousing", { rooms: [] }],
  ] as [string, RealId, Partial<Sites>][])("takes nothing down for %s", async (_, name, broken) => {
    const { t, sites, keys, list, source } = await setup(both());
    await enable(t, name);
    const before = await keys();
    Object.assign(sites, broken);
    await read(t, name);
    expect(await keys()).toEqual(before);
    expect(await source(name)).toMatchObject({ status: "failing", failure: "changed" });
    expect((await list()).notices).toHaveLength(1);
  });

  it("stops asking a source that refuses, until somebody switches it on again", async () => {
    const { t, source, keys } = await setup(both());
    net.mockImplementation(() => new Response("secret page", { status: 403 }));
    await enable(t, "milanhousing");
    expect(net).toHaveBeenCalledTimes(1);
    expect(await source("milanhousing")).toMatchObject({ status: "failing", failure: "refused" });
    await read(t, "milanhousing");
    expect(net).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(vi.mocked(console.log).mock.calls)).not.toContain("secret");
    net.mockImplementation(fakeSites(both()));
    await enable(t, "milanhousing");
    expect(await keys()).toHaveLength(2);
  });

  it("waits as asked when busy, tries twice more, and gives up", async () => {
    const { t, source, keys } = await setup(both());
    const answer = fakeSites(both());
    net.mockImplementationOnce(() => new Response("", { status: 429, headers: { "retry-after": "30" } })).mockImplementation(answer);
    const started = Date.now();
    await enable(t, "milanolocare");
    expect(Date.now() - started).toBeGreaterThanOrEqual(30_000);
    expect(await keys()).toHaveLength(2);

    net.mockReset().mockImplementation(() => Promise.reject(new Error("no network")));
    await read(t, "milanolocare");
    expect(net).toHaveBeenCalledTimes(3);
    expect(await source("milanolocare")).toMatchObject({ failure: "unreachable" });
    // Still there today, not vouched for tomorrow. The other source is not needed for that.
    expect(await keys()).toHaveLength(2);
    vi.setSystemTime(Date.now() + HOUSING_STALE_MS);
    await t.mutation(internal.housingSources.sweep, {});
    expect(await keys()).toEqual([]);

    net.mockReset().mockImplementation(() => new Response("", { status: 429, headers: { "retry-after": "3600" } }));
    await read(t, "milanolocare");
    expect(net).toHaveBeenCalledTimes(1);
    expect(await source("milanolocare")).toMatchObject({ failure: "busy" });
  });

  it("reads one at a time, and a dead reading does not block for ever", async () => {
    const { t } = await setup(both());
    await enable(t, "milanolocare");
    const begin = () => t.mutation(internal.housingSync.begin, { source: "milanolocare" });
    expect([await begin(), await begin()]).toEqual([true, false]);
    vi.setSystemTime(Date.now() + HOUSING_SYNC_LOCK_MS + 1_000);
    expect(await begin()).toBe(true);
  });

  it("is switched off and on again by hand", async () => {
    const { t, keys, list } = await setup(both());
    await enable(t, "milanolocare");
    await t.mutation(internal.housingSources.revoke, { world: "real", source: "milanolocare" });
    expect(await keys()).toEqual([]);
    net.mockClear();
    await read(t, "milanolocare");
    expect(net).not.toHaveBeenCalled();
    expect((await list()).state).toBe("off");
    await enable(t, "milanolocare");
    expect(await keys()).toHaveLength(2);
  });
});

describe("reading what a page says", () => {
  it("takes only plain amounts and whole dates", () => {
    expect([amount("€ 1300"), amount("300 €"), amount("€ 1.300"), amount("€ 300 - 400"), amount("")]).toEqual([130_000, 30_000, undefined, undefined, undefined]);
    expect([parseDay("from 1 March 2027"), parseDay("Available in March"), parseDay("from 1 Smarch 2027")]).toEqual(["2027-03-01", undefined, undefined]);
  });

  it("calls a lump sum an estimate only when it covers every bill", () => {
    const lump = "lump-sum (subject to balance): € 50 / month (electricity, gas)";
    expect(utilities([], [lump, "gas"])).toEqual({ type: "estimate", cents: 5_000 });
    expect(utilities([], [lump, "autonomous heating"])).toEqual({ type: "excluded" });
    expect(utilities([], ["lump-sum (subject to balance): € 60 (electricity)"])).toEqual({ type: "excluded" });
    expect(utilities(["gas", "electricity"], ["laundry"])).toEqual({ type: "included" });
    expect(utilities(["water"], [])).toEqual({ type: "unknown" });
  });

  it("names the neighbourhood around a pin", () => {
    expect(areaAt({ lat: 45.418336, lng: 9.174622 })).toBe("Gratosoglio");
    expect(areaAt({ lat: 41.9, lng: 12.5 })).toBeUndefined();
  });
});
