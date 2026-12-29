import { v } from "convex/values";
import { DEMO_TTL_MS, EXPIRY_WARNING_MS, PLAN_KEEP_MS, PLAN_SWEEP_BUDGET, PURGE_BATCH, SWEEP_BATCH, WORLD_BATCH } from "../shared/limits";
import { liveWindow } from "../shared/meeting";
import { internal } from "./_generated/api";
import type { Doc, Id, TableNames } from "./_generated/dataModel";
import { internalMutation, type MutationCtx } from "./_generated/server";
import { emptyPlan, setMembership } from "./model/groupPlans";
import { clearPositions } from "./model/live";
import { closeMatch, endMission } from "./model/missions";

// Matches without `expiresAt` are skipped: in an index, a missing value sorts before every number.

async function closeExpiredMatches(ctx: MutationCtx, now: number) {
  const expired = await ctx.db
    .query("matches")
    .withIndex("by_expiresAt", (q) => q.gt("expiresAt", 0).lte("expiresAt", now))
    .take(SWEEP_BATCH);
  for (const match of expired) await closeMatch(ctx, match, "expired");
}

async function warnExpiringMatches(ctx: MutationCtx, now: number) {
  const expiring = ctx.db.query("matches").withIndex("by_expiresAt", (q) => q.gt("expiresAt", now).lte("expiresAt", now + EXPIRY_WARNING_MS));
  let warned = 0;
  for await (const match of expiring) {
    if (match.expiresSoon) continue;
    await ctx.db.patch("matches", match._id, { expiresSoon: true });
    if (++warned === SWEEP_BATCH) break;
  }
}

async function endExpiredMissions(ctx: MutationCtx, now: number) {
  const expired = await ctx.db
    .query("missions")
    .withIndex("by_status_endsAt", (q) => q.eq("status", "open").lte("endsAt", now))
    .take(SWEEP_BATCH);
  for (const mission of expired) await endMission(ctx, mission, "expired");
}

async function endStartedPlans(ctx: MutationCtx, now: number) {
  const started = await ctx.db
    .query("plans")
    .withIndex("by_status_startsAt", (q) => q.eq("status", "open").lte("startsAt", now))
    .take(SWEEP_BATCH);
  for (const plan of started) await ctx.db.patch("plans", plan._id, { status: "past" });
}

/** Messages, rows, photo, then the plan itself. */
async function purgePlan(ctx: MutationCtx, budget: number, plan: Doc<"plans">) {
  budget = await drain(ctx, budget, ctx.db.query("planMessages").withIndex("by_plan", (q) => q.eq("planId", plan._id)));
  if (budget === 0) return 0;
  budget = await drain(ctx, budget, ctx.db.query("planMembers").withIndex("by_plan", (q) => q.eq("planId", plan._id)));
  if (budget === 0) return 0;
  if (plan.photo?.storageId) await ctx.storage.delete(plan.photo.storageId);
  await ctx.db.delete("plans", plan._id);
  return budget - 1;
}

/** A week after its start a plan goes, cancelled or not. One round deletes up to a budget, then books the next. */
async function purgeOldPlans(ctx: MutationCtx, now: number) {
  let budget = PLAN_SWEEP_BUDGET;
  for (const status of ["past", "cancelled"] as const) {
    const old = await ctx.db
      .query("plans")
      .withIndex("by_status_startsAt", (q) => q.eq("status", status).lte("startsAt", now - PLAN_KEEP_MS))
      .take(SWEEP_BATCH);
    for (const plan of old) if (budget > 0) budget = await purgePlan(ctx, budget, plan);
  }
  if (budget === 0) await ctx.scheduler.runAfter(0, internal.cleanup.oldPlans, {});
}

export const oldPlans = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await purgeOldPlans(ctx, Date.now());
    return null;
  },
});

export const sweep = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const now = Date.now();
    await closeExpiredMatches(ctx, now);
    await warnExpiringMatches(ctx, now);
    await endExpiredMissions(ctx, now);
    await endStartedPlans(ctx, now);
    await purgeOldPlans(ctx, now);
    return null;
  },
});

/** The window of a meeting is over: nobody's position stays. */
export const endLive = internalMutation({
  args: { missionId: v.id("missions") },
  returns: v.null(),
  handler: async (ctx, { missionId }) => {
    const meeting = (await ctx.db.get("missions", missionId))?.meeting;
    // Moved to another time in the meantime: that one has its own ending.
    if (!meeting || Date.now() >= liveWindow(meeting.at).to) await clearPositions(ctx, missionId);
    return null;
  },
});

/** Deletes what a query finds, up to the budget, and returns how much of it is left. */
async function drain<T extends TableNames>(ctx: MutationCtx, budget: number, rows: { take: (n: number) => Promise<Doc<T>[]> }) {
  const found = await rows.take(budget);
  for (const row of found) await ctx.db.delete(row._id);
  return budget - found.length;
}

