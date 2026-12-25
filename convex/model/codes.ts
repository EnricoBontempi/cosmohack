import { CODE_LENGTH, CODE_TRIES, CODE_TTL_MS } from "../../shared/limits";
import { cleanCode, makeCode } from "../../shared/stampCode";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { nudgeBot } from "./matching";
import { completeMission } from "./missions";

export type RedeemResult = "stamped" | "wrong" | "expired";

async function codeOf(ctx: MutationCtx, missionId: Id<"missions">, by: Id<"profiles">) {
  return await ctx.db
    .query("codes")
    .withIndex("by_mission", (q) => q.eq("missionId", missionId).eq("by", by))
    .unique();
}

/** A fresh code for my screen. The one before stops working. */
export async function showCode(ctx: MutationCtx, match: Doc<"matches">, mission: Doc<"missions">, by: Id<"profiles">) {
  const old = await codeOf(ctx, mission._id, by);
  if (old) await ctx.db.delete("codes", old._id);
  const code = makeCode(crypto.getRandomValues(new Uint8Array(CODE_LENGTH)));
  await ctx.db.insert("codes", { world: mission.world, missionId: mission._id, by, code, expiresAt: Date.now() + CODE_TTL_MS, tries: 0 });
  await nudgeBot(ctx, match, { type: "code", from: by });
  return { code };
}

/** Answers instead of failing: an error would undo the count of wrong tries. */
export async function redeemCode(ctx: MutationCtx, match: Doc<"matches">, mission: Doc<"missions">, me: Id<"profiles">, typed: string): Promise<RedeemResult> {
  const theirs = await codeOf(ctx, mission._id, me === match.newId ? match.localId : match.newId);
  if (!theirs) return "expired";
  if (theirs.expiresAt <= Date.now()) {
    await ctx.db.delete("codes", theirs._id);
    return "expired";
  }
  if (cleanCode(typed) !== theirs.code) {
    if (theirs.tries + 1 >= CODE_TRIES) await ctx.db.delete("codes", theirs._id);
    else await ctx.db.patch("codes", theirs._id, { tries: theirs.tries + 1 });
    return "wrong";
  }
  await completeMission(ctx, match, mission);
  return "stamped";
}
