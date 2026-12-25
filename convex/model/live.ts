import { roundPoint, type Point } from "../../shared/geo";
import { liveWindow } from "../../shared/meeting";
import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

export async function positionsOf(ctx: QueryCtx, missionId: Id<"missions">) {
  return await ctx.db
    .query("positions")
    .withIndex("by_mission", (q) => q.eq("missionId", missionId))
    .collect();
}

export async function clearPositions(ctx: MutationCtx, missionId: Id<"missions">) {
  for (const position of await positionsOf(ctx, missionId)) await ctx.db.delete("positions", position._id);
}

/** Overwrites the last position. The first one also books the moment when all of them are deleted. */
export async function savePosition(ctx: MutationCtx, mission: Doc<"missions">, at: number, profileId: Id<"profiles">, point: Point) {
  const all = await positionsOf(ctx, mission._id);
  const mine = all.find((position) => position.profileId === profileId);
  const now = { ...roundPoint(point), at: Date.now() };
  if (mine) await ctx.db.patch("positions", mine._id, now);
  else await ctx.db.insert("positions", { world: mission.world, missionId: mission._id, profileId, ...now });
  if (all.length === 0) await ctx.scheduler.runAt(liveWindow(at).to, internal.cleanup.endLive, { missionId: mission._id });
}
