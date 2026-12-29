/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PLAN_CHAT_AFTER_MS } from "../shared/limits";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { addPerson, newTest, type PersonOverrides, type Test } from "./test.helpers";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

beforeEach(() => vi.useFakeTimers({ now: Date.parse("2027-01-20T10:00:00Z") }));
afterEach(() => vi.useRealTimers());

const form = (over: object = {}) => ({
  title: "  Picnic in the park ",
  description: "Bring something to share with us.",
  startsAt: Date.now() + DAY,
  capacity: 4,
  placeName: "The park",
  ...over,
});

type Someone = Awaited<ReturnType<typeof addPerson>>;
const create = (t: Test, who: Someone, over: object = {}) => t.mutation(api.plans.create, { token: who.token, ...form(over) });
const join = (t: Test, who: Someone, planId: Id<"plans">) => t.mutation(api.plans.join, { token: who.token, planId });
const get = (t: Test, who: Someone, planId: Id<"plans">) => t.query(api.plans.get, { token: who.token, planId });
const list = async (t: Test, who: Someone) => (await t.query(api.plans.list, { token: who.token }))!.plans;
const messages = (t: Test, who: Someone, planId: Id<"plans">) => t.query(api.plans.messages, { token: who.token, planId });
const send = (t: Test, who: Someone, planId: Id<"plans">, text = "hello") => t.mutation(api.plans.send, { token: who.token, planId, text });

/** The counter and the rows that say `joined` always agree. */
async function checkCounts(t: Test) {
  await t.run(async (ctx) => {
    for (const plan of await ctx.db.query("plans").collect()) {
      const rows = await ctx.db.query("planMembers").withIndex("by_plan", (q) => q.eq("planId", plan._id).eq("status", "joined")).collect();
      expect(plan.memberCount).toBe(rows.length);
    }
  });
}

async function setUp(over: object = {}) {
  const t = newTest();
  const organiser = await addPerson(t, { profile: { nickname: "Olga" }, stay: { role: "local" } });
  const guest = await addPerson(t, { profile: { nickname: "Gil" } });
  const planId = await create(t, organiser, over);
  return { t, organiser, guest, planId };
}

describe("creating", () => {
  it("publishes the plan in the city of the profile, with its organiser inside", async () => {
    const { t, organiser, guest, planId } = await setUp();
    expect(await list(t, guest)).toEqual([
      expect.objectContaining({ planId, title: "Picnic in the park", cityId: "milan", placeName: "The park", memberCount: 1, capacity: 4, mine: false, joined: false, simulated: false, photoUrl: "/cities/milan.webp" }),
    ]);
    const plan = (await get(t, organiser, planId))!;
    expect(plan.organiser).toMatchObject({ nickname: "Olga", organiser: true, simulated: false });
    expect(plan.going).toEqual([]);
    await checkCounts(t);
  });

  it("takes the address and coordinates of a known place from the server", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const { PLACES } = await import("../shared/feed");
    const place = PLACES.milan[0];
    const planId = await create(t, me, { placeName: undefined, placeKey: place.key });
    expect((await get(t, me, planId))!.place).toEqual({ name: place.name, address: place.address, point: { lat: place.lat, lng: place.lng } });
    await expect(create(t, me, { placeName: undefined, placeKey: "nowhere" })).rejects.toThrow("INVALID_INPUT");
    await expect(create(t, me, { placeKey: place.key })).rejects.toThrow("INVALID_INPUT");
  });

  it("checks the person, the texts, the size and the time", async () => {
    const t = newTest();
    const me = await addPerson(t);
    await expect(create(t, await addPerson(t, { profile: { photos: [] } }))).rejects.toThrow("PLAN_PHOTO");
    await expect(create(t, await addPerson(t, { profile: { hidden: true } }))).rejects.toThrow("NOT_AVAILABLE");
    for (const wrong of [{ title: "ab" }, { description: "short" }, { capacity: 2 }, { capacity: 9 }, { costNote: "x".repeat(31) }, { placeName: "x" }]) {
      await expect(create(t, me, wrong), JSON.stringify(wrong)).rejects.toThrow("INVALID_INPUT");
    }
    for (const startsAt of [Date.now() + HOUR / 4, Date.now() + 31 * DAY, Date.now() + DAY + 0.5]) {
      await expect(create(t, me, { startsAt })).rejects.toThrow("PLAN_TIME");
    }
  });

  it("accepts only a photo that is new and belongs to nobody", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const store = () => t.run((ctx) => ctx.storage.store(new Blob(["photo"], { type: "image/jpeg" })));
    const photo = await store();
    const planId = await create(t, me, { photo });
    expect((await get(t, me, planId))!.photoUrl).toContain("http");
    await expect(create(t, me, { photo })).rejects.toThrow("INVALID_INPUT");
    await expect(t.mutation(api.profiles.setPhotos, { token: me.token, photos: [{ storageId: photo }] })).rejects.toThrow("INVALID_INPUT");
  });

  it("stops at 3 plans organised and 10 in all", async () => {
    const t = newTest();
    const me = await addPerson(t);
    for (let i = 0; i < 3; i++) await create(t, me);
    await expect(create(t, me)).rejects.toThrow("PLAN_LIMIT");

    const guest = await addPerson(t);
    const plans = [];
    for (let i = 0; i < 11; i++) plans.push(await create(t, await addPerson(t)));
    for (const planId of plans.slice(0, 10)) await join(t, guest, planId);
    await expect(join(t, guest, plans[10])).rejects.toThrow("PLAN_LIMIT");
    await expect(create(t, guest)).rejects.toThrow("PLAN_LIMIT");
  });
});

