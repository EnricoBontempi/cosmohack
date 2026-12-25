import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation, type QueryCtx } from "./_generated/server";
import { requireMyMatch } from "./model/access";
import { fail } from "./model/errors";
import { confirmDone as confirm, endMission } from "./model/missions";
import { requireMe } from "./model/session";

/** An open mission of an active match that I am part of. */
async function requireOpenMission(ctx: QueryCtx, token: string, missionId: Id<"missions">) {
  const me = await requireMe(ctx, token);
  const mission = (await ctx.db.get("missions", missionId)) ?? fail("NOT_FOUND");
  const { match, side } = await requireMyMatch(ctx, me._id, mission.matchId);
  if (mission.status !== "open") fail("MISSION_NOT_OPEN");
  return { me, match, mission, side };
}

export const cancel = mutation({
  args: { token: v.string(), missionId: v.id("missions") },
  returns: v.null(),
  handler: async (ctx, { token, missionId }) => {
    const { mission } = await requireOpenMission(ctx, token, missionId);
    await endMission(ctx, mission, "cancelled");
    return null;
  },
});

export const confirmDone = mutation({
  args: { token: v.string(), missionId: v.id("missions") },
  returns: v.object({ completed: v.boolean() }),
  handler: async (ctx, { token, missionId }) => {
    const { match, mission, side } = await requireOpenMission(ctx, token, missionId);
    return { completed: await confirm(ctx, match, mission, side) };
  },
});
