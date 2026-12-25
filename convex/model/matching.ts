import { MATCH_TTL_MS } from "../../shared/limits";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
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
  return await ctx.db.insert("matches", {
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
}
