// What leaves the server about a plan and its people, field by field, as in views.ts.
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { canSeePlan, joinedRows, type Plan } from "./groupPlans";
import { photoUrl, photoUrls } from "./photos";

/** The plan and who is in it, or null if there is nothing here for this person. */
export async function findPlan(ctx: QueryCtx, me: Doc<"profiles">, planId: string) {
  const id = ctx.db.normalizeId("plans", planId);
  const plan = id && (await ctx.db.get("plans", id));
  if (!plan) return null;
  const members = await joinedRows(ctx, plan._id);
  return (await canSeePlan(ctx, me, plan, members)) ? { plan, members } : null;
}

export async function toPlanCard(ctx: QueryCtx, plan: Plan, me: Doc<"profiles">, joined: boolean) {
  return {
    planId: plan._id,
    cityId: plan.cityId,
    title: plan.title,
    photoUrl: (plan.photo && (await photoUrl(ctx, plan.photo))) || `/cities/${plan.cityId}.webp`,
    placeName: plan.place.name,
    startsAt: plan.startsAt,
    capacity: plan.capacity,
    memberCount: plan.memberCount,
    cancelled: plan.status === "cancelled",
    past: plan.status === "past",
    mine: plan.organiserId === me._id,
    joined,
    simulated: plan.catalogId !== undefined,
  };
}

export async function toPlanPerson(ctx: QueryCtx, profileId: Id<"profiles">, plan: Plan) {
  const profile = await ctx.db.get("profiles", profileId);
  if (!profile) return null;
  return {
    profileId,
    nickname: profile.nickname,
    photoUrl: (profile.photos[0] && (await photoUrl(ctx, profile.photos[0]))) || null,
    organiser: plan.organiserId === profileId,
    simulated: profile.kind === "bot",
  };
}

export async function toPlanPersonDetail(ctx: QueryCtx, profileId: Id<"profiles">, plan: Plan) {
  const profile = await ctx.db.get("profiles", profileId);
  if (!profile) return null;
  // Their role in the city of the plan, even if they moved on since.
  const stay =
    (await ctx.db
      .query("stays")
      .withIndex("by_profile_city", (q) => q.eq("profileId", profileId).eq("cityId", plan.cityId))
      .first()) ?? (profile.activeStayId ? await ctx.db.get("stays", profile.activeStayId) : null);
  if (!stay) return null;
  return {
    profileId,
    nickname: profile.nickname,
    photoUrls: await photoUrls(ctx, profile.photos),
    homeCity: profile.homeCity,
    homeCountry: profile.homeCountry,
    homeUniversity: profile.homeUniversity ?? null,
    university: stay.university,
    cityId: stay.cityId,
    role: stay.role,
    languages: profile.languages,
    topics: stay.topics,
    studentBadge: profile.studentBadge !== undefined,
    simulated: profile.kind === "bot",
  };
}
