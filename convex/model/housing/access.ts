import { HOUSING_SAVES_MAX } from "../../../shared/housing/limits";
import { SOURCE_IDS } from "../../../shared/housing/types";
import type { QueryCtx } from "../../_generated/server";
import { fail } from "../errors";
import { getMe, hashToken, isToken } from "../session";

/** Looking for a home needs a key and no profile. The world still comes from the server: only a demo person sees samples. */
export async function homeSeeker(ctx: QueryCtx, token: string) {
  if (!isToken(token)) return null;
  return { world: (await getMe(ctx, token))?.world ?? "real", owner: await hashToken(token) };
}

export const requireSeeker = async (ctx: QueryCtx, token: string) => (await homeSeeker(ctx, token)) ?? fail("INVALID_INPUT", "token");

export async function savesOf(ctx: QueryCtx, owner: string) {
  return await ctx.db
    .query("savedHomes")
    .withIndex("by_owner", (q) => q.eq("owner", owner))
    // Two saves can end up in one group, so there may be more rows than homes.
    .take(HOUSING_SAVES_MAX * SOURCE_IDS.length);
}
