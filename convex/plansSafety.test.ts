/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PLAN_KEEP_MS, PLAN_SWEEP_BUDGET } from "../shared/limits";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { addPerson, newTest, type Test } from "./test.helpers";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

beforeEach(() => vi.useFakeTimers({ now: Date.parse("2027-01-20T10:00:00Z") }));
afterEach(() => vi.useRealTimers());

type Someone = Awaited<ReturnType<typeof addPerson>>;

const runScheduled = (t: Test) => t.finishAllScheduledFunctions(vi.runAllTimers);
const storePhoto = (t: Test) => t.run((ctx) => ctx.storage.store(new Blob(["photo"], { type: "image/jpeg" })));
const fileExists = (t: Test, id: Id<"_storage">) => t.run(async (ctx) => (await ctx.db.system.get("_storage", id)) !== null);
const dump = (t: Test) =>
  t.run(async (ctx) => ({
    plans: await ctx.db.query("plans").collect(),
    members: await ctx.db.query("planMembers").collect(),
    messages: await ctx.db.query("planMessages").collect(),
  }));

async function createPlan(t: Test, who: Someone, over: object = {}) {
  return await t.mutation(api.plans.create, {
    token: who.token,
    title: "Secret title",
    description: "Secret description",
    startsAt: Date.now() + DAY,
    capacity: 5,
    placeName: "Secret place",
    costNote: "Secret cost",
    ...over,
  });
}

/** Three people in one plan: the organiser and two guests who wrote something. */
async function group(over: object = {}) {
  const t = newTest();
  const organiser = await addPerson(t, { stay: { role: "local" } });
  const ann = await addPerson(t);
  const bob = await addPerson(t);
  const planId = await createPlan(t, organiser, over);
  for (const [who, text] of [[ann, "from Ann"], [bob, "from Bob"]] as const) {
    await t.mutation(api.plans.join, { token: who.token, planId });
    await t.mutation(api.plans.send, { token: who.token, planId, text });
  }
  return { t, organiser, ann, bob, planId };
}

const get = (t: Test, who: Someone, planId: Id<"plans">) => t.query(api.plans.get, { token: who.token, planId });
const block = (t: Test, who: Someone, other: Someone) => t.mutation(api.safety.block, { token: who.token, profileId: other.profileId });
const texts = async (t: Test, who: Someone, planId: Id<"plans">) =>
  (await t.query(api.plans.messages, { token: who.token, planId }))?.map((m) => m.text).filter(Boolean);

describe("a block", () => {
  it("removes the other when I organise", async () => {
    const { t, organiser, ann, planId } = await group();
    await block(t, organiser, ann);
    expect((await get(t, organiser, planId))!.memberCount).toBe(2);
    expect(await get(t, ann, planId)).toBeNull();
    expect((await dump(t)).members.find((row) => row.profileId === ann.profileId)?.status).toBe("removed");
  });

  it("takes me out when I do not, whoever organises", async () => {
    for (const blocked of ["organiser", "bob"] as const) {
      const all = await group();
      await block(all.t, all.ann, all[blocked]);
      expect((await get(all.t, all.organiser, all.planId))!.memberCount).toBe(2);
      expect((await dump(all.t)).members.find((row) => row.profileId === all.ann.profileId)?.status).toBe("left");
    }
  });

  it("moves nobody in a plan that is over, but hides each from the other", async () => {
    const { t, organiser, ann, bob, planId } = await group({ startsAt: Date.now() + HOUR });
    vi.advanceTimersByTime(2 * HOUR);
    await t.mutation(internal.cleanup.sweep, {});
    await block(t, ann, bob);
    expect((await get(t, organiser, planId))!.memberCount).toBe(3);
    expect(await texts(t, ann, planId)).toEqual(["from Ann"]);
    expect(await texts(t, bob, planId)).toEqual(["from Bob"]);
    expect((await get(t, ann, planId))!.going.map((p) => p.profileId)).not.toContain(bob.profileId);
  });

  it("made by a report also hides a reported organiser's plans, not from who is inside", async () => {
    const { t, organiser, ann, planId } = await group();
    for (let i = 0; i < 3; i++) {
      await t.mutation(api.safety.report, { token: (await addPerson(t)).token, profileId: organiser.profileId, reason: "rude" });
    }
    const outsider = await addPerson(t);
    expect((await t.query(api.plans.list, { token: outsider.token }))!.plans).toEqual([]);
    expect(await get(t, outsider, planId)).toBeNull();
    await expect(t.mutation(api.plans.join, { token: outsider.token, planId })).rejects.toThrow("NOT_FOUND");
    await t.mutation(api.plans.leave, { token: ann.token, planId });
  });
});

