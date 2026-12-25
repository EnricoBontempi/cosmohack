import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { fail } from "./errors";
import type { Side } from "./rounds";
import { requireMe } from "./session";

export function sideOf(match: Doc<"matches">, profileId: Id<"profiles">): Side | null {
  if (match.newId === profileId) return "new";
  return match.localId === profileId ? "local" : null;
}

/** The match, only for its two people and only while it is active. */
export async function findMyMatch(ctx: QueryCtx, me: Id<"profiles">, matchId: Id<"matches">) {
  const match = await ctx.db.get("matches", matchId);
  const side = match && sideOf(match, me);
  return match && side && match.status === "active" ? { match, side } : null;
}

// "Does not exist" and "is not yours" give the same error.
export async function requireMyMatch(ctx: QueryCtx, me: Id<"profiles">, matchId: Id<"matches">) {
  return (await findMyMatch(ctx, me, matchId)) ?? fail("NOT_FOUND");
}

/** An open mission of an active match that I am part of. */
export async function requireOpenMission(ctx: QueryCtx, token: string, missionId: Id<"missions">) {
  const me = await requireMe(ctx, token);
  const mission = (await ctx.db.get("missions", missionId)) ?? fail("NOT_FOUND");
  const { match, side } = await requireMyMatch(ctx, me._id, mission.matchId);
  if (mission.status !== "open") fail("MISSION_NOT_OPEN");
  return { me, match, mission, side };
}
