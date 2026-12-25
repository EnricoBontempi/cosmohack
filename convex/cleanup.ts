import { v } from "convex/values";
import { EXPIRY_WARNING_MS, SWEEP_BATCH } from "../shared/limits";
import { internalMutation, type MutationCtx } from "./_generated/server";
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

export const sweep = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const now = Date.now();
    await closeExpiredMatches(ctx, now);
    await warnExpiringMatches(ctx, now);
    await endExpiredMissions(ctx, now);
    return null;
  },
});
