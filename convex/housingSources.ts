import { v } from "convex/values";
import { SWEEP_BATCH } from "../shared/limits";
import { internalMutation } from "./_generated/server";
import * as lifecycle from "./model/housing/lifecycle";
import { failureValidator, offerFields, sourceValidator } from "./model/housing/validators";

// Internal only: no phone can feed, withdraw or revoke listings.

const where = { world: v.string(), source: sourceValidator };

export const applySnapshot = internalMutation({
  args: { ...where, offers: v.array(v.object(offerFields)), takenAt: v.number(), complete: v.boolean(), confirmedEmpty: v.optional(v.boolean()) },
  returns: v.null(),
  handler: async (ctx, { world, source, ...snapshot }) => {
    await lifecycle.applySnapshot(ctx, world, source, snapshot);
    return null;
  },
});

export const reportFailure = internalMutation({
  args: { ...where, failure: v.optional(failureValidator) },
  returns: v.null(),
  handler: async (ctx, { world, source, failure }) => {
    await lifecycle.reportFailure(ctx, world, source, failure);
    return null;
  },
});

export const revoke = internalMutation({
  args: where,
  returns: v.null(),
  handler: async (ctx, { world, source }) => {
    await lifecycle.revoke(ctx, world, source);
    return null;
  },
});

/** The source itself says these are gone. */
export const withdrawOffers = internalMutation({
  args: { ...where, externalIds: v.array(v.string()) },
  returns: v.null(),
  handler: async (ctx, { world, source, externalIds }) => {
    for (const externalId of externalIds) {
      const offer = await ctx.db
        .query("housingOffers")
        .withIndex("by_key", (q) => q.eq("world", world).eq("source", source).eq("externalId", externalId))
        .unique();
      if (offer) await lifecycle.withdraw(ctx, offer);
    }
    return null;
  },
});

export const expireOffer = internalMutation({
  args: { id: v.id("housingOffers") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await lifecycle.expire(ctx, id, Date.now());
    return null;
  },
});

export const sweep = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const now = Date.now();
    const expired = await ctx.db
      .query("housingOffers")
      .withIndex("by_expiry", (q) => q.eq("status", "active").gt("expiresAt", 0).lte("expiresAt", now))
      .take(SWEEP_BATCH);
    for (const offer of expired) await lifecycle.expire(ctx, offer._id, now);
    for (const source of await ctx.db.query("housingSources").take(SWEEP_BATCH)) await lifecycle.markStale(ctx, source, now);
    return null;
  },
});
