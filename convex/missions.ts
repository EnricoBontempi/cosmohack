import { v } from "convex/values";
import { COMPLIMENTS } from "../shared/catalog";
import type { Id } from "./_generated/dataModel";
import { mutation, type QueryCtx } from "./_generated/server";
import { requireMyMatch } from "./model/access";
import { fail } from "./model/errors";
import { confirmDone as confirm, endMission } from "./model/missions";
import { isNewImage } from "./model/photos";
import { requireMe } from "./model/session";

/** An open mission of an active match that I am part of. */
async function requireOpenMission(ctx: QueryCtx, token: string, missionId: Id<"missions">) {
  const me = await requireMe(ctx, token);
  const mission = (await ctx.db.get("missions", missionId)) ?? fail("NOT_FOUND");
  const { match, side } = await requireMyMatch(ctx, me._id, mission.matchId);
  if (mission.status !== "open") fail("MISSION_NOT_OPEN");
  return { me, match, mission, side };
}

/** A mission of an active match that happened, or that one of the two says happened. */
async function requireHappened(ctx: QueryCtx, token: string, missionId: Id<"missions">) {
  const me = await requireMe(ctx, token);
  const mission = (await ctx.db.get("missions", missionId)) ?? fail("NOT_FOUND");
  const { side } = await requireMyMatch(ctx, me._id, mission.matchId);
  const confirmed = mission.newDoneAt !== undefined || mission.localDoneAt !== undefined;
  if (mission.status !== "done" && !(mission.status === "open" && confirmed)) fail("MISSION_NOT_OPEN");
  return { me, mission, side };
}

export const setPhoto = mutation({
  args: { token: v.string(), missionId: v.id("missions"), storageId: v.union(v.id("_storage"), v.null()) },
  returns: v.null(),
  handler: async (ctx, { token, missionId, storageId }) => {
    const { me, mission } = await requireHappened(ctx, token, missionId);
    const old = mission.photo;
    // Only whoever added the picture may replace it or take it away.
    if (old && old.by !== me._id) fail("NOT_FOUND");
    if (old?.storageId === storageId) return null;
    if (storageId && !(await isNewImage(ctx, me.world, storageId))) fail("INVALID_INPUT", "photo");

    if (old) await ctx.storage.delete(old.storageId);
    await ctx.db.patch("missions", missionId, {
      photo: storageId ? { storageId, by: me._id } : undefined,
      newShareOk: false,
      localShareOk: false,
    });
    return null;
  },
});

export const setShareOk = mutation({
  args: { token: v.string(), missionId: v.id("missions"), ok: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { token, missionId, ok }) => {
    const { mission, side } = await requireHappened(ctx, token, missionId);
    if (!mission.photo) fail("NOT_FOUND");
    await ctx.db.patch("missions", missionId, side === "new" ? { newShareOk: ok } : { localShareOk: ok });
    return null;
  },
});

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

/** One per mission, from the newcomer. Each couple counts once for each kind. */
export const compliment = mutation({
  args: { token: v.string(), missionId: v.id("missions"), kind: v.string() },
  returns: v.null(),
  handler: async (ctx, { token, missionId, kind }) => {
    const me = await requireMe(ctx, token);
    const mission = (await ctx.db.get("missions", missionId)) ?? fail("NOT_FOUND");
    const { side } = await requireMyMatch(ctx, me._id, mission.matchId);
    if (side !== "new" || mission.status !== "done") fail("NOT_FOUND");
    if (!COMPLIMENTS.some((c) => c.key === kind)) fail("INVALID_INPUT", "kind");
    if (mission.compliment) return null;
    await ctx.db.patch("missions", missionId, { compliment: kind });

    const { world, localId, newId, cityId } = mission;
    const known = await ctx.db
      .query("compliments")
      .withIndex("by_unique", (q) => q.eq("localId", localId).eq("cityId", cityId).eq("newId", newId).eq("kind", kind))
      .first();
    if (known) return null;
    await ctx.db.insert("compliments", { world, localId, cityId, newId, kind });
    const stay = await ctx.db
      .query("stays")
      .withIndex("by_profile_city", (q) => q.eq("profileId", localId).eq("cityId", cityId))
      .unique();
    if (stay) await ctx.db.patch("stays", stay._id, { compliments: { ...stay.compliments, [kind]: (stay.compliments[kind] ?? 0) + 1 } });
    return null;
  },
});
