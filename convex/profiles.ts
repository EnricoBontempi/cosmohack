import { v, type Infer } from "convex/values";
import type { CityId, Role } from "../shared/catalog";
import { cityFromHomeCity } from "../shared/format";
import { PHOTOS_MAX } from "../shared/limits";
import { dayOf } from "../shared/rules";
import { validateFilters, validateIdentity, validatePrompts, validateStay, type IdentityData, type StayData } from "../shared/validate";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type MutationCtx } from "./_generated/server";
import { fail } from "./model/errors";
import { activeMatches } from "./model/matching";
import { closeMatch } from "./model/missions";
import { leaveAllOpenPlans } from "./model/groupPlans";
import { savesOf } from "./model/housing/access";
import { isNewImage, photoUrl } from "./model/photos";
import { getMe, hashToken, isToken, loadPerson, requireMe } from "./model/session";
import { filtersValidator, genderValidator, meValidator, photoValidator, promptValidator } from "./model/validators";

/** "You know Milan": home is one of our cities and they are not a Local there yet. */
function suggestLocalCity(homeCity: string, stays: Doc<"stays">[]): CityId | null {
  const home = cityFromHomeCity(homeCity);
  return home && !stays.some((s) => s.cityId === home && s.role === "local") ? home : null;
}

/** The fields people type about themselves, shared by create and update. */
const identityArgs = {
  nickname: v.string(),
  gender: v.string(),
  homeCountry: v.string(),
  homeCity: v.string(),
  homeUniversity: v.optional(v.string()),
  languages: v.array(v.string()),
  prompts: v.array(promptValidator),
};

const stayArgs = {
  cityId: v.string(),
  role: v.string(),
  university: v.string(),
  arriveMonth: v.optional(v.string()),
  leaveMonth: v.optional(v.string()),
  topics: v.array(v.string()),
};

type Identity = IdentityData & { prompts: { key: string; text: string }[] };

/** Checks everything and returns the values as they are stored. */
function checkedIdentity(data: Identity) {
  const field = validateIdentity(data) ?? validatePrompts(data.prompts);
  if (field) fail("INVALID_INPUT", field);
  return {
    nickname: data.nickname.trim(),
    gender: data.gender as Infer<typeof genderValidator>,
    homeCountry: data.homeCountry,
    homeCity: data.homeCity.trim(),
    homeUniversity: data.homeUniversity?.trim() || undefined,
    languages: data.languages,
    prompts: data.prompts.map((p) => ({ key: p.key, text: p.text.trim() })),
  };
}

/** Creates or updates the row for one city and makes it the only active one. */
async function saveStay(ctx: MutationCtx, profile: Doc<"profiles">, data: StayData) {
  const field = validateStay(data);
  if (field) fail("INVALID_INPUT", field);
  const cityId = data.cityId as CityId;
  const values = {
    role: data.role as Role,
    university: data.university,
    arriveMonth: data.arriveMonth,
    leaveMonth: data.leaveMonth,
    topics: data.topics,
    active: true,
  };

  const stays = await ctx.db
    .query("stays")
    .withIndex("by_profile_city", (q) => q.eq("profileId", profile._id))
    .collect();
  let stayId: Id<"stays"> | undefined;
  for (const stay of stays) {
    if (stay.cityId === cityId) {
      stayId = stay._id;
      await ctx.db.patch("stays", stay._id, values);
    } else if (stay.active) {
      await ctx.db.patch("stays", stay._id, { active: false });
    }
  }
  stayId ??= await ctx.db.insert("stays", {
    world: profile.world,
    profileId: profile._id,
    cityId,
    ...values,
    seenCount: 0,
    guidedCount: 0,
    compliments: {},
  });
  await ctx.db.patch("profiles", profile._id, { activeStayId: stayId });
}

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
      studentBadge: profile.studentBadge !== undefined,
      stay: {
        cityId: stay.cityId,
        role: stay.role,
        university: stay.university,
        arriveMonth: stay.arriveMonth ?? null,
        leaveMonth: stay.leaveMonth ?? null,
        topics: stay.topics,
      },
      stays: stays.map(({ cityId, role, university, arriveMonth, leaveMonth, topics }) => ({
        cityId,
        role,
        university,
        arriveMonth: arriveMonth ?? null,
        leaveMonth: leaveMonth ?? null,
        topics,
      })),
      openMissions: usage.openMissions,
      wishes: stay.wishes ?? [],
      suggestLocalCity: suggestLocalCity(profile.homeCity, stays),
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

