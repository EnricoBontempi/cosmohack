import { v } from "convex/values";
import { cityById } from "../shared/catalog";
import { AGREED, ARRIVED, OPENING, QUICK_ANSWERS, REPLIES, YOU_CHOOSE } from "../shared/demoScript";
import { placeByKey, placesFor } from "../shared/feed";
import { walkPoint } from "../shared/geo";
import { WALK_STEPS } from "../shared/limits";
import { cityClock, cityTime } from "../shared/meeting";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { internalMutation, type MutationCtx, type QueryCtx } from "./_generated/server";
import { findMyMatch } from "./model/access";
import { sendMessage } from "./model/chat";
import { redeemCode } from "./model/codes";
import { savePosition } from "./model/live";
import { botIn } from "./model/matching";
import { loadPerson } from "./model/session";
import { acceptMeeting, proposeMeeting } from "./model/plans";
import { answerProposal, castVote, type Side } from "./model/rounds";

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

/** What the person saved from the feed. A demo character is always up for it. */
async function wishesOf(ctx: QueryCtx, match: Doc<"matches">): Promise<string[]> {
  const people = await Promise.all([match.newId, match.localId].map((id) => loadPerson(ctx, id)));
  return people.flatMap((person) => person?.stay.wishes ?? []);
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
    const wished = await wishesOf(ctx, start.match);
    const theirOrder = start.side === "new" ? start.round.localOrder : start.round.newOrder;
    for (const [index, key] of theirOrder.entries()) {
      const now = await currentRound(ctx, botId, matchId);
      // A vote may have locked the mission or opened a proposal.
      if (!now || now.round._id !== start.round._id || now.round.proposalOrder) break;
      await castVote(ctx, now.match, now.side, key, wished.includes(key) || !SKIPPED_CARDS.includes(index));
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
    if (to === YOU_CHOOSE) await chooseMeeting(ctx, match, mine.side);
    return null;
  },
});

const TOMORROW = 24 * 60 * 60 * 1000;

/** Asked to choose, a demo character proposes the best place for the mission, tomorrow at six. */
async function chooseMeeting(ctx: MutationCtx, match: Doc<"matches">, side: Side) {
  const mission = match.missionId && (await ctx.db.get("missions", match.missionId));
  if (!mission || mission.meeting?.accepted) return;
  const { timeZone } = cityById(mission.cityId)!;
  const at = cityTime(cityClock(Date.now() + TOMORROW, timeZone).day, "18:00", timeZone);
  await proposeMeeting(ctx, match, mission, side, { at, placeKey: placesFor(mission.cityId, mission.missionKey)[0].key });
}

/** Says yes to any day, time and place. */
export const agree = internalMutation({
  args,
  returns: v.null(),
  handler: async (ctx, { matchId, botId }) => {
    const mine = await findMyMatch(ctx, botId, matchId);
    const mission = mine?.match.missionId && (await ctx.db.get("missions", mine.match.missionId));
    const meeting = mission && mission.meeting;
    if (!mine || !mission || !meeting || meeting.accepted || meeting.by === mine.side || meeting.at <= Date.now()) return null;
    await acceptMeeting(ctx, mine.match, mission, mine.side, meeting.version);
    await sendMessage(ctx, botId, mine.match, AGREED);
    return null;
  },
});

/** Simulated: reads the code from the database, where a person would point the camera at it. */
export const scan = internalMutation({
  args,
  returns: v.null(),
  handler: async (ctx, { matchId, botId }) => {
    const mine = await findMyMatch(ctx, botId, matchId);
    const mission = mine?.match.missionId && (await ctx.db.get("missions", mine.match.missionId));
    if (!mine || !mission) return null;
    const shown = await ctx.db
      .query("codes")
      .withIndex("by_mission", (q) => q.eq("missionId", mission._id))
      .first();
    if (shown) await redeemCode(ctx, mine.match, mission, botId, shown.code);
    return null;
  },
});

/** Simulated: one step towards the place, then the next, for as long as the meeting stands. */
export const walk = internalMutation({
  args: { matchId: v.id("matches"), missionId: v.id("missions"), version: v.number(), step: v.number(), stepMs: v.number() },
  returns: v.null(),
  handler: async (ctx, { step, stepMs, ...walkArgs }) => {
    const match = await ctx.db.get("matches", walkArgs.matchId);
    const mission = await ctx.db.get("missions", walkArgs.missionId);
    const botId = match && (await botIn(ctx, match));
    const meeting = mission?.meeting;
    if (!match || !botId || mission?.status !== "open" || !meeting?.accepted || meeting.version !== walkArgs.version) return null;
    const place = meeting.placeKey && placeByKey(mission.cityId, meeting.placeKey);
    if (!place) return null;

    await savePosition(ctx, mission, meeting.at, botId, walkPoint(place, step / WALK_STEPS));
    if (step < WALK_STEPS) await ctx.scheduler.runAfter(stepMs, internal.bots.walk, { ...walkArgs, step: step + 1, stepMs });
    else await sendMessage(ctx, botId, match, ARRIVED);
    return null;
  },
});
