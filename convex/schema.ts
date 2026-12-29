import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { failureValidator, offerFields, sourceValidator } from "./model/housing/validators";
import { categoryValidator, changeValidator, conditionValidator, currencyValidator, listingStatusValidator } from "./model/marketValidators";
import { cityValidator, filtersValidator, genderValidator, meetingValidator, photoValidator, promptValidator, roleValidator } from "./model/validators";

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
    // The check is simulated: no file ever arrives here, only that the button was pressed.
    studentBadge: v.optional(v.literal("simulated")),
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
    // Missions saved from the feed, newest first.
    wishes: v.optional(v.array(v.string())),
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
    // Photos uploaded to UniMarket today.
    uploadDay: v.optional(v.string()),
    uploads: v.optional(v.number()),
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
    meeting: v.optional(meetingValidator),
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

  // What one phone shows and the other scans. One per person and mission, gone once used.
  codes: defineTable({
    world,
    missionId: v.id("missions"),
    by: v.id("profiles"),
    code: v.string(),
    expiresAt: v.number(),
    tries: v.number(),
  })
    .index("by_world", ["world"])
    .index("by_mission", ["missionId", "by"]),

  // The last position only, never a trail. Deleted as soon as the window closes.
  positions: defineTable({
    world,
    missionId: v.id("missions"),
    profileId: v.id("profiles"),
    lat: v.number(),
    lng: v.number(),
    at: v.number(),
  })
    .index("by_world", ["world"])
    .index("by_mission", ["missionId", "profileId"]),

  stamps: defineTable({ world, profileId: v.id("profiles"), cityId: cityValidator, missionKey: v.string(), placeKey: v.optional(v.string()) })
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

  // One row per source and listing. Saves point at `groupKey`, never at a copy of the listing.
  housingOffers: defineTable({
    world,
    ...offerFields,
    // Only `active` is shown. `unverified` went too long without a confirmation.
    status: v.union(v.literal("active"), v.literal("unverified"), v.literal("withdrawn")),
    groupKey: v.string(),
    firstSeenAt: v.number(),
    lastSeenAt: v.number(),
  })
    .index("by_world", ["world"])
    .index("by_key", ["world", "source", "externalId"])
    .index("by_city", ["world", "cityId", "source", "status"])
    .index("by_group", ["world", "groupKey", "status"])
    .index("by_unit", ["world", "unitRef"])
    .index("by_expiry", ["status", "expiresAt"]),

  // How the last reading of each source went. Sample listings of a demo have no row: nothing feeds them.
  housingSources: defineTable({
    world,
    source: sourceValidator,
    // `pending`: switched on, not read yet.
    status: v.union(v.literal("pending"), v.literal("ok"), v.literal("failing"), v.literal("revoked")),
    failure: v.optional(failureValidator),
    runningSince: v.optional(v.number()),
    lastAttemptAt: v.number(),
    lastSuccessAt: v.optional(v.number()),
    takenAt: v.optional(v.number()),
  })
    .index("by_world", ["world"])
    .index("by_key", ["world", "source"]),

  // `owner` is the hash of the phone's key, as in profiles.tokenHash: looking for a home needs no profile,
  // and whoever makes one later keeps what they saved.
  savedHomes: defineTable({ world, owner: v.string(), groupKey: v.string() })
    .index("by_world", ["world"])
    .index("by_owner", ["owner"]),

  // Plans: small groups for one activity. Not the meetings of model/plans.ts.
  plans: defineTable({
    world,
    cityId: cityValidator,
    organiserId: v.id("profiles"),
    title: v.string(),
    description: v.string(),
    // Missing: the picture of the city.
    photo: v.optional(photoValidator),
    place: v.object({ name: v.string(), address: v.optional(v.string()), lat: v.optional(v.number()), lng: v.optional(v.number()) }),
    startsAt: v.number(),
    capacity: v.number(),
    // Organiser included. Only model/groupPlans.ts changes it, together with planMembers.
    memberCount: v.number(),
    costNote: v.optional(v.string()),
    status: v.union(v.literal("open"), v.literal("cancelled"), v.literal("past")),
    // Only the plans of the demo catalogue.
    catalogId: v.optional(v.string()),
  })
    .index("by_world", ["world"])
    .index("by_place_time", ["world", "cityId", "status", "startsAt"])
    .index("by_status_startsAt", ["status", "startsAt"])
    .index("by_organiser", ["organiserId", "status"]),

  // One row per plan and person: joining again updates it.
  planMembers: defineTable({
    world,
    planId: v.id("plans"),
    profileId: v.id("profiles"),
    status: v.union(v.literal("joined"), v.literal("left"), v.literal("removed")),
  })
    .index("by_world", ["world"])
    .index("by_plan", ["planId", "status"])
    .index("by_plan_profile", ["planId", "profileId"])
    .index("by_profile", ["profileId", "status"]),

  planMessages: defineTable({
    world,
    planId: v.id("plans"),
    from: v.id("profiles"),
    kind: v.union(v.literal("text"), v.literal("joined"), v.literal("left"), v.literal("removed"), v.literal("cancelled")),
    // Empty unless kind is "text".
    text: v.string(),
  })
    .index("by_world", ["world"])
    .index("by_plan", ["planId"])
    .index("by_from", ["from"]),

  // UniMarket. A listing is one object or one kit, sold or given whole.
  listings: defineTable({
    world,
    cityId: cityValidator,
    sellerId: v.id("profiles"),
    requestId: v.string(),
    title: v.string(),
    description: v.string(),
    category: categoryValidator,
    condition: conditionValidator,
    // Empty for a single object.
    items: v.array(v.string()),
    // A whole number, null for a gift.
    price: v.union(v.number(), v.null()),
    currency: currencyValidator,
    zone: v.string(),
    // Days of the calendar of the city.
    pickupFrom: v.string(),
    pickupTo: v.optional(v.string()),
    status: listingStatusValidator,
    hidden: v.boolean(),
    version: v.number(),
    expiresAt: v.number(),
    // Set exactly when the status is sold, expired or removed.
    closedAt: v.optional(v.number()),
    // Only the listings of the demo catalogue.
    catalogId: v.optional(v.string()),
  })
    .index("by_world", ["world"])
    .index("by_city", ["world", "cityId", "status"])
    .index("by_seller", ["sellerId", "status"])
    .index("by_seller_time", ["sellerId"])
    .index("by_seller_request", ["sellerId", "requestId"])
    .index("by_status_expiresAt", ["status", "expiresAt"])
    .index("by_status_closedAt", ["status", "closedAt"]),

  // A photo without a listing is a draft. `path` is only in the listings of the catalogue.
  listingPhotos: defineTable({
    world,
    profileId: v.id("profiles"),
    listingId: v.optional(v.id("listings")),
    position: v.number(),
    storageId: v.optional(v.id("_storage")),
    path: v.optional(v.string()),
    // So that sending the same photo again does not keep it twice.
    requestId: v.optional(v.string()),
  })
    .index("by_world", ["world"])
    .index("by_listing", ["listingId", "position"])
    .index("by_profile", ["profileId", "listingId"])
    .index("by_storage", ["storageId"]),

  // One per listing and buyer.
  marketChats: defineTable({
    world,
    listingId: v.id("listings"),
    buyerId: v.id("profiles"),
    sellerId: v.id("profiles"),
    lastMessageAt: v.number(),
    buyerUnread: v.boolean(),
    sellerUnread: v.boolean(),
  })
    .index("by_world", ["world"])
    .index("by_listing_buyer", ["listingId", "buyerId"])
    .index("by_buyer", ["buyerId", "lastMessageAt"])
    .index("by_seller", ["sellerId", "lastMessageAt"])
    .index("by_buyer_time", ["buyerId"]),

  marketMessages: defineTable({ world, chatId: v.id("marketChats"), from: v.id("profiles"), text: v.string(), requestId: v.string() })
    .index("by_world", ["world"])
    .index("by_chat", ["chatId"])
    .index("by_request", ["chatId", "requestId"])
    .index("by_from", ["from"]),

  // Kept on the listing, not copied into every chat: a change with fifty buyers is one write.
  listingEvents: defineTable({ world, listingId: v.id("listings"), change: changeValidator })
    .index("by_world", ["world"])
    .index("by_listing", ["listingId"]),

  listingReports: defineTable({ world, listingId: v.id("listings"), from: v.id("profiles"), reason: v.string() })
    .index("by_world", ["world"])
    .index("by_listing_from", ["listingId", "from"])
    .index("by_from", ["from"]),

  worlds: defineTable({ joined: v.number() }),
});
