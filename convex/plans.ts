import { v } from "convex/values";
import { cityById } from "../shared/catalog";
import { placeByKey } from "../shared/feed";
import { MESSAGES_SHOWN, PLAN_CHAT_AFTER_MS, PLANS_JOINED_MAX, PLANS_ORGANISED_MAX, PLANS_SHOWN } from "../shared/limits";
import { fillSteps } from "../shared/plans/fill";
import { isPlanTime, validatePlan } from "../shared/validate";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { fail } from "./model/errors";
import * as rules from "./model/groupPlans";
import { isNewImage } from "./model/photos";
import { getMe, requireMe } from "./model/session";
import { planCardValidator, planMessageValidator, planPersonDetailValidator, planValidator } from "./model/validators";
import { findPlan, toPlanCard, toPlanPerson, toPlanPersonDetail } from "./model/planViews";

export const list = query({
  args: { token: v.string() },
  returns: v.union(v.object({ cityId: v.string(), plans: v.array(planCardValidator) }), v.null()),
  handler: async (ctx, { token }) => {
    const me = await getMe(ctx, token);
    const stay = me?.activeStayId && (await ctx.db.get("stays", me.activeStayId));
    if (!me || !stay) return null;
    const open = await ctx.db
      .query("plans")
      .withIndex("by_place_time", (q) => q.eq("world", me.world).eq("cityId", stay.cityId).eq("status", "open"))
      .take(PLANS_SHOWN);

    const cards = [];
    for (const plan of open) {
      const members = await rules.joinedRows(ctx, plan._id);
      if (!(await rules.canSeePlan(ctx, me, plan, members))) continue;
      const joined = members.some((row) => row.profileId === me._id);
      // Somebody who was removed can still open it by its address, but it is not offered again.
      if (!joined && (await rules.membershipOf(ctx, plan._id, me._id))?.status === "removed") continue;
      cards.push(await toPlanCard(ctx, plan, me, joined));
    }
    return { cityId: stay.cityId, plans: cards };
  },
});

export const get = query({
  args: { token: v.string(), planId: v.string() },
  returns: v.union(planValidator, v.null()),
  handler: async (ctx, { token, planId }) => {
    const me = await getMe(ctx, token);
    const found = me && (await findPlan(ctx, me, planId));
    if (!me || !found) return null;
    const { plan, members } = found;

    const people = [];
    for (const { profileId } of members) {
      // Possible only in a plan that was already over when one of the two blocked the other.
      if (profileId !== me._id && (await rules.isBlocked(ctx, me._id, profileId))) continue;
      const person = await toPlanPerson(ctx, profileId, plan);
      if (person) people.push(person);
    }
    const mine = await rules.membershipOf(ctx, plan._id, me._id);
    const joined = mine?.status === "joined";
    const card = await toPlanCard(ctx, plan, me, joined);
    return {
      ...card,
      description: plan.description,
      place: {
        name: plan.place.name,
        address: plan.place.address ?? null,
        point: plan.place.lat === undefined || plan.place.lng === undefined ? null : { lat: plan.place.lat, lng: plan.place.lng },
      },
      costNote: plan.costNote ?? null,
      status: plan.status,
      removed: mine?.status === "removed",
      chatClosesAt: plan.startsAt + PLAN_CHAT_AFTER_MS,
      organiser: people.find((person) => person.organiser) ?? null,
      going: people.filter((person) => !person.organiser),
    };
  },
});

/** The profile of somebody of the group: nothing of the matching. */
export const person = query({
  args: { token: v.string(), planId: v.string(), profileId: v.id("profiles") },
  returns: v.union(planPersonDetailValidator, v.null()),
  handler: async (ctx, { token, planId, profileId }) => {
    const me = await getMe(ctx, token);
    const found = me && (await findPlan(ctx, me, planId));
    if (!me || !found || !found.members.some((row) => row.profileId === profileId)) return null;
    if (profileId !== me._id && (await rules.isBlocked(ctx, me._id, profileId))) return null;
    return await toPlanPersonDetail(ctx, profileId, found.plan);
  },
});

export const mine = query({
  args: { token: v.string() },
  returns: v.union(v.array(planCardValidator), v.null()),
  handler: async (ctx, { token }) => {
    const me = await getMe(ctx, token);
    if (!me) return null;
    const rows = await ctx.db
      .query("planMembers")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id).eq("status", "joined"))
      .collect();
    const plans = await Promise.all(rows.map((row) => ctx.db.get("plans", row.planId)));
    const sorted = plans.filter((plan) => plan !== null).sort((a, b) => a.startsAt - b.startsAt);
    return await Promise.all(sorted.map((plan) => toPlanCard(ctx, plan, me, true)));
  },
});

