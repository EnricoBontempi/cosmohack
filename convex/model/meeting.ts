import type { Side } from "../../shared/rules";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";

async function blockedOneWay(ctx: QueryCtx, from: Id<"profiles">, to: Id<"profiles">): Promise<boolean> {
  const block = await ctx.db
    .query("blocks")
    .withIndex("by_from_to", (q) => q.eq("from", from).eq("to", to))
    .first();
  return block !== null;
}

export async function isBlocked(ctx: QueryCtx, a: Id<"profiles">, b: Id<"profiles">): Promise<boolean> {
  return (await blockedOneWay(ctx, a, b)) || (await blockedOneWay(ctx, b, a));
}

export function loadSide(profile: Doc<"profiles">, stay: Doc<"stays">): Side {
  return {
    world: profile.world,
    cityId: stay.cityId,
    role: stay.role,
    paused: profile.paused,
    hidden: profile.hidden,
    gender: profile.gender,
    languages: profile.languages,
    topics: stay.topics,
    filters: profile.filters,
  };
}
