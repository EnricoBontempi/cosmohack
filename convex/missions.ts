import { v } from "convex/values";
import { COMPLIMENTS } from "../shared/catalog";
import type { Id } from "./_generated/dataModel";
import { mutation, type QueryCtx } from "./_generated/server";
import { requireMyMatch, requireOpenMission } from "./model/access";
import { redeemCode as redeem, showCode as show } from "./model/codes";
import { fail } from "./model/errors";
import { acceptMeeting as accept, proposeMeeting as propose } from "./model/plans";
import { endMission } from "./model/missions";
import { isNewImage } from "./model/photos";
import { requireMe } from "./model/session";

/** A mission of an active match that happened. */
async function requireHappened(ctx: QueryCtx, token: string, missionId: Id<"missions">) {
  const me = await requireMe(ctx, token);
  const mission = (await ctx.db.get("missions", missionId)) ?? fail("NOT_FOUND");
  const { side } = await requireMyMatch(ctx, me._id, mission.matchId);
  if (mission.status !== "done") fail("MISSION_NOT_OPEN");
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

/** What my screen shows when we are together. It lasts a minute and works once. */
export const showCode = mutation({
  args: { token: v.string(), missionId: v.id("missions") },
  returns: v.object({ code: v.string() }),
  handler: async (ctx, { token, missionId }) => {
    const { me, match, mission } = await requireOpenMission(ctx, token, missionId);
    return await show(ctx, match, mission, me._id);
  },
});

/** The code on the other person's screen, scanned or typed: the only way to a stamp. */
export const redeemCode = mutation({
  args: { token: v.string(), missionId: v.id("missions"), code: v.string() },
  returns: v.object({ result: v.union(v.literal("stamped"), v.literal("wrong"), v.literal("expired")) }),
  handler: async (ctx, { token, missionId, code }) => {
    const { me, match, mission } = await requireOpenMission(ctx, token, missionId);
    return { result: await redeem(ctx, match, mission, me._id, code) };
  },
});

export const proposeMeeting = mutation({
  args: { token: v.string(), missionId: v.id("missions"), at: v.number(), placeKey: v.optional(v.string()), placeName: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, { token, missionId, ...proposal }) => {
    const { match, mission, side } = await requireOpenMission(ctx, token, missionId);
    await propose(ctx, match, mission, side, proposal);
    return null;
  },
});

export const acceptMeeting = mutation({
  args: { token: v.string(), missionId: v.id("missions"), version: v.number() },
  returns: v.null(),
  handler: async (ctx, { token, missionId, version }) => {
    const { match, mission, side } = await requireOpenMission(ctx, token, missionId);
    await accept(ctx, match, mission, side, version);
    return null;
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