describe("joining", () => {
  it("takes one spot, once, and says so in the chat", async () => {
    const { t, guest, planId } = await setUp();
    await join(t, guest, planId);
    await join(t, guest, planId);
    expect((await get(t, guest, planId))!).toMatchObject({ memberCount: 2, joined: true });
    expect((await messages(t, guest, planId))!.map((m) => [m.kind, m.nickname])).toEqual([["joined", "Gil"]]);
    await checkCounts(t);
  });

  it("never goes over the size of the group", async () => {
    const { t, guest, planId } = await setUp({ capacity: 3 });
    await join(t, guest, planId);
    await join(t, await addPerson(t), planId);
    await expect(join(t, await addPerson(t), planId)).rejects.toThrow("PLAN_FULL");
    expect((await get(t, guest, planId))!.memberCount).toBe(3);
    await checkCounts(t);
  });

  it.each<[string, PersonOverrides, string]>([
    ["without a photo", { profile: { photos: [] } }, "PLAN_PHOTO"],
    ["reported away", { profile: { hidden: true } }, "NOT_AVAILABLE"],
    ["of another city", { stay: { cityId: "paris" } }, "NOT_AVAILABLE"],
    ["of another world", { profile: { world: "elsewhere" } }, "NOT_FOUND"],
  ])("refuses somebody %s", async (_, overrides, error) => {
    const { t, planId } = await setUp();
    await expect(join(t, await addPerson(t, overrides), planId)).rejects.toThrow(error);
  });

  it("refuses a plan that started or was cancelled", async () => {
    const started = await setUp({ startsAt: Date.now() + HOUR });
    vi.advanceTimersByTime(HOUR);
    await expect(join(started.t, started.guest, started.planId)).rejects.toThrow("PLAN_CLOSED");

    const { t, organiser, guest, planId } = await setUp();
    await t.mutation(api.plans.cancel, { token: organiser.token, planId });
    await expect(join(t, guest, planId)).rejects.toThrow("PLAN_CLOSED");
    expect(await list(t, guest)).toEqual([]);
    expect(await get(t, guest, planId)).toBeNull();
  });

  it("hides a plan with somebody blocked inside", async () => {
    const { t, organiser, guest, planId } = await setUp();
    const third = await addPerson(t);
    await join(t, third, planId);
    await t.mutation(api.safety.block, { token: third.token, profileId: guest.profileId });
    expect(await list(t, guest)).toEqual([]);
    expect(await get(t, guest, planId)).toBeNull();
    await expect(join(t, guest, planId)).rejects.toThrow("NOT_FOUND");
    expect((await list(t, organiser)).length).toBe(1);
  });
});