/** Everything that names the person outside their matches. `guided.newId` stays, so the Local keeps the number. */
function traces(ctx: MutationCtx, id: Id<"profiles">) {
  return [
    ctx.db.query("swipes").withIndex("by_from_to", (q) => q.eq("from", id)),
    ctx.db.query("swipes").withIndex("by_to", (q) => q.eq("to", id)),
    ctx.db.query("blocks").withIndex("by_from_to", (q) => q.eq("from", id)),
    ctx.db.query("blocks").withIndex("by_to", (q) => q.eq("to", id)),
    ctx.db.query("reports").withIndex("by_from_to", (q) => q.eq("from", id)),
    ctx.db.query("reports").withIndex("by_to", (q) => q.eq("to", id)),
    ctx.db.query("compliments").withIndex("by_unique", (q) => q.eq("localId", id)),
    ctx.db.query("compliments").withIndex("by_new", (q) => q.eq("newId", id)),
    ctx.db.query("stamps").withIndex("by_profile_city", (q) => q.eq("profileId", id)),
    ctx.db.query("guided").withIndex("by_local", (q) => q.eq("localId", id)),
  ];
}

async function oneMatchOf(ctx: MutationCtx, id: Id<"profiles">) {
  return (
    (await ctx.db.query("matches").withIndex("by_new", (q) => q.eq("newId", id)).first()) ??
    (await ctx.db.query("matches").withIndex("by_local", (q) => q.eq("localId", id)).first())
  );
}

/** Messages, rounds, missions and their photos, then the match itself. */
async function purgeMatch(ctx: MutationCtx, budget: number, matchId: Id<"matches">) {
  budget = await drain(ctx, budget, ctx.db.query("messages").withIndex("by_match", (q) => q.eq("matchId", matchId)));
  if (budget === 0) return 0;
  budget = await drain(ctx, budget, ctx.db.query("rounds").withIndex("by_match", (q) => q.eq("matchId", matchId)));
  if (budget === 0) return 0;
  const missions = await ctx.db
    .query("missions")
    .withIndex("by_match", (q) => q.eq("matchId", matchId))
    .take(budget);
  for (const mission of missions) {
    if (mission.photo) await ctx.storage.delete(mission.photo.storageId);
    await ctx.db.delete("missions", mission._id);
  }
  budget -= missions.length;
  if (budget === 0) return 0;
  await ctx.db.delete("matches", matchId);
  return budget - 1;
}

/** Their rows and words in every plan, and what is left of the plans they organised. */
async function purgePlansOf(ctx: MutationCtx, budget: number, id: Id<"profiles">) {
  budget = await drain(ctx, budget, ctx.db.query("planMessages").withIndex("by_from", (q) => q.eq("from", id)));
  if (budget === 0) return 0;
  const rows = await ctx.db
    .query("planMembers")
    .withIndex("by_profile", (q) => q.eq("profileId", id))
    .take(budget);
  // Through the rules, so the counter of the group stays right.
  for (const row of rows) await setMembership(ctx, row.planId, id, null);
  const organised = await ctx.db
    .query("plans")
    .withIndex("by_organiser", (q) => q.eq("organiserId", id))
    .collect();
  for (const plan of organised) await emptyPlan(ctx, plan);
  return budget - rows.length;
}

export const purgeProfile = internalMutation({
  args: { profileId: v.id("profiles") },
  returns: v.null(),
  handler: async (ctx, { profileId }) => {
    let budget = PURGE_BATCH;
    for (const rows of traces(ctx, profileId)) {
      if (budget > 0) budget = await drain(ctx, budget, rows);
    }
    if (budget > 0) budget = await purgePlansOf(ctx, budget, profileId);
    while (budget > 0) {
      const match = await oneMatchOf(ctx, profileId);
      if (!match) return null;
      budget = await purgeMatch(ctx, budget, match._id);
    }
    await ctx.scheduler.runAfter(0, internal.cleanup.purgeProfile, { profileId });
    return null;
  },
});

const WORLD_TABLES = [
  "profiles", "stays", "usage", "swipes", "matches", "rounds", "missions",
  "messages", "codes", "positions", "stamps", "guided", "compliments", "blocks", "reports",
  "housingOffers", "savedHomes", "housingSources", "plans", "planMembers", "planMessages",
] as const;

/** Guests may have uploaded real pictures: the files go before their rows. */
async function deleteFiles(ctx: MutationCtx, row: Doc<(typeof WORLD_TABLES)[number]>) {
  if ("photos" in row) {
    for (const photo of row.photos) if ("storageId" in photo && photo.storageId) await ctx.storage.delete(photo.storageId);
  }
  // A plan of the catalogue has a picture of the app, which is not a file to delete.
  if ("photo" in row && row.photo?.storageId) await ctx.storage.delete(row.photo.storageId);
}

/** Empties one demo world, up to the budget. True once nothing of it is left. */
async function emptyWorld(ctx: MutationCtx, world: Id<"worlds">) {
  let budget = WORLD_BATCH;
  for (const table of WORLD_TABLES) {
    const rows = await ctx.db
      .query(table)
      .withIndex("by_world", (q) => q.eq("world", world))
      .take(budget);
    for (const row of rows) {
      await deleteFiles(ctx, row);
      await ctx.db.delete(row._id);
    }
    budget -= rows.length;
    if (budget === 0) return false;
  }
  await ctx.db.delete("worlds", world);
  return true;
}

export const oldWorlds = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const old = () => ctx.db.query("worlds").withIndex("by_creation_time", (q) => q.lt("_creationTime", Date.now() - DEMO_TTL_MS));
    const world = await old().first();
    if (!world) return null;
    const emptied = await emptyWorld(ctx, world._id);
    if (!emptied || (await old().first())) await ctx.scheduler.runAfter(0, internal.cleanup.oldWorlds, {});
    return null;
  },
});
