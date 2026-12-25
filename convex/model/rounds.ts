import { MISSION_TTL_MS, WISHES_IN_DECK } from "../../shared/limits";
import { buildDeck, buildProposalOrder, makeOrders } from "../../shared/rules";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { fail } from "./errors";
import { changeOpenMissions, isAtLimit, nudgeBot } from "./matching";

export type Side = "new" | "local";
export type VoteResult = "saved" | "locked" | "yourLimit";
type Match = Doc<"matches">;
type Round = Doc<"rounds">;

async function tastesIn(ctx: QueryCtx, profileId: Match["newId"], cityId: Match["cityId"]) {
  const stay = await ctx.db
    .query("stays")
    .withIndex("by_profile_city", (q) => q.eq("profileId", profileId).eq("cityId", cityId))
    .unique();
  return { topics: stay?.topics ?? [], wishes: (stay?.wishes ?? []).slice(0, WISHES_IN_DECK) };
}

export async function createRound(ctx: MutationCtx, match: Match) {
  const done = await ctx.db
    .query("missions")
    .withIndex("by_match", (q) => q.eq("matchId", match._id).eq("status", "done"))
    .collect();
  const newcomer = await tastesIn(ctx, match.newId, match.cityId);
  const local = await tastesIn(ctx, match.localId, match.cityId);
  const groups = buildDeck(
    {
      cityId: match.cityId,
      newTopics: newcomer.topics,
      localTopics: local.topics,
      wished: [...newcomer.wishes, ...local.wishes],
      doneKeys: done.map((mission) => mission.missionKey),
      isFirst: match.doneCount === 0,
    },
    Math.random,
  );
  const roundId = await ctx.db.insert("rounds", {
    world: match.world,
    matchId: match._id,
    deck: groups.flat(),
    ...makeOrders<string>(groups, Math.random),
    newVotes: {},
    localVotes: {},
    proposalIndex: 0,
  });
  await ctx.db.patch("matches", match._id, { roundId });
  await nudgeBot(ctx, match, { type: "round" });
}

/** Fixes the mission, unless one of the two has no free slot: then it waits. */
export async function tryLock(ctx: MutationCtx, match: Match, round: Round, key: string): Promise<boolean> {
  if ((await isAtLimit(ctx, match.newId)) || (await isAtLimit(ctx, match.localId))) {
    if (!round.pendingKey) await ctx.db.patch("rounds", round._id, { pendingKey: key, pendingSince: Date.now() });
    return false;
  }
  const now = Date.now();
  const missionId = await ctx.db.insert("missions", {
    world: match.world,
    matchId: match._id,
    cityId: match.cityId,
    missionKey: key,
    newId: match.newId,
    localId: match.localId,
    status: "open",
    lockedAt: now,
    endsAt: now + MISSION_TTL_MS,
    newShareOk: false,
    localShareOk: false,
  });
  await ctx.db.delete("rounds", round._id);
  await ctx.db.patch("matches", match._id, {
    missionId,
    chatOpen: true,
    roundId: undefined,
    expiresAt: undefined,
    remainingMs: undefined,
    expiresSoon: false,
    lastActivityAt: now,
  });
  await changeOpenMissions(ctx, match.newId, 1);
  await changeOpenMissions(ctx, match.localId, 1);
  await nudgeBot(ctx, match, { type: "locked" });
  return true;
}

async function lockResult(ctx: MutationCtx, match: Match, round: Round, side: Side, key: string): Promise<VoteResult> {
  if (await tryLock(ctx, match, round, key)) return "locked";
  return (await isAtLimit(ctx, side === "new" ? match.newId : match.localId)) ? "yourLimit" : "saved";
}

async function openRound(ctx: QueryCtx, match: Match): Promise<Round> {
  return (match.roundId && (await ctx.db.get("rounds", match.roundId))) || fail("STALE");
}

const votesField = (side: Side) => (side === "new" ? "newVotes" : "localVotes");
const otherSide = (side: Side): Side => (side === "new" ? "local" : "new");
const bothYes = (round: Round, key: string) => round.newVotes[key] === true && round.localVotes[key] === true;

export async function castVote(ctx: MutationCtx, match: Match, side: Side, key: string, yes: boolean): Promise<VoteResult> {
  const round = await openRound(ctx, match);
  if (!round.deck.includes(key)) fail("INVALID_INPUT", "missionKey");
  if (round.proposalOrder) fail("STALE");
  if (key in round[votesField(side)]) return "saved";

  const votes = { ...round[votesField(side)], [key]: yes };
  await ctx.db.patch("rounds", round._id, { [votesField(side)]: votes });
  const next = (await ctx.db.get("rounds", round._id))!;
  if (yes && next[votesField(otherSide(side))][key]) return await lockResult(ctx, match, next, side, key);

  const allVoted = next.deck.every((card) => card in next.newVotes && card in next.localVotes);
  if (allVoted && !next.pendingKey) {
    await ctx.db.patch("rounds", round._id, {
      proposalOrder: buildProposalOrder(next.deck, next.newVotes, next.localVotes),
      proposalIndex: 0,
    });
    await nudgeBot(ctx, match, { type: "proposal" });
  }
  return "saved";
}

export async function answerProposal(ctx: MutationCtx, match: Match, side: Side, key: string, accept: boolean): Promise<VoteResult> {
  const round = await openRound(ctx, match);
  if (!round.proposalOrder || round.proposalOrder[round.proposalIndex] !== key) fail("STALE");

  if (accept) {
    await ctx.db.patch("rounds", round._id, { [votesField(side)]: { ...round[votesField(side)], [key]: true } });
    const next = (await ctx.db.get("rounds", round._id))!;
    return bothYes(next, key) ? await lockResult(ctx, match, next, side, key) : "saved";
  }

  const proposalIndex = (round.proposalIndex + 1) % round.proposalOrder.length;
  await ctx.db.patch("rounds", round._id, { proposalIndex, pendingKey: undefined, pendingSince: undefined });
  const next = (await ctx.db.get("rounds", round._id))!;
  const proposed = round.proposalOrder[proposalIndex];
  if (bothYes(next, proposed)) return await lockResult(ctx, match, next, side, proposed);
  await nudgeBot(ctx, match, { type: "proposal" });
  return "saved";
}

export type Phase = "empty" | "yourLimit" | "proposal" | "voting" | "waiting";

/** What one person sees. Someone below the limit can never tell that a double yes is waiting. */
export function roundView(round: Round, side: Side, atLimit: boolean) {
  const votes = round[votesField(side)];
  const order = side === "new" ? round.newOrder : round.localOrder;
  const cards = order.filter((key) => !(key in votes));
  const proposed = round.proposalOrder?.[round.proposalIndex] ?? null;

  let phase: Phase = cards.length > 0 ? "voting" : "waiting";
  let key: string | null = null;
  if (round.deck.length === 0) phase = "empty";
  else if (round.pendingKey && atLimit) [phase, key] = ["yourLimit", round.pendingKey];
  else if (proposed) [phase, key] = ["proposal", proposed];

  return {
    total: round.deck.length,
    voted: round.deck.length - cards.length,
    phase,
    cards,
    key,
    iAccepted: key !== null && votes[key] === true,
  };
}