describe("leaving, removing, cancelling", () => {
  it("frees the spot, and lets who left come back", async () => {
    const { t, guest, planId } = await setUp();
    await join(t, guest, planId);
    await t.mutation(api.plans.leave, { token: guest.token, planId });
    await t.mutation(api.plans.leave, { token: guest.token, planId });
    expect((await get(t, guest, planId))!).toMatchObject({ memberCount: 1, joined: false, removed: false });
    expect(await messages(t, guest, planId)).toBeNull();
    await expect(send(t, guest, planId)).rejects.toThrow("NOT_FOUND");
    expect(await t.query(api.plans.mine, { token: guest.token })).toEqual([]);
    await join(t, guest, planId);
    expect((await get(t, guest, planId))!.memberCount).toBe(2);
    await checkCounts(t);
  });

  it("keeps a removed person out, and out of their feed", async () => {
    const { t, organiser, guest, planId } = await setUp();
    await join(t, guest, planId);
    const remove = { token: organiser.token, planId, profileId: guest.profileId };
    await t.mutation(api.plans.remove, remove);
    await t.mutation(api.plans.remove, remove);
    expect((await get(t, guest, planId))!).toMatchObject({ removed: true, joined: false, memberCount: 1 });
    expect(await list(t, guest)).toEqual([]);
    expect(await messages(t, guest, planId)).toBeNull();
    await expect(join(t, guest, planId)).rejects.toThrow("NOT_AVAILABLE");
    await checkCounts(t);
  });

  it("lets only the organiser remove and cancel, and never leave", async () => {
    const { t, organiser, guest, planId } = await setUp();
    await join(t, guest, planId);
    await expect(t.mutation(api.plans.leave, { token: organiser.token, planId })).rejects.toThrow("NOT_FOUND");
    await expect(t.mutation(api.plans.cancel, { token: guest.token, planId })).rejects.toThrow("NOT_FOUND");
    for (const profileId of [organiser.profileId, guest.profileId]) {
      await expect(t.mutation(api.plans.remove, { token: guest.token, planId, profileId })).rejects.toThrow("NOT_FOUND");
    }
    await expect(t.mutation(api.plans.remove, { token: organiser.token, planId, profileId: organiser.profileId })).rejects.toThrow("NOT_FOUND");
  });

  it("shows the cancellation to the group, once, and keeps the chat open", async () => {
    const { t, organiser, guest, planId } = await setUp();
    await join(t, guest, planId);
    await t.mutation(api.plans.cancel, { token: organiser.token, planId });
    await t.mutation(api.plans.cancel, { token: organiser.token, planId });
    expect((await messages(t, guest, planId))!.filter((m) => m.kind === "cancelled")).toHaveLength(1);
    expect((await t.query(api.plans.mine, { token: guest.token }))![0]).toMatchObject({ cancelled: true });
    await send(t, guest, planId, "what a pity");
    await expect(t.mutation(api.plans.leave, { token: guest.token, planId })).rejects.toThrow("PLAN_CLOSED");
  });

  it("changes nothing once it has started", async () => {
    const { t, organiser, guest, planId } = await setUp({ startsAt: Date.now() + HOUR });
    await join(t, guest, planId);
    vi.advanceTimersByTime(HOUR);
    await expect(t.mutation(api.plans.leave, { token: guest.token, planId })).rejects.toThrow("PLAN_CLOSED");
    await expect(t.mutation(api.plans.cancel, { token: organiser.token, planId })).rejects.toThrow("PLAN_CLOSED");
    await expect(t.mutation(api.plans.remove, { token: organiser.token, planId, profileId: guest.profileId })).rejects.toThrow("PLAN_CLOSED");
  });
});

describe("the chat and the people", () => {
  it("is for the group, trimmed, and closes a day after the start", async () => {
    const { t, organiser, guest, planId } = await setUp({ startsAt: Date.now() + HOUR });
    expect(await messages(t, guest, planId)).toBeNull();
    await join(t, guest, planId);
    await send(t, guest, planId, "  hi all  ");
    await expect(send(t, guest, planId, "   ")).rejects.toThrow("INVALID_INPUT");
    await expect(send(t, guest, planId, "x".repeat(501))).rejects.toThrow("INVALID_INPUT");
    expect((await messages(t, organiser, planId))!.at(-1)).toMatchObject({ kind: "text", text: "hi all", mine: false, nickname: "Gil" });
    vi.advanceTimersByTime(HOUR + PLAN_CHAT_AFTER_MS + 1);
    await expect(send(t, guest, planId)).rejects.toThrow("PLAN_CLOSED");
    expect(await messages(t, guest, planId)).not.toBeNull();
  });

  it("shows a profile without anything of the matching, only of somebody in the plan", async () => {
    const { t, organiser, guest, planId } = await setUp();
    const person = (profileId: Id<"profiles">) => t.query(api.plans.person, { token: guest.token, planId, profileId });
    const detail = (await person(organiser.profileId))!;
    expect(Object.keys(detail).sort()).toEqual(
      ["cityId", "homeCity", "homeCountry", "homeUniversity", "languages", "nickname", "photoUrls", "profileId", "role", "simulated", "studentBadge", "topics", "university"],
    );
    expect(await person(guest.profileId)).toBeNull();
  });
});
