import { v } from "convex/values";

export const roleValidator = v.union(v.literal("new"), v.literal("local"));
export const cityValidator = v.union(v.literal("milan"), v.literal("madrid"), v.literal("copenhagen"));
export const genderValidator = v.union(v.literal("woman"), v.literal("man"), v.literal("nonbinary"), v.literal("undisclosed"));
export const showValidator = v.union(v.literal("everyone"), v.literal("women"), v.literal("men"));

export const promptValidator = v.object({ key: v.string(), text: v.string() });
export const filtersValidator = v.object({
  showMe: showValidator,
  showMeTo: showValidator,
  languages: v.array(v.string()),
  topics: v.array(v.string()),
});
export const photoValidator = v.object({ storageId: v.optional(v.id("_storage")), path: v.optional(v.string()) });

const photoViewValidator = v.object({
  storageId: v.union(v.id("_storage"), v.null()),
  path: v.union(v.string(), v.null()),
  url: v.string(),
});

/** What a person may know about themselves. */
export const meValidator = v.object({
  profileId: v.id("profiles"),
  demo: v.boolean(),
  worldId: v.union(v.string(), v.null()),
  nickname: v.string(),
  gender: genderValidator,
  homeCountry: v.string(),
  homeCity: v.string(),
  homeUniversity: v.union(v.string(), v.null()),
  languages: v.array(v.string()),
  photos: v.array(photoViewValidator),
  prompts: v.array(promptValidator),
  filters: filtersValidator,
  paused: v.boolean(),
  stay: v.object({
    cityId: cityValidator,
    role: roleValidator,
    university: v.string(),
    arriveMonth: v.union(v.string(), v.null()),
    leaveMonth: v.union(v.string(), v.null()),
    topics: v.array(v.string()),
  }),
  stays: v.array(v.object({ cityId: cityValidator, role: roleValidator })),
  openMissions: v.number(),
  suggestLocalCity: v.union(cityValidator, v.null()),
});

const cardFields = {
  profileId: v.id("profiles"),
  nickname: v.string(),
  photoUrls: v.array(v.string()),
  cityId: cityValidator,
  role: roleValidator,
  homeCountry: v.string(),
  homeCity: v.string(),
  leaveMonth: v.union(v.string(), v.null()),
  prompt: promptValidator,
  topics: v.array(v.string()),
  guidedCount: v.union(v.number(), v.null()),
};

export const cardValidator = v.object(cardFields);
export const detailValidator = v.object({
  ...cardFields,
  secondPrompt: promptValidator,
  homeUniversity: v.union(v.string(), v.null()),
  university: v.string(),
  languages: v.array(v.string()),
  arriveMonth: v.union(v.string(), v.null()),
  topCompliments: v.array(v.string()),
});