/** A real profile. It starts without photos: until it has one it sees cards but is not shown. */
export const create = mutation({
  args: { token: v.string(), adult: v.boolean(), ...identityArgs, ...stayArgs },
  returns: v.null(),
  handler: async (ctx, { token, adult, cityId, role, university, arriveMonth, leaveMonth, topics, ...identity }) => {
    if (!isToken(token)) fail("INVALID_INPUT", "token");
    if (await getMe(ctx, token)) fail("ALREADY_EXISTS");
    if (!adult) fail("NOT_ADULT");

    const profileId = await ctx.db.insert("profiles", {
      world: "real",
      kind: "human",
      tokenHash: await hashToken(token),
      adult: true,
      ...checkedIdentity({ ...identity, adult }),
      photos: [],
      filters: { showMe: "everyone", showMeTo: "everyone", languages: [], topics: [] },
      paused: false,
      hidden: false,
      lastActiveDay: dayOf(Date.now()),
    });
    await ctx.db.insert("usage", { world: "real", profileId, yesDay: "", yesCount: 0, openMissions: 0 });
    const profile = (await ctx.db.get("profiles", profileId))!;
    await saveStay(ctx, profile, { cityId, role, university, arriveMonth, leaveMonth, topics });
    return null;
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    nickname: v.optional(identityArgs.nickname),
    gender: v.optional(identityArgs.gender),
    homeCountry: v.optional(identityArgs.homeCountry),
    homeCity: v.optional(identityArgs.homeCity),
    homeUniversity: identityArgs.homeUniversity,
    languages: v.optional(identityArgs.languages),
    prompts: v.optional(identityArgs.prompts),
  },
  returns: v.null(),
  handler: async (ctx, { token, ...changes }) => {
    const me = await requireMe(ctx, token);
    await ctx.db.patch("profiles", me._id, checkedIdentity({ ...me, ...changes }));
    return null;
  },
});

export const getUploadUrl = mutation({
  args: { token: v.string() },
  returns: v.string(),
  handler: async (ctx, { token }) => {
    await requireMe(ctx, token);
    return await ctx.storage.generateUploadUrl();
  },
});

export const setPhotos = mutation({
  args: { token: v.string(), photos: v.array(photoValidator) },
  returns: v.null(),
  handler: async (ctx, { token, photos }) => {
    const me = await requireMe(ctx, token);
    if (photos.length < 1 || photos.length > PHOTOS_MAX) fail("INVALID_INPUT", "photos");

    const mine = new Set(me.photos.map((p) => p.storageId ?? p.path));
    for (const photo of photos) {
      const value = photo.storageId ?? photo.path;
      if (value === undefined || (photo.storageId && photo.path)) fail("INVALID_INPUT", "photos");
      if (mine.has(value)) continue;
      // A path is only ever one that was already there.
      if (!photo.storageId || !(await isNewImage(ctx, me.world, photo.storageId))) fail("INVALID_INPUT", "photos");
    }

    const kept = new Set(photos.map((p) => p.storageId));
    for (const old of me.photos) {
      if (old.storageId && !kept.has(old.storageId)) await ctx.storage.delete(old.storageId);
    }
    await ctx.db.patch("profiles", me._id, { photos });
    return null;
  },
});

export const setStay = mutation({
  args: { token: v.string(), ...stayArgs },
  returns: v.null(),
  handler: async (ctx, { token, ...stay }) => {
    await saveStay(ctx, await requireMe(ctx, token), stay);
    return null;
  },
});

export const setFilters = mutation({
  args: { token: v.string(), filters: filtersValidator },
  returns: v.null(),
  handler: async (ctx, { token, filters }) => {
    const me = await requireMe(ctx, token);
    const field = validateFilters(filters);
    if (field) fail("INVALID_INPUT", field);
    await ctx.db.patch("profiles", me._id, { filters });
    return null;
  },
});

export const setPaused = mutation({
  args: { token: v.string(), paused: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { token, paused }) => {
    const me = await requireMe(ctx, token);
    await ctx.db.patch("profiles", me._id, { paused });
    return null;
  },
});

/** Simulated on purpose, and labelled so wherever it shows: nothing is checked and no file is received. */
export const setStudentBadge = mutation({
  args: { token: v.string(), on: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { token, on }) => {
    const me = await requireMe(ctx, token);
    await ctx.db.patch("profiles", me._id, { studentBadge: on ? "simulated" : undefined });
    return null;
  },
});

/** Removes the person at once; the rest of what names them is purged in batches. */
export const deleteMe = mutation({
  args: { token: v.string() },
  returns: v.null(),
  handler: async (ctx, { token }) => {
    const me = await requireMe(ctx, token);
    for (const { _id } of await activeMatches(ctx, me._id)) {
      // Read again: closing one can lock a mission that was waiting on another.
      await closeMatch(ctx, (await ctx.db.get("matches", _id))!, "deleted");
    }

    await leaveAllOpenPlans(ctx, me._id);

    for (const photo of me.photos) if (photo.storageId) await ctx.storage.delete(photo.storageId);
    const stays = await ctx.db
      .query("stays")
      .withIndex("by_profile_city", (q) => q.eq("profileId", me._id))
      .collect();
    for (const stay of stays) await ctx.db.delete("stays", stay._id);
    const usage = await ctx.db
      .query("usage")
      .withIndex("by_profile", (q) => q.eq("profileId", me._id))
      .unique();
    if (usage) await ctx.db.delete("usage", usage._id);
    for (const save of await savesOf(ctx, await hashToken(token))) await ctx.db.delete("savedHomes", save._id);
    await ctx.db.delete("profiles", me._id);
    await ctx.scheduler.runAfter(0, internal.cleanup.purgeProfile, { profileId: me._id });
    return null;
  },
});
