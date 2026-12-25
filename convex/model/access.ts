import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { fail } from "./errors";
import type { Side } from "./rounds";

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