describe("deleting an account", () => {
  it("of the organiser cancels and empties the plan at once, photo included", async () => {
    const t = newTest();
    const organiser = await addPerson(t);
    const ann = await addPerson(t);
    const photo = await storePhoto(t);
    const planId = await createPlan(t, organiser, { photo });
    await t.mutation(api.plans.join, { token: ann.token, planId });
    await t.mutation(api.plans.send, { token: organiser.token, planId, text: "Secret words" });

    await t.mutation(api.profiles.deleteMe, { token: organiser.token });
    const left = (await get(t, ann, planId))!;
    expect(left).toMatchObject({ status: "cancelled", title: "Cancelled plan", organiser: null, photoUrl: "/cities/milan.webp" });
    expect(await fileExists(t, photo)).toBe(false);
    await runScheduled(t);
    expect(JSON.stringify(await dump(t))).not.toContain("Secret");
    expect((await get(t, ann, planId))!.memberCount).toBe(1);
  });

  it("of a guest frees the spot and takes their words away", async () => {
    const { t, organiser, ann, planId } = await group();
    await t.mutation(api.profiles.deleteMe, { token: ann.token });
    expect((await get(t, organiser, planId))!.memberCount).toBe(2);
    await runScheduled(t);
    const rows = await dump(t);
    expect(rows.members.some((row) => row.profileId === ann.profileId)).toBe(false);
    expect(rows.messages.some((m) => m.from === ann.profileId)).toBe(false);
  });

  it("empties the plans that were already over, and keeps their counter right", async () => {
    const { t, organiser, ann, planId } = await group({ startsAt: Date.now() + HOUR });
    vi.advanceTimersByTime(2 * HOUR);
    await t.mutation(internal.cleanup.sweep, {});
    await t.mutation(api.profiles.deleteMe, { token: organiser.token });
    await runScheduled(t);
    expect((await get(t, ann, planId))!).toMatchObject({ title: "Cancelled plan", description: "", memberCount: 2, organiser: null });
  });
});

describe("the sweep", () => {
  it("marks what started as past and deletes it a week later, file included", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const photo = await storePhoto(t);
    const planId = await createPlan(t, me, { photo, startsAt: Date.now() + HOUR });
    const cancelled = await createPlan(t, me, { startsAt: Date.now() + HOUR });
    await t.mutation(api.plans.cancel, { token: me.token, planId: cancelled });

    vi.advanceTimersByTime(2 * HOUR);
    await t.mutation(internal.cleanup.sweep, {});
    expect((await get(t, me, planId))!.status).toBe("past");
    await runScheduled(t);
    expect((await dump(t)).plans).toHaveLength(2);

    vi.advanceTimersByTime(PLAN_KEEP_MS);
    await t.mutation(internal.cleanup.sweep, {});
    await runScheduled(t);
    expect(await dump(t)).toEqual({ plans: [], members: [], messages: [] });
    expect(await fileExists(t, photo)).toBe(false);
  });

  it("goes on in rounds when there is more than one round can delete", async () => {
    const { t, organiser, planId } = await group({ startsAt: Date.now() + HOUR });
    await t.run(async (ctx) => {
      for (let i = 0; i < PLAN_SWEEP_BUDGET + 20; i++) {
        await ctx.db.insert("planMessages", { world: "real", planId, from: organiser.profileId, kind: "text", text: "more" });
      }
    });
    vi.advanceTimersByTime(PLAN_KEEP_MS + 2 * HOUR);
    await t.mutation(internal.cleanup.sweep, {});
    await runScheduled(t);
    expect(await dump(t)).toEqual({ plans: [], members: [], messages: [] });
  });
});

describe("an old demo world", () => {
  it("goes with its plans, whatever kind of picture they have", async () => {
    const t = newTest();
    const world = await t.run((ctx) => ctx.db.insert("worlds", { joined: 1 }));
    const me = await addPerson(t, { profile: { world } });
    const photo = await storePhoto(t);
    const planId = await createPlan(t, me, { photo });
    await t.run(async (ctx) => {
      const { _id, _creationTime, ...plan } = (await ctx.db.get("plans", planId))!;
      await ctx.db.insert("plans", { ...plan, photo: { path: "/plans/x.webp" } });
    });
    vi.advanceTimersByTime(25 * HOUR);
    await t.mutation(internal.cleanup.oldWorlds, {});
    await runScheduled(t);
    expect(await dump(t)).toEqual({ plans: [], members: [], messages: [] });
    expect(await fileExists(t, photo)).toBe(false);
  });
});
