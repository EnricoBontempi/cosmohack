import { v } from "convex/values";
import { REAL_IDS, type RealId } from "../shared/housing/types";
import { internal } from "./_generated/api";
import { internalAction, internalMutation } from "./_generated/server";
import * as lifecycle from "./model/housing/lifecycle";
import { readMilanHousing } from "./model/housing/providers/milanhousing";
import { readMilanolocare } from "./model/housing/providers/milanolocare";
import { politeReader, SourceError, type Provider } from "./model/housing/providers/reader";
import { realSourceValidator } from "./model/housing/validators";

// Reads the real sources into the real world. No phone can call any of this, and scrolling never does.

const PROVIDERS: Record<RealId, Provider> = { milanhousing: readMilanHousing, milanolocare: readMilanolocare };
const WORLD = "real";

/** Switches one source on and reads it. To switch it off: housingSources:revoke. */
export const enable = internalMutation({
  args: { source: realSourceValidator },
  returns: v.null(),
  handler: async (ctx, { source }) => {
    await lifecycle.enable(ctx, WORLD, source);
    await ctx.scheduler.runAfter(0, internal.housingSync.sync, { source });
    return null;
  },
});

export const syncAll = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    for (const source of REAL_IDS) await ctx.scheduler.runAfter(0, internal.housingSync.sync, { source });
    return null;
  },
});

export const begin = internalMutation({
  args: { source: realSourceValidator },
  returns: v.boolean(),
  handler: async (ctx, { source }) => await lifecycle.beginSync(ctx, WORLD, source, Date.now()),
});

export const sync = internalAction({
  args: { source: realSourceValidator },
  returns: v.null(),
  handler: async (ctx, { source }) => {
    if (!(await ctx.runMutation(internal.housingSync.begin, { source }))) return null;
    const takenAt = Date.now();
    try {
      const { offers, complete, skipped } = await PROVIDERS[source](politeReader(), takenAt);
      await ctx.runMutation(internal.housingSources.applySnapshot, { world: WORLD, source, offers, takenAt, complete });
      console.log(`housing ${source}: ${offers.length} listings, ${skipped} skipped, ${complete ? "complete" : "incomplete"}, ${Date.now() - takenAt} ms`);
    } catch (error) {
      const failure = error instanceof SourceError ? error.failure : "changed";
      await ctx.runMutation(internal.housingSources.reportFailure, { world: WORLD, source, failure });
      console.log(`housing ${source}: failed, ${failure}`);
    }
    return null;
  },
});
