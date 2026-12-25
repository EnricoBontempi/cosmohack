import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { cityValidator, filtersValidator, genderValidator, photoValidator, promptValidator, roleValidator } from "./model/validators";

// `world` is "real" or the id of a demo world. Two worlds never see each other.
const world = v.string();

export default defineSchema({
  profiles: defineTable({
    world,
    kind: v.union(v.literal("human"), v.literal("bot")),
    botReply: v.optional(v.union(v.literal("likes"), v.literal("shy"))),
    demoId: v.optional(v.string()),
    tokenHash: v.optional(v.string()),
    nickname: v.string(),
    adult: v.literal(true),
    gender: genderValidator,
    homeCountry: v.string(),
    homeCity: v.string(),
    homeUniversity: v.optional(v.string()),
    languages: v.array(v.string()),
    photos: v.array(photoValidator),
    prompts: v.array(promptValidator),
    filters: filtersValidator,
    paused: v.boolean(),
    hidden: v.boolean(),
    lastActiveDay: v.string(),
    activeStayId: v.optional(v.id("stays")),
  })
    .index("by_tokenHash", ["tokenHash"])
    .index("by_world", ["world"])
    .index("by_world_demoId", ["world", "demoId"]),

  stays: defineTable({
    world,
    profileId: v.id("profiles"),
    cityId: cityValidator,
    role: roleValidator,
    university: v.string(),
    arriveMonth: v.optional(v.string()),
    leaveMonth: v.optional(v.string()),
    topics: v.array(v.string()),
    active: v.boolean(),
    seenCount: v.number(),
    guidedCount: v.number(),
    compliments: v.record(v.string(), v.number()),
  })
    .index("by_world", ["world"])
    .index("by_profile_city", ["profileId", "cityId"])
    .index("by_feed", ["world", "cityId", "role", "active"]),

  usage: defineTable({
    world,
    profileId: v.id("profiles"),
    yesDay: v.string(),
    yesCount: v.number(),
    openMissions: v.number(),
  })
    .index("by_world", ["world"])
    .index("by_profile", ["profileId"]),

  // `blocked` marks a no that came from a block: "see who you skipped" must not bring it back.
  swipes: defineTable({ world, from: v.id("profiles"), to: v.id("profiles"), yes: v.boolean(), blocked: v.optional(v.boolean()) })
    .index("by_world", ["world"])
    .index("by_from_to", ["from", "to"])
    .index("by_from_yes", ["from", "yes"])
    .index("by_to", ["to"]),

  matches: defineTable({
    world,
    cityId: cityValidator,
    newId: v.id("profiles"),
    localId: v.id("profiles"),
    pairKey: v.string(),
    status: v.union(v.literal("active"), v.literal("closed")),
    closedReason: v.optional(v.union(v.literal("unmatch"), v.literal("block"), v.literal("expired"), v.literal("deleted"))),
    chatOpen: v.boolean(),
    expiresAt: v.optional(v.number()),
    remainingMs: v.optional(v.number()),
    expiresSoon: v.boolean(),
    roundId: v.optional(v.id("rounds")),
    missionId: v.optional(v.id("missions")),
    lastDoneMissionId: v.optional(v.id("missions")),
    doneCount: v.number(),
    lastActivityAt: v.number(),
  })
    .index("by_world", ["world"])
    .index("by_pair", ["pairKey"])
    .index("by_new", ["newId", "status"])
    .index("by_local", ["localId", "status"])
    .index("by_expiresAt", ["expiresAt"]),

  rounds: defineTable({
    world,
    matchId: v.id("matches"),
    deck: v.array(v.string()),
    newOrder: v.array(v.string()),
    localOrder: v.array(v.string()),
    newVotes: v.record(v.string(), v.boolean()),
    localVotes: v.record(v.string(), v.boolean()),
    proposalOrder: v.optional(v.array(v.string())),
    proposalIndex: v.number(),
    pendingKey: v.optional(v.string()),
    pendingSince: v.optional(v.number()),
  })
    .index("by_world", ["world"])
    .index("by_match", ["matchId"]),

  missions: defineTable({
    world,
    matchId: v.id("matches"),
    cityId: cityValidator,
    missionKey: v.string(),
    newId: v.id("profiles"),
    localId: v.id("profiles"),
    status: v.union(v.literal("open"), v.literal("done"), v.literal("cancelled"), v.literal("expired")),
    lockedAt: v.number(),
    endsAt: v.number(),
    newDoneAt: v.optional(v.number()),
    localDoneAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    photo: v.optional(v.object({ storageId: v.id("_storage"), by: v.id("profiles") })),
    newShareOk: v.boolean(),
    localShareOk: v.boolean(),
    compliment: v.optional(v.string()),
  })
    .index("by_world", ["world"])
    .index("by_match", ["matchId", "status"])
    .index("by_status_endsAt", ["status", "endsAt"]),

  messages: defineTable({ world, matchId: v.id("matches"), from: v.id("profiles"), text: v.string() })
    .index("by_world", ["world"])
    .index("by_match", ["matchId"]),

  stamps: defineTable({ world, profileId: v.id("profiles"), cityId: cityValidator, missionKey: v.string() })
    .index("by_world", ["world"])
    .index("by_profile_city", ["profileId", "cityId", "missionKey"]),

  guided: defineTable({ world, localId: v.id("profiles"), cityId: cityValidator, newId: v.id("profiles"), country: v.string() })
    .index("by_world", ["world"])
    .index("by_local", ["localId", "cityId", "newId"]),

  compliments: defineTable({ world, localId: v.id("profiles"), cityId: cityValidator, newId: v.id("profiles"), kind: v.string() })
    .index("by_world", ["world"])
    .index("by_unique", ["localId", "cityId", "newId", "kind"])
    .index("by_new", ["newId"]),

  blocks: defineTable({ world, from: v.id("profiles"), to: v.id("profiles") })
    .index("by_world", ["world"])
    .index("by_from_to", ["from", "to"])
    .index("by_to", ["to"]),

  reports: defineTable({ world, from: v.id("profiles"), to: v.id("profiles"), reason: v.string() })
    .index("by_world", ["world"])
    .index("by_from_to", ["from", "to"])
    .index("by_to", ["to"]),

  worlds: defineTable({ joined: v.number() }),
});
