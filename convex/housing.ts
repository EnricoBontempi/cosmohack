import { v } from "convex/values";
import { HOUSING_SAVES_MAX } from "../shared/housing/limits";
import type { Id } from "./_generated/dataModel";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { fail } from "./model/errors";
import { housingPerson, requireHousing } from "./model/housing/access";
import { groupValidator, offerViewValidator } from "./model/housing/validators";
import { activeOffers, offerView, toGroups } from "./model/housing/views";

const stateValidator = v.union(v.literal("ok"), v.literal("outside"), v.literal("unavailable"));

export const list = query({
  args: { token: v.string() },
  returns: v.union(v.object({ state: stateValidator, groups: v.array(groupValidator) }), v.null()),
  handler: async (ctx, { token }) => {
    const person = await housingPerson(ctx, token);
    if (!person) return null;
    const { world, cityId } = person;
    if (cityId !== "milan") return { state: "outside" as const, groups: [] };
    const offers = await activeOffers(ctx, world);
    // No source feeds the real app yet, and it never falls back to the samples.
    if (world === "real" && offers.length === 0) return { state: "unavailable" as const, groups: [] };
    return { state: "ok" as const, groups: toGroups(offers) };
  },
});

async function savesOf(ctx: QueryCtx, world: string, profileId: Id<"profiles">) {
  return await ctx.db
    .query("housingSaves")
    .withIndex("by_save", (q) => q.eq("world", world).eq("profileId", profileId).eq("cityId", "milan"))
    .take(HOUSING_SAVES_MAX);
}

/** The newest save first. A home with no offer left keeps only its key, so it can be removed. */
export const saved = query({
  args: { token: v.string() },
  returns: v.union(
    v.object({ state: stateValidator, items: v.array(v.object({ groupKey: v.string(), offers: v.array(offerViewValidator) })) }),
    v.null(),
  ),
  handler: async (ctx, { token }) => {
    const person = await housingPerson(ctx, token);
    if (!person) return null;
    const { world, profileId, cityId } = person;
    if (cityId !== "milan") return { state: "outside" as const, items: [] };
    const groups = toGroups(await activeOffers(ctx, world));
    const items = (await savesOf(ctx, world, profileId)).reverse().map(({ groupKey }) => ({
      groupKey,
      offers: groups.find((group) => group.groupKey === groupKey)?.offers ?? [],
    }));
    return { state: "ok" as const, items };
  },
});

export const setSaved = mutation({
  args: { token: v.string(), groupKey: v.string(), saved: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { token, groupKey, saved }) => {
    const { world, profileId, cityId } = await requireHousing(ctx, token);
    const old = await ctx.db
      .query("housingSaves")
      .withIndex("by_save", (q) => q.eq("world", world).eq("profileId", profileId).eq("cityId", cityId).eq("groupKey", groupKey))
      .unique();
    if (!saved) {
      if (old) await ctx.db.delete("housingSaves", old._id);
      return null;
    }
    if (old) return null;
    const offer = await ctx.db
      .query("housingOffers")
      .withIndex("by_group", (q) => q.eq("world", world).eq("groupKey", groupKey).eq("status", "active"))
      .first();
    if (!offer) fail("NOT_FOUND");
    if ((await savesOf(ctx, world, profileId)).length >= HOUSING_SAVES_MAX) fail("HOUSING_LIMIT");
    await ctx.db.insert("housingSaves", { world, profileId, cityId, groupKey });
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
