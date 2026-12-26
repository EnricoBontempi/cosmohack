import { v } from "convex/values";
import { HOUSING_SAVES_MAX } from "../shared/housing/limits";
import { SOURCES } from "../shared/housing/sources";
import { SOURCE_IDS } from "../shared/housing/types";
import type { Id } from "./_generated/dataModel";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { fail } from "./model/errors";
import { housingPerson, requireHousing } from "./model/housing/access";
import { currentKey, offersOfGroup } from "./model/housing/groups";
import { groupValidator, offerViewValidator } from "./model/housing/validators";
import { activeOffers, offerView, toGroups } from "./model/housing/views";

const stateValidator = v.union(v.literal("ok"), v.literal("outside"), v.literal("unavailable"));

/** Sources whose last reading failed: their listings may be old or missing. */
async function sourcesOf(ctx: QueryCtx, world: string) {
  return await ctx.db
    .query("housingSources")
    .withIndex("by_world", (q) => q.eq("world", world))
    .take(SOURCE_IDS.length);
}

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
    const person = await housingPerson(ctx, token);
    if (!person) return null;
    const { world, cityId } = person;
    if (cityId !== "milan") return { state: "outside" as const, groups: [], notices: [] };
    const sources = await sourcesOf(ctx, world);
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

async function savesOf(ctx: QueryCtx, world: string, profileId: Id<"profiles">) {
  const rows = await ctx.db
    .query("housingSaves")
    .withIndex("by_save", (q) => q.eq("world", world).eq("profileId", profileId).eq("cityId", "milan"))
    // Two saves can end up in one group, so there may be more rows than homes.
    .take(HOUSING_SAVES_MAX * SOURCE_IDS.length);
  const saves = await Promise.all(rows.map(async (row) => ({ ...row, current: await currentKey(ctx, world, row.groupKey) })));
  return saves.sort((a, b) => b._creationTime - a._creationTime);
}

/** The newest save first. A home with no offer to show says why, so it can be removed. */
export const saved = query({
  args: { token: v.string() },
  returns: v.union(
    v.object({
      state: stateValidator,
      items: v.array(
        v.object({ groupKey: v.string(), offers: v.array(offerViewValidator), gone: v.union(v.literal("removed"), v.literal("unknown"), v.null()) }),
      ),
    }),
    v.null(),
  ),
  handler: async (ctx, { token }) => {
    const person = await housingPerson(ctx, token);
    if (!person) return null;
    const { world, profileId, cityId } = person;
    if (cityId !== "milan") return { state: "outside" as const, items: [] };
    const keys = new Set((await savesOf(ctx, world, profileId)).map((save) => save.current));
    const items = await Promise.all(
      [...keys].map(async (groupKey) => {
        const offers = await offersOfGroup(ctx, world, groupKey);
        const active = offers.filter((offer) => offer.status === "active");
        const gone = active.length > 0 ? null : offers.some((offer) => offer.status === "unverified") ? ("unknown" as const) : ("removed" as const);
        return { groupKey, offers: toGroups(active)[0]?.offers ?? [], gone };
      }),
    );
    return { state: "ok" as const, items };
  },
});

export const setSaved = mutation({
  args: { token: v.string(), groupKey: v.string(), saved: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { token, groupKey, saved }) => {
    const { world, profileId, cityId } = await requireHousing(ctx, token);
    const key = await currentKey(ctx, world, groupKey);
    const saves = await savesOf(ctx, world, profileId);
    const same = saves.filter((save) => save.current === key);
    if (!saved) {
      for (const save of same) await ctx.db.delete("housingSaves", save._id);
      return null;
    }
    if (same.length > 0) return null;
    const offers = await offersOfGroup(ctx, world, key);
    if (!offers.some((offer) => offer.status === "active")) fail("NOT_FOUND");
    if (new Set(saves.map((save) => save.current)).size >= HOUSING_SAVES_MAX) fail("HOUSING_LIMIT");
    await ctx.db.insert("housingSaves", { world, profileId, cityId, groupKey: key });
    return null;
  },
});

/** The made-up page a sample listing comes from. Only this world's samples. */
export const sample = query({
  args: { token: v.string(), source: v.string(), externalId: v.string() },
  returns: v.union(offerViewValidator, v.null()),
  handler: async (ctx, { token, source, externalId }) => {
    const person = await housingPerson(ctx, token);
    if (!person || person.cityId !== "milan" || (source !== "sample-a" && source !== "sample-b")) return null;
    const { world } = person;
    const offer = await ctx.db
      .query("housingOffers")
      .withIndex("by_key", (q) => q.eq("world", world).eq("source", source).eq("externalId", externalId))
      .unique();
    return offer && offer.status === "active" ? offerView(offer) : null;
  },
});
