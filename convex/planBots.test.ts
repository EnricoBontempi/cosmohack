/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CITIES } from "../shared/catalog";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { newTest, newToken, addPerson, type Test } from "./test.helpers";

const HOUR = 60 * 60 * 1000;

beforeEach(() => vi.useFakeTimers({ now: Date.parse("2027-01-20T10:00:00Z") }));
afterEach(() => vi.useRealTimers());

async function demo(t: Test, worldId?: string) {
  const token = newToken();
  await t.mutation(api.demo.start, { token, role: "new", cityId: "milan", worldId });
  const me = (await t.query(api.profiles.me, { token }))!;
  return { token, worldId: me.worldId!, profileId: me.profileId };
}
type Guest = Awaited<ReturnType<typeof demo>>;

const createPlan = (t: Test, me: Guest, capacity: number) =>
  t.mutation(api.plans.create, {
    token: me.token,
    title: "My own plan",
    description: "Come along, it will be nice.",
    startsAt: Date.now() + 8 * HOUR,
    capacity,
    placeName: "The park",
  });
const get = async (t: Test, me: Guest, planId: Id<"plans">) => (await t.query(api.plans.get, { token: me.token, planId }))!;
const messages = async (t: Test, me: Guest, planId: Id<"plans">) => (await t.query(api.plans.messages, { token: me.token, planId }))!;
const list = async (t: Test, me: Guest) => (await t.query(api.plans.list, { token: me.token }))!.plans;

/** Lets the clock run, and everything booked in the meantime happen. */
async function pass(t: Test, ms: number) {
  for (let elapsed = 0; elapsed < ms; elapsed += 1000) {
    vi.advanceTimersByTime(1000);
    await t.finishInProgressScheduledFunctions();
  }
}

describe("a new demo world", () => {
  it.each(["2027-01-20T03:00:00Z", "2027-01-20T12:00:00Z", "2027-01-20T21:30:00Z"])("has 10 plans to come in every city at %s", async (time) => {
    vi.setSystemTime(Date.parse(time));
    const t = newTest();
    await demo(t);
    const plans = await t.run((ctx) => ctx.db.query("plans").collect());
    for (const city of CITIES) {
      const here = plans.filter((plan) => plan.cityId === city.key);
      expect(here).toHaveLength(10);
      for (const plan of here) expect(plan.startsAt).toBeGreaterThanOrEqual(Date.now() + 2 * HOUR);
    }
  });

  it("shows them with their pictures, groups and a living chat", async () => {
    const t = newTest();
    const me = await demo(t);
    const plans = await list(t, me);
    expect(plans).toHaveLength(10);
    expect(plans.map((p) => p.startsAt)).toEqual(plans.map((p) => p.startsAt).toSorted((a, b) => a - b));
    for (const card of plans) {
      expect(card.photoUrl).toMatch(/^\/plans\/milan-.+\.webp$/);
      expect(card.simulated).toBe(true);
      expect(card.memberCount).toBeLessThan(card.capacity);
      expect(card.memberCount).toBeGreaterThanOrEqual(2);
    }
    const plan = await get(t, me, plans[0].planId);
    expect(plan.organiser?.simulated).toBe(true);
    await t.mutation(api.plans.join, { token: me.token, planId: plan.planId });
    expect((await messages(t, me, plan.planId)).filter((m) => m.kind === "text")).toHaveLength(Math.min(3, plan.memberCount));
  });

  it("is seen by nobody else, and the real app has none of it", async () => {
    const t = newTest();
    const one = await demo(t);
    const two = await demo(t);
    const [plan] = await list(t, one);
    expect(await t.query(api.plans.get, { token: two.token, planId: plan.planId })).toBeNull();
    const real = await addPerson(t);
    expect(await list(t, { ...one, token: real.token })).toEqual([]);
  });
});

describe("a character in a plan of the catalogue", () => {
  it("welcomes a person, nods at their first message, then stays quiet", async () => {
    const t = newTest();
    const me = await demo(t);
    const [plan] = await list(t, me);
    await t.mutation(api.plans.join, { token: me.token, planId: plan.planId });
    const before = (await messages(t, me, plan.planId)).length;
    await pass(t, 4000);
    expect((await messages(t, me, plan.planId)).length).toBe(before + 1);
    for (const text of ["hi!", "anyone?"]) await t.mutation(api.plans.send, { token: me.token, planId: plan.planId, text });
    await pass(t, 30_000);
    const after = await messages(t, me, plan.planId);
    expect(after.length).toBe(before + 4);
    expect((await get(t, me, plan.planId)).memberCount).toBe(plan.memberCount + 1);
  });
});

describe("filling a plan somebody created", () => {
  it.each([3, 6, 8])("fills a group of %i and says hello within a minute", async (capacity) => {
    const t = newTest();
    const me = await demo(t);
    const planId = await createPlan(t, me, capacity);
    await pass(t, 5000);
    expect((await get(t, me, planId)).memberCount).toBe(1);
    await pass(t, 55_000);

    const plan = await get(t, me, planId);
    expect(plan.memberCount).toBe(capacity);
    expect(plan.going.every((p) => p.simulated)).toBe(true);
    const chat = await messages(t, me, planId);
    expect(chat.filter((m) => m.kind === "joined")).toHaveLength(capacity - 1);
    const words = chat.filter((m) => m.kind === "text").map((m) => m.text);
    expect(words).toHaveLength(capacity - 1 + 2);
    expect(new Set(words).size).toBe(words.length);
    expect(words.join(" ")).not.toMatch(/[{}]|undefined|My own plan|The park/);
  });

  it("stops at once when the plan is cancelled", async () => {
    const t = newTest();
    const me = await demo(t);
    const planId = await createPlan(t, me, 8);
    await pass(t, 14_000);
    await t.mutation(api.plans.cancel, { token: me.token, planId });
    const then = await messages(t, me, planId);
    await pass(t, 60_000);
    expect(await messages(t, me, planId)).toEqual(then);
  });

  it("never goes over the size when a second person takes a spot", async () => {
    const t = newTest();
    const me = await demo(t);
    const other = await demo(t, me.worldId);
    const planId = await createPlan(t, me, 4);
    await t.mutation(api.plans.join, { token: other.token, planId });
    await pass(t, 70_000);
    const plan = await get(t, me, planId);
    expect(plan.memberCount).toBe(4);
    expect(plan.going).toHaveLength(3);
    expect(plan.going.filter((p) => p.simulated)).toHaveLength(2);
  });

  it("leaves a spot free after a character is removed", async () => {
    const t = newTest();
    const me = await demo(t);
    const planId = await createPlan(t, me, 3);
    await pass(t, 30_000);
    const [first] = (await get(t, me, planId)).going;
    await t.mutation(api.plans.remove, { token: me.token, planId, profileId: first.profileId });
    await pass(t, 30_000);
    expect((await get(t, me, planId)).memberCount).toBe(2);
  });

  it("books nothing in the real app", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const planId = await createPlan(t, { token: me.token, worldId: "real", profileId: me.profileId }, 6);
    await pass(t, 70_000);
    expect((await t.query(api.plans.get, { token: me.token, planId }))!.memberCount).toBe(1);
  });
});
