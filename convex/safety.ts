import { v } from "convex/values";
import { REPORT_REASONS } from "../shared/catalog";
import { REPORTS_TO_HIDE } from "../shared/limits";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type MutationCtx } from "./_generated/server";
import { fail } from "./model/errors";
import { separateAfterBlock } from "./model/groupPlans";
import { findMatch } from "./model/matching";
import { closeMatch } from "./model/missions";
import { getMe, requireMe } from "./model/session";

/** The other person, only if they live in my world. */
async function requireOther(ctx: MutationCtx, me: Doc<"profiles">, profileId: Id<"profiles">) {
  const other = await ctx.db.get("profiles", profileId);
  if (!other || other._id === me._id || other.world !== me.world) fail("NOT_FOUND");
  return other;
}

/** Hides the two from each other and closes what they had. The other person is not told. */
async function blockPerson(ctx: MutationCtx, me: Doc<"profiles">, other: Doc<"profiles">) {
  const row = { world: me.world, from: me._id, to: other._id };
  const blocked = await ctx.db
    .query("blocks")
    .withIndex("by_from_to", (q) => q.eq("from", me._id).eq("to", other._id))
    .first();
  if (!blocked) await ctx.db.insert("blocks", row);

  // Counts as seen, so an unblock never brings the card back.
  const swiped = await ctx.db
    .query("swipes")
    .withIndex("by_from_to", (q) => q.eq("from", me._id).eq("to", other._id))
    .first();
  if (swiped) await ctx.db.patch("swipes", swiped._id, { blocked: true });
  else await ctx.db.insert("swipes", { ...row, yes: false, blocked: true });

  const match = await findMatch(ctx, me._id, other._id);
  if (match?.status === "active") await closeMatch(ctx, match, "block");
  await separateAfterBlock(ctx, me, other);
}

export const block = mutation({
  args: { token: v.string(), profileId: v.id("profiles") },
  returns: v.null(),
  handler: async (ctx, { token, profileId }) => {
    const me = await requireMe(ctx, token);
    await blockPerson(ctx, me, await requireOther(ctx, me, profileId));
    return null;
  },
});

export const unblock = mutation({
  args: { token: v.string(), profileId: v.id("profiles") },
  returns: v.null(),
  handler: async (ctx, { token, profileId }) => {
    const me = await requireMe(ctx, token);
    const blocked = await ctx.db
      .query("blocks")
      .withIndex("by_from_to", (q) => q.eq("from", me._id).eq("to", profileId))
      .first();
    if (blocked) await ctx.db.delete("blocks", blocked._id);
    return null;
  },
});

export const blocked = query({
  args: { token: v.string() },
  returns: v.union(v.array(v.object({ profileId: v.id("profiles"), nickname: v.string() })), v.null()),
  handler: async (ctx, { token }) => {
    const me = await getMe(ctx, token);
    if (!me) return null;
    const rows = await ctx.db
      .query("blocks")
      .withIndex("by_from_to", (q) => q.eq("from", me._id))
      .collect();
    const people = await Promise.all(rows.map((row) => ctx.db.get("profiles", row.to)));
    return people.flatMap((person) => (person ? [{ profileId: person._id, nickname: person.nickname }] : []));
  },
});

export const report = mutation({
  args: { token: v.string(), profileId: v.id("profiles"), reason: v.string() },
  returns: v.null(),
  handler: async (ctx, { token, profileId, reason }) => {
    const me = await requireMe(ctx, token);
    const other = await requireOther(ctx, me, profileId);
    if (!REPORT_REASONS.some((r) => r.key === reason)) fail("INVALID_INPUT", "reason");

    const mine = await ctx.db
      .query("reports")
      .withIndex("by_from_to", (q) => q.eq("from", me._id).eq("to", other._id))
      .first();
    if (!mine) await ctx.db.insert("reports", { world: me.world, from: me._id, to: other._id, reason });

    // One row per couple, so this counts different people.
    const reports = await ctx.db
      .query("reports")
      .withIndex("by_to", (q) => q.eq("to", other._id))
      .take(REPORTS_TO_HIDE);
    if (reports.length >= REPORTS_TO_HIDE) await ctx.db.patch("profiles", other._id, { hidden: true });

    await blockPerson(ctx, me, other);
    return null;
  },
});
