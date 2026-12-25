import { v } from "convex/values";
import { OPENING, QUICK_ANSWERS, REPLIES } from "../shared/demoScript";
import type { Id } from "./_generated/dataModel";
import { internalMutation, type QueryCtx } from "./_generated/server";
import { findMyMatch } from "./model/access";
import { sendMessage } from "./model/chat";
import { confirmDone } from "./model/missions";
import { answerProposal, castVote } from "./model/rounds";

// Demo characters act through the same functions as people, and re-read the state before each move.

const args = { matchId: v.id("matches"), botId: v.id("profiles") };
// Positions in the order the person sees. Never the first card: seeing one pass, and then
// one that you both like, is what makes the game clear.
const SKIPPED_CARDS = [0, 2, 3];

async function currentRound(ctx: QueryCtx, botId: Id<"profiles">, matchId: Id<"matches">) {
  const mine = await findMyMatch(ctx, botId, matchId);
  const round = mine?.match.roundId && (await ctx.db.get("rounds", mine.match.roundId));
  return mine && round ? { ...mine, round } : null;
}

/** Votes the whole deck, or accepts the proposal on the table. */
export const vote = internalMutation({
  args,
  returns: v.null(),
  handler: async (ctx, { matchId, botId }) => {
    const start = await currentRound(ctx, botId, matchId);
    if (!start) return null;
    const proposed = start.round.proposalOrder?.[start.round.proposalIndex];
    if (proposed) {
      await answerProposal(ctx, start.match, start.side, proposed, true);
      return null;
    }
    const theirOrder = start.side === "new" ? start.round.localOrder : start.round.newOrder;
    for (const [index, key] of theirOrder.entries()) {
      const now = await currentRound(ctx, botId, matchId);
      // A vote may have locked the mission or opened a proposal.
      if (!now || now.round._id !== start.round._id || now.round.proposalOrder) break;
      await castVote(ctx, now.match, now.side, key, !SKIPPED_CARDS.includes(index));
    }
    return null;
  },
});

/** Writes first when a mission locks, and answers when written to. */
export const reply = internalMutation({
  args: { ...args, to: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, { matchId, botId, to }) => {
    const mine = await findMyMatch(ctx, botId, matchId);
    if (!mine?.match.chatOpen) return null;
    const { match } = mine;

    let text: string;
    if (to === undefined) {
      if (!match.missionId) return null;
      text = OPENING[match.doneCount % OPENING.length];
    } else {
      const messages = await ctx.db
        .query("messages")
        .withIndex("by_match", (q) => q.eq("matchId", matchId))
        .collect();
      const written = messages.filter((m) => m.from === botId).length;
      text = QUICK_ANSWERS[to] ?? REPLIES[written % REPLIES.length];
    }
    await sendMessage(ctx, botId, match, text);
    return null;
  },
});

export const confirm = internalMutation({
  args,
  returns: v.null(),
  handler: async (ctx, { matchId, botId }) => {
    const mine = await findMyMatch(ctx, botId, matchId);
    const mission = mine?.match.missionId && (await ctx.db.get("missions", mine.match.missionId));
    if (!mine || !mission || mission.status !== "open") return null;
    // Only answer a confirmation that is still there.
    const theirs = mine.side === "new" ? mission.localDoneAt : mission.newDoneAt;
    if (theirs !== undefined) await confirmDone(ctx, mine.match, mission, mine.side);
    return null;
  },
});