export const messages = query({
  args: { token: v.string(), planId: v.string() },
  returns: v.union(v.array(planMessageValidator), v.null()),
  handler: async (ctx, { token, planId }) => {
    const me = await getMe(ctx, token);
    const id = ctx.db.normalizeId("plans", planId);
    if (!me || !id || (await rules.membershipOf(ctx, id, me._id))?.status !== "joined") return null;
    const newest = await ctx.db
      .query("planMessages")
      .withIndex("by_plan", (q) => q.eq("planId", id))
      .order("desc")
      .take(MESSAGES_SHOWN);

    // Each writer is looked up once, however much they wrote.
    const writers = new Map<Id<"profiles">, Awaited<ReturnType<typeof toPlanPerson>>>();
    const plan = (await ctx.db.get("plans", id))!;
    for (const { from } of newest) {
      if (writers.has(from)) continue;
      const blocked = from !== me._id && (await rules.isBlocked(ctx, me._id, from));
      writers.set(from, blocked ? null : await toPlanPerson(ctx, from, plan));
    }
    return newest.reverse().flatMap((message) => {
      const writer = writers.get(message.from);
      if (!writer) return [];
      const { _id, _creationTime, kind, text, from } = message;
      return [{ id: _id, kind, text, at: _creationTime, mine: from === me._id, profileId: from, nickname: writer.nickname, photoUrl: writer.photoUrl }];
    });
  },
});

/** Where the plan happens: one of our places, or what somebody typed. Coordinates only come from us. */
function placeOf(cityId: Doc<"plans">["cityId"], placeKey?: string, placeName?: string): Doc<"plans">["place"] {
  if (placeKey === undefined) return { name: placeName!.trim() };
  const place = placeByKey(cityId, placeKey) ?? fail("INVALID_INPUT", "place");
  return { name: place.name, address: place.address, lat: place.lat, lng: place.lng };
}

export const create = mutation({
  args: {
    token: v.string(),
    title: v.string(),
    description: v.string(),
    startsAt: v.number(),
    capacity: v.number(),
    costNote: v.optional(v.string()),
    placeKey: v.optional(v.string()),
    placeName: v.optional(v.string()),
    photo: v.optional(v.id("_storage")),
  },
  returns: v.id("plans"),
  handler: async (ctx, { token, photo, ...data }) => {
    const me = await requireMe(ctx, token);
    if (me.photos.length === 0) fail("PLAN_PHOTO");
    if (me.hidden) fail("NOT_AVAILABLE");
    // The city is the one of the profile, never of the phone.
    const stay = (await ctx.db.get("stays", me.activeStayId!))!;
    const cityId = cityById(stay.cityId)!.key;
    const field = validatePlan(data);
    if (field) fail("INVALID_INPUT", field);
    if (!isPlanTime(data.startsAt, Date.now())) fail("PLAN_TIME");
    if (photo && !(await isNewImage(ctx, me.world, photo))) fail("INVALID_INPUT", "photo");
    const open = await rules.openPlansOf(ctx, me._id);
    const organised = open.filter((plan) => plan.organiserId === me._id).length;
    if (organised >= PLANS_ORGANISED_MAX || open.length >= PLANS_JOINED_MAX) fail("PLAN_LIMIT");

    const planId = await ctx.db.insert("plans", {
      world: me.world,
      cityId,
      organiserId: me._id,
      title: data.title.trim(),
      description: data.description.trim(),
      ...(photo ? { photo: { storageId: photo } } : {}),
      place: placeOf(cityId, data.placeKey, data.placeName),
      startsAt: data.startsAt,
      capacity: data.capacity,
      memberCount: 0,
      costNote: data.costNote?.trim() || undefined,
      status: "open",
    });
    await rules.setMembership(ctx, planId, me._id, "joined");
    // In a demo the group fills up while its organiser watches.
    if (me.world !== "real") await ctx.scheduler.runAfter(fillSteps(data.capacity)[0].at, internal.planBots.step, { planId, position: 0 });
    return planId;
  },
});

const planArgs = { token: v.string(), planId: v.id("plans") };

export const join = mutation({
  args: planArgs,
  returns: v.null(),
  handler: async (ctx, { token, planId }) => {
    await rules.joinPlan(ctx, await requireMe(ctx, token), planId);
    return null;
  },
});

export const leave = mutation({
  args: planArgs,
  returns: v.null(),
  handler: async (ctx, { token, planId }) => {
    await rules.leavePlan(ctx, await requireMe(ctx, token), planId);
    return null;
  },
});

export const remove = mutation({
  args: { ...planArgs, profileId: v.id("profiles") },
  returns: v.null(),
  handler: async (ctx, { token, planId, profileId }) => {
    await rules.removeFromPlan(ctx, await requireMe(ctx, token), planId, profileId);
    return null;
  },
});

export const cancel = mutation({
  args: planArgs,
  returns: v.null(),
  handler: async (ctx, { token, planId }) => {
    await rules.cancelPlan(ctx, await requireMe(ctx, token), planId);
    return null;
  },
});

export const send = mutation({
  args: { ...planArgs, text: v.string() },
  returns: v.null(),
  handler: async (ctx, { token, planId, text }) => {
    await rules.sendToPlan(ctx, await requireMe(ctx, token), planId, text);
    return null;
  },
});
