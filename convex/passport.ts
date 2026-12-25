import { v } from "convex/values";
import { guideLevel, topCompliments } from "../shared/rules";
import { query } from "./_generated/server";
import { getMe, loadPerson } from "./model/session";
import { cityValidator } from "./model/validators";

const passportValidator = v.union(
  v.object({
    role: v.literal("new"),
    cityId: cityValidator,
    cities: v.array(cityValidator),
    stamps: v.array(v.object({ missionKey: v.string(), at: v.number(), placeKey: v.union(v.string(), v.null()) })),
  }),
  v.object({
    role: v.literal("local"),
    cityId: cityValidator,
    cities: v.array(cityValidator),
    guidedCount: v.number(),
    level: v.string(),
    nextLevelAt: v.union(v.number(), v.null()),
    countries: v.array(v.string()),
    topCompliments: v.array(v.string()),
  }),
  v.null(),
);

export const get = query({
  args: { token: v.string(), cityId: v.optional(cityValidator) },
  returns: passportValidator,
  handler: async (ctx, { token, cityId }) => {
    const found = await getMe(ctx, token);
    const me = found && (await loadPerson(ctx, found._id));
    if (!me) return null;
    const profileId = me.profile._id;

    const stays = await ctx.db
      .query("stays")
      .withIndex("by_profile_city", (q) => q.eq("profileId", profileId))
      .collect();
    const stay = stays.find((s) => s.cityId === (cityId ?? me.stay.cityId));
    if (!stay) return null;
    const cities = stays.map((s) => s.cityId);

    if (stay.role === "new") {
      const stamps = await ctx.db
        .query("stamps")
        .withIndex("by_profile_city", (q) => q.eq("profileId", profileId).eq("cityId", stay.cityId))
        .collect();
      return {
        role: "new" as const,
        cityId: stay.cityId,
        cities,
        stamps: stamps.map((s) => ({ missionKey: s.missionKey, at: s._creationTime, placeKey: s.placeKey ?? null })),
      };
    }

    const guided = await ctx.db
      .query("guided")
      .withIndex("by_local", (q) => q.eq("localId", profileId).eq("cityId", stay.cityId))
      .collect();
    guided.sort((a, b) => a._creationTime - b._creationTime);
    const { level, nextAt } = guideLevel(stay.guidedCount);
    return {
      role: "local" as const,
      cityId: stay.cityId,
      cities,
      guidedCount: stay.guidedCount,
      level,
      nextLevelAt: nextAt,
      countries: [...new Set(guided.map((g) => g.country))],
      topCompliments: topCompliments(stay.compliments),
    };
  },
});
