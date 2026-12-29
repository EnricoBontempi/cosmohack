import { v } from "convex/values";
import {
  DEMO_TTL_MS,
  EXPIRY_WARNING_MS,
  LISTING_KEEP_MS,
  MARKET_DRAFT_TTL_MS,
  MARKET_SWEEP_BUDGET,
  PLAN_KEEP_MS,
  PLAN_SWEEP_BUDGET,
  PURGE_BATCH,
  SWEEP_BATCH,
  WORLD_BATCH,
} from "../shared/limits";
import { liveWindow } from "../shared/meeting";
import { internal } from "./_generated/api";
import type { Doc, Id, TableNames } from "./_generated/dataModel";
import { internalMutation, type MutationCtx } from "./_generated/server";
import { emptyPlan, setMembership } from "./model/groupPlans";
import { clearPositions } from "./model/live";
import { deletePhoto, recordChange } from "./model/market";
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

/** A listing whose last day is over stops being offered. The clock is checked by the mutations meanwhile. */
async function expireListings(ctx: MutationCtx, now: number) {
  for (const status of ["available", "reserved"] as const) {
    const over = await ctx.db
      .query("listings")
      .withIndex("by_status_expiresAt", (q) => q.eq("status", status).lte("expiresAt", now))
      .take(SWEEP_BATCH);
    for (const listing of over) {
      await ctx.db.patch("listings", listing._id, { status: "expired", closedAt: listing.expiresAt, version: listing.version + 1 });
      await recordChange(ctx, listing, { type: "status", to: "expired" });
    }
  }
}

async function purgeChat(ctx: MutationCtx, budget: number, chatId: Id<"marketChats">) {
  budget = await drain(ctx, budget, ctx.db.query("marketMessages").withIndex("by_chat", (q) => q.eq("chatId", chatId)));
  if (budget === 0) return 0;
  await ctx.db.delete("marketChats", chatId);
  return budget - 1;
}

async function purgePhotos(ctx: MutationCtx, budget: number, photos: Doc<"listingPhotos">[]) {
  for (const photo of photos) await deletePhoto(ctx, photo);
  return budget - photos.length;
}

/** Chats with their messages, events, reports, photos and files, then the listing itself. */
async function purgeListing(ctx: MutationCtx, budget: number, listingId: Id<"listings">) {
  while (budget > 0) {
    const chat = await ctx.db
      .query("marketChats")
      .withIndex("by_listing_buyer", (q) => q.eq("listingId", listingId))
      .first();
    if (!chat) break;
    budget = await purgeChat(ctx, budget, chat._id);
  }
  if (budget === 0) return 0;
  budget = await drain(ctx, budget, ctx.db.query("listingEvents").withIndex("by_listing", (q) => q.eq("listingId", listingId)));
  if (budget === 0) return 0;
  budget = await drain(ctx, budget, ctx.db.query("listingReports").withIndex("by_listing_from", (q) => q.eq("listingId", listingId)));
  if (budget === 0) return 0;
  const photos = await ctx.db
    .query("listingPhotos")
    .withIndex("by_listing", (q) => q.eq("listingId", listingId))
    .take(budget);
  budget = await purgePhotos(ctx, budget, photos);
  if (budget === 0) return 0;
  await ctx.db.delete("listings", listingId);
  return budget - 1;
}

/** A month after it closed a listing goes, with everything said about it. */
async function purgeOldListings(ctx: MutationCtx, now: number) {
  let budget = MARKET_SWEEP_BUDGET;
  for (const status of ["sold", "expired", "removed"] as const) {
    const old = await ctx.db
      .query("listings")
      // From 0: in an index, a missing value sorts before every number.
      .withIndex("by_status_closedAt", (q) => q.eq("status", status).gt("closedAt", 0).lte("closedAt", now - LISTING_KEEP_MS))
      .take(SWEEP_BATCH);
    for (const listing of old) if (budget > 0) budget = await purgeListing(ctx, budget, listing._id);
  }
  if (budget === 0) await ctx.scheduler.runAfter(0, internal.cleanup.oldListings, {});
}

/** Photos chosen for a listing that was never published. */
async function purgeDrafts(ctx: MutationCtx, now: number) {
  const old = await ctx.db
    .query("listingPhotos")
    .withIndex("by_listing", (q) => q.eq("listingId", undefined).eq("position", 0).lt("_creationTime", now - MARKET_DRAFT_TTL_MS))
    .take(SWEEP_BATCH);
  for (const photo of old) await deletePhoto(ctx, photo);
}

export const oldListings = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await purgeOldListings(ctx, Date.now());
    return null;
  },
});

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
    await expireListings(ctx, now);
    await purgeOldListings(ctx, now);
    await purgeDrafts(ctx, now);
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

/** Their listings with all their chats, the chats where they asked, their drafts and their reports. */
async function purgeMarketOf(ctx: MutationCtx, budget: number, id: Id<"profiles">) {
  while (budget > 0) {
    const listing = await ctx.db
      .query("listings")
      .withIndex("by_seller_time", (q) => q.eq("sellerId", id))
      .first();
    if (!listing) break;
    budget = await purgeListing(ctx, budget, listing._id);
  }
  while (budget > 0) {
    const chat = await ctx.db
      .query("marketChats")
      .withIndex("by_buyer", (q) => q.eq("buyerId", id))
      .first();
    if (!chat) break;
    budget = await purgeChat(ctx, budget, chat._id);
  }
  if (budget === 0) return 0;
  const drafts = await ctx.db
    .query("listingPhotos")
    .withIndex("by_profile", (q) => q.eq("profileId", id))
    .take(budget);
  budget = await purgePhotos(ctx, budget, drafts);
  if (budget === 0) return 0;
  return await drain(ctx, budget, ctx.db.query("listingReports").withIndex("by_from", (q) => q.eq("from", id)));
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
    if (budget > 0) budget = await purgeMarketOf(ctx, budget, profileId);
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
  "listings", "listingPhotos", "marketChats", "marketMessages", "listingEvents", "listingReports",
] as const;

/** Guests may have uploaded real pictures: the files go before their rows. */
async function deleteFiles(ctx: MutationCtx, row: Doc<(typeof WORLD_TABLES)[number]>) {
  if ("photos" in row) {
    for (const photo of row.photos) if ("storageId" in photo && photo.storageId) await ctx.storage.delete(photo.storageId);
  }
  // A plan of the catalogue has a picture of the app, which is not a file to delete.
  if ("photo" in row && row.photo?.storageId) await ctx.storage.delete(row.photo.storageId);
  if ("storageId" in row && row.storageId) await ctx.storage.delete(row.storageId);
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
