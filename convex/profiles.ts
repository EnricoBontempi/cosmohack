import { v } from "convex/values";
import { dayOf } from "../shared/rules";
import { mutation, query } from "./_generated/server";
import { photoUrl } from "./model/photos";
import { getMe, loadPerson, requireMe } from "./model/session";
import { meValidator } from "./model/validators";

export const me = query({
  args: { token: v.string() },
  returns: v.union(meValidator, v.null()),
  handler: async (ctx, { token }) => {
    const found = await getMe(ctx, token);
    const person = found && (await loadPerson(ctx, found._id));
    if (!person) return null;
    const { profile, stay, usage } = person;

    const stays = await ctx.db
      .query("stays")
      .withIndex("by_profile_city", (q) => q.eq("profileId", profile._id))
      .collect();
    const photos = await Promise.all(
      profile.photos.map(async (photo) => ({
        storageId: photo.storageId ?? null,
        path: photo.path ?? null,
        url: (await photoUrl(ctx, photo)) ?? "",
      })),
    );
    const demo = profile.world !== "real";

    return {
      profileId: profile._id,
      demo,
      worldId: demo ? profile.world : null,
      nickname: profile.nickname,
      gender: profile.gender,
      homeCountry: profile.homeCountry,
      homeCity: profile.homeCity,
      homeUniversity: profile.homeUniversity ?? null,
      languages: profile.languages,
      photos,
      prompts: profile.prompts,
      filters: profile.filters,
      paused: profile.paused,
      stay: {
        cityId: stay.cityId,
        role: stay.role,
        university: stay.university,
        arriveMonth: stay.arriveMonth ?? null,
        leaveMonth: stay.leaveMonth ?? null,
        topics: stay.topics,
      },
      stays: stays.map(({ cityId, role }) => ({ cityId, role })),
      openMissions: usage.openMissions,
      suggestLocalCity: null,
    };
  },
});

export const touch = mutation({
  args: { token: v.string() },
  returns: v.null(),
  handler: async (ctx, { token }) => {
    const profile = await requireMe(ctx, token);
    const today = dayOf(Date.now());
    if (profile.lastActiveDay !== today) await ctx.db.patch("profiles", profile._id, { lastActiveDay: today });
    return null;
  },
});
