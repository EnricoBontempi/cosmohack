import { v } from "convex/values";
import { WISHES_MAX } from "../shared/limits";
import { missionsIn } from "../shared/missions";
import { mutation, type MutationCtx } from "./_generated/server";
import { fail } from "./model/errors";
import { loadPerson, requireMe } from "./model/session";

// A saved mission opens the next deck I share with someone. Only I know that I saved it.

async function requireStay(ctx: MutationCtx, token: string) {
  const me = await requireMe(ctx, token);
  return ((await loadPerson(ctx, me._id)) ?? fail("NO_PROFILE")).stay;
}

export const add = mutation({
  args: { token: v.string(), missionKey: v.string() },
  returns: v.null(),
  handler: async (ctx, { token, missionKey }) => {
    const stay = await requireStay(ctx, token);
    if (!missionsIn(stay.cityId).some((mission) => mission.key === missionKey)) fail("INVALID_INPUT", "missionKey");
    const others = (stay.wishes ?? []).filter((key) => key !== missionKey);
    await ctx.db.patch("stays", stay._id, { wishes: [missionKey, ...others].slice(0, WISHES_MAX) });
    return null;
  },
});

export const remove = mutation({
  args: { token: v.string(), missionKey: v.string() },
  returns: v.null(),
  handler: async (ctx, { token, missionKey }) => {
    const stay = await requireStay(ctx, token);
    await ctx.db.patch("stays", stay._id, { wishes: (stay.wishes ?? []).filter((key) => key !== missionKey) });
    return null;
  },
});
