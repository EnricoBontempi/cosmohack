import { v } from "convex/values";
import { cityById } from "../shared/catalog";
import { PLANS_JOINED_MAX } from "../shared/limits";
import { fillSteps, type FillStep } from "../shared/plans/fill";
import { excitedLine, introLines, nodLine, seedOf, welcomeLine, whenWord } from "../shared/plans/script";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { internalMutation, type MutationCtx, type QueryCtx } from "./_generated/server";
import { hasStarted, isBlocked, joinedRows, joinPlan, openPlansOf, sendToPlan, type Plan } from "./model/groupPlans";

// Demo characters act through the same functions as people, and re-read the plan before each move.

const CLASH_MS = 4 * 60 * 60 * 1000;

/** The plan, only while there is still something to do in it. */
async function livePlan(ctx: QueryCtx, planId: Id<"plans">): Promise<Plan | null> {
  const plan = await ctx.db.get("plans", planId);
  if (!plan || plan.status !== "open" || hasStarted(plan)) return null;
  const world = ctx.db.normalizeId("worlds", plan.world);
  return world && (await ctx.db.get("worlds", world)) ? plan : null;
}

/** The characters who ever got into this plan, in the order they did. */
async function botsOf(ctx: QueryCtx, plan: Plan) {
  const rows = await ctx.db
    .query("planMembers")
    .withIndex("by_plan_profile", (q) => q.eq("planId", plan._id))
    .collect();
  rows.sort((a, b) => a._creationTime - b._creationTime);
  const bots = [];
  for (const row of rows) {
    const profile = await ctx.db.get("profiles", row.profileId);
    if (profile?.kind === "bot" && row.profileId !== plan.organiserId) bots.push({ profile, joined: row.status === "joined" });
  }
  return bots;
}

/** A character of this city who can come: not blocked by anyone inside, not already in or thrown out. */
async function nextBot(ctx: QueryCtx, plan: Plan, index: number): Promise<Doc<"profiles"> | null> {
  const stays = [];
  for (const role of ["local", "new"] as const) {
    const found = await ctx.db
      .query("stays")
      .withIndex("by_feed", (q) => q.eq("world", plan.world).eq("cityId", plan.cityId).eq("role", role).eq("active", true))
      .collect();
    stays.push(found);
  }
  const seed = seedOf(plan._id);
  // Locals and newcomers in turn, starting at a point that depends on the plan.
  const turns = (seed + index) % 2 === 0 ? stays : stays.toReversed();
  const candidates = turns.flatMap((group) => [...group.slice(seed % (group.length || 1)), ...group.slice(0, seed % (group.length || 1))]);

  const everIn = new Set(
    (await ctx.db.query("planMembers").withIndex("by_plan_profile", (q) => q.eq("planId", plan._id)).collect()).map((row) => row.profileId),
  );
  const members = await joinedRows(ctx, plan._id);
  let busy: Doc<"profiles"> | null = null;
  for (const stay of candidates) {
    if (everIn.has(stay.profileId)) continue;
    const profile = await ctx.db.get("profiles", stay.profileId);
    if (!profile || profile.kind !== "bot" || profile.hidden) continue;
    if (await isBlockedByAny(ctx, profile._id, members)) continue;
    const theirs = await openPlansOf(ctx, profile._id);
    if (theirs.length >= PLANS_JOINED_MAX) continue;
    if (theirs.every((other) => Math.abs(other.startsAt - plan.startsAt) >= CLASH_MS)) return profile;
    busy ??= profile;
  }
  // Better somebody with a busy evening than an empty spot.
  return busy;
}

async function isBlockedByAny(ctx: QueryCtx, botId: Id<"profiles">, members: Doc<"planMembers">[]) {
  for (const { profileId } of members) if (await isBlocked(ctx, botId, profileId)) return true;
  return false;
}

async function play(ctx: MutationCtx, plan: Plan, { type, index }: FillStep) {
  if (type === "join") {
    // A person may have taken a spot: then there is one character less.
    const bot = plan.memberCount < plan.capacity ? await nextBot(ctx, plan, index) : null;
    if (bot) await joinPlan(ctx, bot, plan._id);
    return;
  }
  const bots = await botsOf(ctx, plan);
  const seed = seedOf(plan._id);
  const when = whenWord(plan.startsAt, Date.now(), cityById(plan.cityId)!.timeZone);
  if (type === "greet") {
    const speaker = bots[index];
    if (!speaker?.joined) return;
    const speakers = bots.map(({ profile }) => ({ name: profile.nickname, city: profile.homeCity, isNew: false }));
    for (const [i, { profile }] of bots.entries()) speakers[i].isNew = await isNewIn(ctx, profile, plan);
    await sendToPlan(ctx, speaker.profile, plan._id, introLines(speakers, seed, when)[index]);
    return;
  }
  const present = bots.filter((bot) => bot.joined);
  // Two different people, or only one sentence.
  if (index >= present.length) return;
  const speaker = present[(seed + index) % present.length];
  await sendToPlan(ctx, speaker.profile, plan._id, excitedLine(index, seed, when, plan.memberCount >= plan.capacity));
}

async function isNewIn(ctx: QueryCtx, profile: Doc<"profiles">, plan: Plan) {
  const stay = await ctx.db
    .query("stays")
    .withIndex("by_profile_city", (q) => q.eq("profileId", profile._id).eq("cityId", plan.cityId))
    .first();
  return stay?.role === "new";
}

/** One move of the timetable, which then books the next one from the time of creation. */
export const step = internalMutation({
  args: { planId: v.id("plans"), position: v.number() },
  returns: v.null(),
  handler: async (ctx, { planId, position }) => {
    const plan = await livePlan(ctx, planId);
    if (!plan) return null;
    const steps = fillSteps(plan.capacity);
    await play(ctx, plan, steps[position]);
    const next = steps[position + 1];
    if (next) await ctx.scheduler.runAt(plan._creationTime + next.at, internal.planBots.step, { planId, position: position + 1 });
    return null;
  },
});

/** A word of welcome to a person who joined, or a nod to their first message. */
export const react = internalMutation({
  args: { planId: v.id("plans"), to: v.id("profiles"), kind: v.union(v.literal("welcome"), v.literal("nod")) },
  returns: v.null(),
  handler: async (ctx, { planId, to, kind }) => {
    const plan = await livePlan(ctx, planId);
    if (!plan || !(await joinedRows(ctx, planId)).some((row) => row.profileId === to)) return null;
    const bots = (await botsOf(ctx, plan)).filter((bot) => bot.joined);
    const organiser = await ctx.db.get("profiles", plan.organiserId);
    const present = organiser?.kind === "bot" ? [organiser, ...bots.map((bot) => bot.profile)] : bots.map((bot) => bot.profile);
    if (present.length === 0) return null;
    const seed = seedOf(`${planId}${to}`);
    const speaker = present[(seed + (kind === "nod" ? 1 : 0)) % present.length];
    await sendToPlan(ctx, speaker, planId, kind === "welcome" ? welcomeLine(seed) : nodLine(seed));
    return null;
  },
});
