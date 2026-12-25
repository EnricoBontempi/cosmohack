import { MATCH_TTL_MS, MAX_OPEN_MISSIONS } from "../../shared/limits";
import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { createRound, tryLock } from "./rounds";
import type { Person } from "./session";

/** One row per couple, forever: the same key whoever said yes first. */
export function pairKey(a: Id<"profiles">, b: Id<"profiles">): string {
  return [a, b].sort().join("|");
}

export async function findMatch(ctx: QueryCtx, a: Id<"profiles">, b: Id<"profiles">): Promise<Doc<"matches"> | null> {
  return await ctx.db
    .query("matches")
    .withIndex("by_pair", (q) => q.eq("pairKey", pairKey(a, b)))
    .unique();
}

export async function createMatch(ctx: MutationCtx, a: Person, b: Person): Promise<Id<"matches">> {
  const existing = await findMatch(ctx, a.profile._id, b.profile._id);
  if (existing) return existing._id;
  const [newcomer, local] = a.stay.role === "new" ? [a, b] : [b, a];
  const matchId = await ctx.db.insert("matches", {
    world: a.profile.world,
    cityId: a.stay.cityId,
    newId: newcomer.profile._id,
    localId: local.profile._id,
    pairKey: pairKey(a.profile._id, b.profile._id),
    status: "active",
    chatOpen: false,
    remainingMs: MATCH_TTL_MS,
    expiresSoon: false,
    doneCount: 0,
    lastActivityAt: Date.now(),
  });
  await createRound(ctx, (await ctx.db.get("matches", matchId))!);
  await refreshTimer(ctx, matchId);
  return matchId;
}

export async function getUsage(ctx: QueryCtx, profileId: Id<"profiles">): Promise<Doc<"usage">> {
  const usage = await ctx.db
    .query("usage")
    .withIndex("by_profile", (q) => q.eq("profileId", profileId))
    .unique();
  return usage!;
}

export async function isAtLimit(ctx: QueryCtx, profileId: Id<"profiles">): Promise<boolean> {
  return (await getUsage(ctx, profileId)).openMissions >= MAX_OPEN_MISSIONS;
}

export async function activeMatches(ctx: QueryCtx, profileId: Id<"profiles">): Promise<Doc<"matches">[]> {
  const asNew = await ctx.db
    .query("matches")
    .withIndex("by_new", (q) => q.eq("newId", profileId).eq("status", "active"))
    .collect();
  const asLocal = await ctx.db
    .query("matches")
    .withIndex("by_local", (q) => q.eq("localId", profileId).eq("status", "active"))
    .collect();
  return [...asNew, ...asLocal];
}

/** The 72 hours only run while both people could actually lock a mission. */
export async function refreshTimer(ctx: MutationCtx, matchId: Id<"matches">) {
  const match = (await ctx.db.get("matches", matchId))!;
  const running = !(await isAtLimit(ctx, match.newId)) && !(await isAtLimit(ctx, match.localId));
  if (running && match.remainingMs !== undefined) {
    await ctx.db.patch("matches", matchId, { expiresAt: Date.now() + match.remainingMs, remainingMs: undefined });
  } else if (!running && match.expiresAt !== undefined) {
    await ctx.db.patch("matches", matchId, { remainingMs: match.expiresAt - Date.now(), expiresAt: undefined });
  }
}

export async function changeOpenMissions(ctx: MutationCtx, profileId: Id<"profiles">, delta: number) {
  const usage = await getUsage(ctx, profileId);
  const next = usage.openMissions + delta;
  await ctx.db.patch("usage", usage._id, { openMissions: next });
  if (usage.openMissions >= MAX_OPEN_MISSIONS === next >= MAX_OPEN_MISSIONS) return;
  for (const match of await activeMatches(ctx, profileId)) {
    if (!match.chatOpen) await refreshTimer(ctx, match._id);
  }
}

/** Locks double yeses that were waiting for a free slot, oldest first. */
export async function tryPending(ctx: MutationCtx, profileId: Id<"profiles">) {
  const waiting = [];
  for (const match of await activeMatches(ctx, profileId)) {
    const round = match.roundId && (await ctx.db.get("rounds", match.roundId));
    if (round?.pendingKey) waiting.push({ match, round, since: round.pendingSince ?? 0 });
  }
  waiting.sort((a, b) => a.since - b.since);
  for (const { match, round } of waiting) {
    if (await isAtLimit(ctx, profileId)) return;
    await tryLock(ctx, match, round, round.pendingKey!);
  }
}

export type BotEvent =
  | { type: "round" }
  | { type: "proposal" }
  | { type: "locked" }
  | { type: "message"; from: Id<"profiles">; text: string }
  | { type: "meeting"; from: Id<"profiles"> }
  | { type: "code"; from: Id<"profiles"> };

export async function botIn(ctx: QueryCtx, match: Doc<"matches">): Promise<Id<"profiles"> | null> {
  for (const id of [match.newId, match.localId]) {
    if ((await ctx.db.get("profiles", id))?.kind === "bot") return id;
  }
  return null;
}

/** The only place that asks whether someone is a demo character. */
export async function nudgeBot(ctx: MutationCtx, match: Doc<"matches">, event: BotEvent) {
  const botId = await botIn(ctx, match);
  if (!botId || ("from" in event && event.from === botId)) return;
  const args = { matchId: match._id, botId };
  switch (event.type) {
    case "round":
    case "proposal":
      await ctx.scheduler.runAfter(1200, internal.bots.vote, args);
      return;
    case "locked":
      await ctx.scheduler.runAfter(1500, internal.bots.reply, args);
      return;
    case "message":
      await ctx.scheduler.runAfter(1500, internal.bots.reply, { ...args, to: event.text });
      return;
    case "meeting":
      await ctx.scheduler.runAfter(1500, internal.bots.agree, args);
      return;
    case "code":
      // Long enough to see the code before the other "phone" scans it.
      await ctx.scheduler.runAfter(3000, internal.bots.scan, args);
  }
}
