import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { findMyMatch, requireMyMatch } from "./model/access";
import { activeMatches, isAtLimit } from "./model/matching";
import { meetingView } from "./model/plans";
import { closeMatch } from "./model/missions";
import { photoUrl } from "./model/photos";
import { answerProposal as answer, castVote, roundView, type Side } from "./model/rounds";
import { getMe, requireMe } from "./model/session";
import { matchDetailValidator, matchRowValidator, resultValidator } from "./model/validators";

async function otherPerson(ctx: QueryCtx, match: Doc<"matches">, side: Side) {
  const profile = (await ctx.db.get("profiles", side === "new" ? match.localId : match.newId))!;
  return {
    profileId: profile._id,
    nickname: profile.nickname,
    photoUrl: profile.photos[0] ? await photoUrl(ctx, profile.photos[0]) : null,
    role: side === "new" ? ("local" as const) : ("new" as const),
    simulated: profile.kind === "bot",
  };
}

async function lastDone(ctx: QueryCtx, match: Doc<"matches">) {
  return match.lastDoneMissionId ? await ctx.db.get("missions", match.lastDoneMissionId) : null;
}

/** Only the two of the match ever get the address of the picture. */
async function photoView(ctx: QueryCtx, mission: Doc<"missions">, side: Side) {
  if (!mission.photo) return null;
  const url = await ctx.storage.getUrl(mission.photo.storageId);
  if (!url) return null;
  return {
    url,
    mine: mission.photo.by === (side === "new" ? mission.newId : mission.localId),
    myOk: side === "new" ? mission.newShareOk : mission.localShareOk,
    bothOk: mission.newShareOk && mission.localShareOk,
  };
}

async function toRow(ctx: QueryCtx, match: Doc<"matches">, me: Id<"profiles">) {
  const side = match.newId === me ? "new" : "local";
  const mission = match.missionId && (await ctx.db.get("missions", match.missionId));
  const done = await lastDone(ctx, match);
  const message = await ctx.db
    .query("messages")
    .withIndex("by_match", (q) => q.eq("matchId", match._id))
    .order("desc")
    .first();
  return {
    matchId: match._id,
    cityId: match.cityId,
    other: await otherPerson(ctx, match, side),
    missionKey: mission?.missionKey ?? null,
    meeting: mission ? meetingView(mission, side) : null,
    chatOpen: match.chatOpen,
    expiresSoon: match.expiresSoon,
    lastMessage: message ? { text: message.text, mine: message.from === me } : null,
    lastDone: done ? { missionId: done._id, missionKey: done.missionKey } : null,
  };
}

export const list = query({
  args: { token: v.string() },
  returns: v.union(v.array(matchRowValidator), v.null()),
  handler: async (ctx, { token }) => {
    const me = await getMe(ctx, token);
    if (!me) return null;
    const matches = await activeMatches(ctx, me._id);
    matches.sort((a, b) => b.lastActivityAt - a.lastActivityAt);
    return await Promise.all(matches.map((match) => toRow(ctx, match, me._id)));
  },
});

export const get = query({
  args: { token: v.string(), matchId: v.id("matches") },
  returns: v.union(matchDetailValidator, v.null()),
  handler: async (ctx, { token, matchId }) => {
    const me = await getMe(ctx, token);
    const mine = me && (await findMyMatch(ctx, me._id, matchId));
    if (!me || !mine) return null;
    const { match, side } = mine;

    const round = match.roundId && (await ctx.db.get("rounds", match.roundId));
    const mission = match.missionId && (await ctx.db.get("missions", match.missionId));
    const done = await lastDone(ctx, match);
    return {
      matchId,
      cityId: match.cityId,
      myRole: side,
      other: await otherPerson(ctx, match, side),
      chatOpen: match.chatOpen,
      expiresSoon: match.expiresSoon,
      doneCount: match.doneCount,
      round: round ? roundView(round, side, await isAtLimit(ctx, me._id)) : null,
      mission: mission
        ? {
            missionId: mission._id,
            missionKey: mission.missionKey,
            endsAt: mission.endsAt,
            meeting: meetingView(mission, side),
          }
        : null,
      lastDone: done ? { missionId: done._id, missionKey: done.missionKey, at: done.completedAt ?? done.lockedAt, photo: await photoView(ctx, done, side), compliment: done.compliment ?? null } : null,
    };
  },
});

export const vote = mutation({
  args: { token: v.string(), matchId: v.id("matches"), missionKey: v.string(), yes: v.boolean() },
  returns: v.object({ result: resultValidator }),
  handler: async (ctx, { token, matchId, missionKey, yes }) => {
    const me = await requireMe(ctx, token);
    const { match, side } = await requireMyMatch(ctx, me._id, matchId);
    return { result: await castVote(ctx, match, side, missionKey, yes) };
  },
});

export const answerProposal = mutation({
  args: { token: v.string(), matchId: v.id("matches"), missionKey: v.string(), accept: v.boolean() },
  returns: v.object({ result: resultValidator }),
  handler: async (ctx, { token, matchId, missionKey, accept }) => {
    const me = await requireMe(ctx, token);
    const { match, side } = await requireMyMatch(ctx, me._id, matchId);
    return { result: await answer(ctx, match, side, missionKey, accept) };
  },
});

export const unmatch = mutation({
  args: { token: v.string(), matchId: v.id("matches") },
  returns: v.null(),
  handler: async (ctx, { token, matchId }) => {
    const me = await requireMe(ctx, token);
    const { match } = await requireMyMatch(ctx, me._id, matchId);
    await closeMatch(ctx, match, "unmatch");
    return null;
  },
});
