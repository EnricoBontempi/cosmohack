import { v } from "convex/values";
import { isPoint } from "../shared/geo";
import { isLive } from "../shared/meeting";
import { mutation, query } from "./_generated/server";
import { findMyMatch, requireOpenMission } from "./model/access";
import { fail } from "./model/errors";
import { positionsOf, savePosition } from "./model/live";
import { getMe } from "./model/session";

const positionValidator = v.union(v.object({ lat: v.number(), lng: v.number(), at: v.number() }), v.null());

/** Rows only exist while the window is open, so there is no clock to check here. */
export const get = query({
  args: { token: v.string(), matchId: v.id("matches") },
  returns: v.union(v.object({ mine: positionValidator, theirs: positionValidator }), v.null()),
  handler: async (ctx, { token, matchId }) => {
    const me = await getMe(ctx, token);
    const found = me && (await findMyMatch(ctx, me._id, matchId));
    if (!me || !found?.match.missionId) return null;
    const positions = await positionsOf(ctx, found.match.missionId);
    const view = (row?: (typeof positions)[number]) => (row ? { lat: row.lat, lng: row.lng, at: row.at } : null);
    return {
      mine: view(positions.find((p) => p.profileId === me._id)),
      theirs: view(positions.find((p) => p.profileId !== me._id)),
    };
  },
});

/** Sharing is something each person turns on for themselves: no call, no position. */
export const share = mutation({
  args: { token: v.string(), missionId: v.id("missions"), lat: v.number(), lng: v.number() },
  returns: v.null(),
  handler: async (ctx, { token, missionId, lat, lng }) => {
    const { me, mission } = await requireOpenMission(ctx, token, missionId);
    if (!isPoint({ lat, lng })) fail("INVALID_INPUT", "position");
    const { meeting } = mission;
    if (!meeting?.accepted || !isLive(meeting.at, Date.now())) fail("NOT_NOW");
    await savePosition(ctx, mission, meeting.at, me._id, { lat, lng });
    return null;
  },
});

export const stop = mutation({
  args: { token: v.string(), missionId: v.id("missions") },
  returns: v.null(),
  handler: async (ctx, { token, missionId }) => {
    const { me } = await requireOpenMission(ctx, token, missionId);
    const mine = (await positionsOf(ctx, missionId)).find((p) => p.profileId === me._id);
    if (mine) await ctx.db.delete("positions", mine._id);
    return null;
  },
});
