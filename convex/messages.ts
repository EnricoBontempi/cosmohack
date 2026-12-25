import { v } from "convex/values";
import { MESSAGES_SHOWN } from "../shared/limits";
import { mutation, query } from "./_generated/server";
import { findMyMatch, requireMyMatch } from "./model/access";
import { sendMessage } from "./model/chat";
import { getMe, requireMe } from "./model/session";

export const list = query({
  args: { token: v.string(), matchId: v.id("matches") },
  returns: v.union(v.array(v.object({ id: v.id("messages"), text: v.string(), mine: v.boolean(), at: v.number() })), v.null()),
  handler: async (ctx, { token, matchId }) => {
    const me = await getMe(ctx, token);
    if (!me || !(await findMyMatch(ctx, me._id, matchId))) return null;
    const newest = await ctx.db
      .query("messages")
      .withIndex("by_match", (q) => q.eq("matchId", matchId))
      .order("desc")
      .take(MESSAGES_SHOWN);
    return newest.reverse().map((m) => ({ id: m._id, text: m.text, mine: m.from === me._id, at: m._creationTime }));
  },
});

export const send = mutation({
  args: { token: v.string(), matchId: v.id("matches"), text: v.string() },
  returns: v.null(),
  handler: async (ctx, { token, matchId, text }) => {
    const me = await requireMe(ctx, token);
    const { match } = await requireMyMatch(ctx, me._id, matchId);
    await sendMessage(ctx, me._id, match, text);
    return null;
  },
});
