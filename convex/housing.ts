import { v } from "convex/values";
import { HOUSING_SAVES_MAX } from "../shared/housing/limits";
import { SOURCES } from "../shared/housing/sources";
import { SOURCE_IDS } from "../shared/housing/types";
import type { Doc } from "./_generated/dataModel";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { fail } from "./model/errors";
import { homeSeeker, requireSeeker, savesOf } from "./model/housing/access";
import { currentKey, offersOfGroup } from "./model/housing/groups";
import { groupValidator, offerViewValidator } from "./model/housing/validators";
import { activeOffers, offerView, toGroups } from "./model/housing/views";

/** `off`: no real source is switched on here. `unavailable`: some are, but none can be vouched for right now. */
const stateValidator = v.union(v.literal("ok"), v.literal("off"), v.literal("unavailable"));

async function sourcesOf(ctx: QueryCtx, world: string) {
  return await ctx.db
    .query("housingSources")
    .withIndex("by_world", (q) => q.eq("world", world))
    .take(SOURCE_IDS.length);
}

const isOn = (source: Doc<"housingSources">) => source.status !== "revoked";

/** Whether this copy of UniLife shows real homes at all. The first page asks before promising any. */
export const open = query({
  args: {},
  returns: v.boolean(),
  handler: async (ctx) => (await sourcesOf(ctx, "real")).some(isOn),
});

export const list = query({
  args: { token: v.string() },
  returns: v.union(
    v.object({
      state: stateValidator,
      groups: v.array(groupValidator),
      notices: v.array(v.object({ sourceName: v.string(), lastSuccessAt: v.union(v.number(), v.null()) })),
    }),
    v.null(),
  ),
  handler: async (ctx, { token }) => {
    const seeker = await homeSeeker(ctx, token);
    if (!seeker) return null;
    const { world } = seeker;
    const sources = await sourcesOf(ctx, world);
    if (world === "real" && !sources.some(isOn)) return { state: "off" as const, groups: [], notices: [] };
    // Sources whose last reading failed: their listings may be old or missing.
    const notices = sources
      .filter((source) => source.status === "failing")
      .map((source) => ({ sourceName: SOURCES[source.source].name, lastSuccessAt: source.lastSuccessAt ?? null }));
    const offers = await activeOffers(ctx, world);
    // Nothing to show is "no listings" only if somebody healthy says so. The real app never falls back to the samples.
    const reliable = sources.length > 0 ? sources.some((source) => source.status === "ok") : world !== "real";
    if (offers.length === 0 && !reliable) return { state: "unavailable" as const, groups: [], notices };
    return { state: "ok" as const, groups: toGroups(offers), notices };
  },
});

/** The saves of one person, each with the group its home is in today. */
async function currentSaves(ctx: QueryCtx, world: string, owner: string) {
  const saves = await Promise.all((await savesOf(ctx, owner)).map(async (row) => ({ ...row, current: await currentKey(ctx, world, row.groupKey) })));
  return saves.sort((a, b) => b._creationTime - a._creationTime);
}

/** The newest save first. A home with no offer to show says why, so it can be removed. */
export const saved = query({
  args: { token: v.string() },
  returns: v.union(
    v.object({
      items: v.array(
        v.object({ groupKey: v.string(), offers: v.array(offerViewValidator), gone: v.union(v.literal("removed"), v.literal("unknown"), v.null()) }),
      ),
    }),
    v.null(),
  ),
  handler: async (ctx, { token }) => {
    const seeker = await homeSeeker(ctx, token);
    if (!seeker) return null;
    const { world, owner } = seeker;
    const keys = new Set((await currentSaves(ctx, world, owner)).map((save) => save.current));
    const items = await Promise.all(
      [...keys].map(async (groupKey) => {
        const offers = await offersOfGroup(ctx, world, groupKey);
        const active = offers.filter((offer) => offer.status === "active");
        const gone = active.length > 0 ? null : offers.some((offer) => offer.status === "unverified") ? ("unknown" as const) : ("removed" as const);
        return { groupKey, offers: toGroups(active)[0]?.offers ?? [], gone };
      }),
    );
    return { items };
  },
});

export const setSaved = mutation({
  args: { token: v.string(), groupKey: v.string(), saved: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { token, groupKey, saved }) => {
    const { world, owner } = await requireSeeker(ctx, token);
    const key = await currentKey(ctx, world, groupKey);
    const saves = await currentSaves(ctx, world, owner);
    const same = saves.filter((save) => save.current === key);
    if (!saved) {
      for (const save of same) await ctx.db.delete("savedHomes", save._id);
      return null;
    }
    if (same.length > 0) return null;
    const offers = await offersOfGroup(ctx, world, key);
    if (!offers.some((offer) => offer.status === "active")) fail("NOT_FOUND");
    if (new Set(saves.map((save) => save.current)).size >= HOUSING_SAVES_MAX) fail("HOUSING_LIMIT");
    await ctx.db.insert("savedHomes", { world, owner, groupKey: key });
    return null;
  },
});

/** For whoever has no profile to delete: this is all we hold about them. */
export const forgetSaved = mutation({
  args: { token: v.string() },
  returns: v.null(),
  handler: async (ctx, { token }) => {
    const { owner } = await requireSeeker(ctx, token);
    for (const save of await savesOf(ctx, owner)) await ctx.db.delete("savedHomes", save._id);
    return null;
  },
});

/** The made-up page a sample listing comes from. Only this world's samples. */
export const sample = query({
  args: { token: v.string(), source: v.string(), externalId: v.string() },
  returns: v.union(offerViewValidator, v.null()),
  handler: async (ctx, { token, source, externalId }) => {
    const seeker = await homeSeeker(ctx, token);
    if (!seeker || (source !== "sample-a" && source !== "sample-b")) return null;
    const { world } = seeker;
    const offer = await ctx.db
      .query("housingOffers")
      .withIndex("by_key", (q) => q.eq("world", world).eq("source", source).eq("externalId", externalId))
      .unique();
    return offer && offer.status === "active" ? offerView(offer) : null;
  },
});
