import { v } from "convex/values";
import { CITIES, cityById, type CityId, type Role } from "../shared/catalog";
import { DEMO_BOTS, demoPhoto, readyProfile, type DemoProfile } from "../shared/demoPeople";
import { PLACES } from "../shared/feed";
import { DEMO_JUMP_MS, DEMO_MAX_HUMANS, DEMO_WALK_STEP_MS } from "../shared/limits";
import { ACTIVITIES, type Activity } from "../shared/plans/catalog";
import { hostLine, introLines, seedOf } from "../shared/plans/script";
import { planStart } from "../shared/plans/when";
import { dayOf } from "../shared/rules";
import { LISTINGS, type SampleListing } from "../shared/market/catalog";
import { expiryOf } from "../shared/market/pickup";
import { addDays, cityClock } from "../shared/meeting";
import type { Id } from "./_generated/dataModel";
import { mutation, type MutationCtx } from "./_generated/server";
import { requireOpenMission } from "./model/access";
import { fail } from "./model/errors";
import { addSampleOffers } from "./model/housing/import";
import { clearPositions } from "./model/live";
import { bookWalk } from "./model/plans";
import { getMe, hashToken, isToken } from "./model/session";
import { cityValidator, roleValidator } from "./model/validators";

export const start = mutation({
  args: { token: v.string(), role: roleValidator, cityId: v.optional(cityValidator), worldId: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, { token, role, cityId = "milan", worldId }) => {
    if (!isToken(token)) fail("INVALID_INPUT", "token");
    if (await getMe(ctx, token)) fail("ALREADY_EXISTS");

    const world = worldId === undefined ? await createWorld(ctx) : await joinableWorld(ctx, worldId);
    const joined = (await ctx.db.get("worlds", world))!.joined;
    await ctx.db.patch("worlds", world, { joined: joined + 1 });

    const me = await addReadyProfile(ctx, world, role, cityId, await hashToken(token));
    await addBotLikes(ctx, world, me);
    if (role === "new") await addStamps(ctx, world, me, cityId);
    else await addGuidedPeople(ctx, world, me, cityId);
    return null;
  },
});

/** Nobody can wait for tomorrow in a demo: the meeting moves to ten minutes from now. */
export const jumpToMeeting = mutation({
  args: { token: v.string(), missionId: v.id("missions") },
  returns: v.null(),
  handler: async (ctx, { token, missionId }) => {
    const { match, mission } = await requireOpenMission(ctx, token, missionId);
    if (mission.world === "real") fail("NOT_FOUND");
    if (!mission.meeting?.accepted) fail("STALE");
    const now = Date.now();
    const meeting = { ...mission.meeting, at: now + DEMO_JUMP_MS, version: mission.meeting.version + 1 };
    await clearPositions(ctx, missionId);
    await ctx.db.patch("missions", missionId, { meeting });
    await bookWalk(ctx, match, mission, { ...meeting, from: now, stepMs: DEMO_WALK_STEP_MS });
    return null;
  },
});

async function joinableWorld(ctx: MutationCtx, worldId: string): Promise<Id<"worlds">> {
  const id = ctx.db.normalizeId("worlds", worldId);
  const world = id && (await ctx.db.get("worlds", id));
  if (!world) fail("WORLD_NOT_FOUND");
  if (world.joined >= DEMO_MAX_HUMANS) fail("WORLD_FULL");
  return world._id;
}

const universitiesIn = (cityId: CityId) => CITIES.find((city) => city.key === cityId)!.universities.filter((name) => name !== "Other");

async function createWorld(ctx: MutationCtx): Promise<Id<"worlds">> {
  const world = await ctx.db.insert("worlds", { joined: 0 });
  const profiles = new Map<string, Id<"profiles">>();
  for (const [index, bot] of DEMO_BOTS.entries()) {
    const universities = universitiesIn(bot.cityId);
    const profileId = await addProfile(ctx, world, bot, {
      // Four in five have the simulated badge, so both kinds of card can be seen.
      profile: { kind: "bot", botReply: bot.reply, ...(index % 5 === 4 ? {} : { studentBadge: "simulated" as const }) },
      stay: {
        university: universities[index % universities.length],
        ...(bot.role === "new" ? { arriveMonth: monthsFromNow(-(1 + (index % 4))) } : {}),
        // One in three is staying for good.
        ...(bot.role === "new" && index % 3 > 0 ? { leaveMonth: monthsFromNow(3 + (index % 4)) } : {}),
        seenCount: bot.seenCount,
        guidedCount: bot.guidedCount,
        compliments: bot.compliments,
      },
    });
    profiles.set(bot.demoId, profileId);
  }
  await addPlans(ctx, world, profiles);
  await addListings(ctx, world, profiles);
  await addSampleOffers(ctx, world);
  return world;
}

/** The plans of the catalogue, each with its group and a chat that is already alive. */
async function addPlans(ctx: MutationCtx, world: Id<"worlds">, profiles: Map<string, Id<"profiles">>) {
  const now = Date.now();
  for (const activity of ACTIVITIES) await addPlan(ctx, world, activity, profiles, now);
}

async function addPlan(ctx: MutationCtx, world: Id<"worlds">, activity: Activity, profiles: Map<string, Id<"profiles">>, now: number) {
  const people = [activity.organiser, ...activity.participants];
  const planId = await ctx.db.insert("plans", {
    world,
    cityId: activity.cityId,
    organiserId: profiles.get(activity.organiser)!,
    title: activity.title,
    description: activity.description,
    photo: { path: activity.image.target.replace(/^public/, "") },
    place: activity.place,
    startsAt: planStart(activity.when, now, cityById(activity.cityId)!.timeZone),
    capacity: activity.capacity,
    memberCount: people.length,
    costNote: activity.costNote,
    status: "open",
    catalogId: activity.id,
  });
  for (const demoId of people) await ctx.db.insert("planMembers", { world, planId, profileId: profiles.get(demoId)!, status: "joined" });

  // The organiser says hello, then the first two who joined.
  const [host, ...first] = people.slice(0, 3).map((demoId) => DEMO_BOTS.find((bot) => bot.demoId === demoId)!);
  const seed = seedOf(activity.id);
  const intros = introLines(first.map((bot) => ({ name: bot.nickname, city: bot.homeCity, isNew: bot.role === "new" })), seed);
  for (const [index, text] of [hostLine(host.nickname, seed), ...intros].entries()) {
    await ctx.db.insert("planMessages", { world, planId, from: profiles.get(people[index])!, kind: "text", text });
  }
}

/** The listings of the catalogue. Added last first, so the first of each city is on top of its feed. */
async function addListings(ctx: MutationCtx, world: Id<"worlds">, profiles: Map<string, Id<"profiles">>) {
  const now = Date.now();
  for (const item of LISTINGS.toReversed()) await addListing(ctx, world, item, profiles.get(item.seller)!, now);
}

async function addListing(ctx: MutationCtx, world: Id<"worlds">, item: SampleListing, sellerId: Id<"profiles">, now: number) {
  const { timeZone } = cityById(item.cityId)!;
  const today = cityClock(now, timeZone).day;
  const { fromDay, toDay } = item.pickup;
  const pickup = { from: addDays(today, fromDay), to: toDay === null ? undefined : addDays(today, toDay) };
  const listingId = await ctx.db.insert("listings", {
    world,
    cityId: item.cityId,
    sellerId,
    requestId: item.id,
    title: item.title,
    description: item.description,
    category: item.category,
    condition: item.condition,
    items: item.items,
    price: item.price,
    currency: item.currency,
    zone: item.zone,
    pickupFrom: pickup.from,
    pickupTo: pickup.to,
    status: "available",
    hidden: false,
    version: 1,
    expiresAt: expiryOf(pickup, now, timeZone),
    catalogId: item.id,
  });
  const path = item.image.target.replace(/^public/, "");
  await ctx.db.insert("listingPhotos", { world, profileId: sellerId, listingId, position: 0, path });
}

async function addReadyProfile(ctx: MutationCtx, world: string, role: Role, cityId: CityId, tokenHash: string): Promise<Id<"profiles">> {
  const ready = readyProfile(role, cityId);
  return await addProfile(ctx, world, ready, {
    profile: { kind: "human", tokenHash },
    stay: {
      university: universitiesIn(cityId)[0],
      ...(role === "new" ? { arriveMonth: monthsFromNow(-1) } : {}),
      seenCount: 0,
      guidedCount: 0,
      compliments: {},
    },
  });
}

type Extra = {
  profile: { kind: "human" | "bot"; botReply?: "likes" | "shy"; tokenHash?: string; studentBadge?: "simulated" };
  stay: {
    university: string;
    arriveMonth?: string;
    leaveMonth?: string;
    seenCount: number;
    guidedCount: number;
    compliments: Record<string, number>;
  };
};

async function addProfile(ctx: MutationCtx, world: string, person: DemoProfile, extra: Extra): Promise<Id<"profiles">> {
  const profileId = await ctx.db.insert("profiles", {
    world,
    demoId: person.demoId,
    nickname: person.nickname,
    adult: true,
    gender: person.gender,
    homeCountry: person.homeCountry,
    homeCity: person.homeCity,
    homeUniversity: person.homeUniversity,
    languages: person.languages,
    photos: [{ path: demoPhoto(person.demoId) }],
    prompts: person.prompts,
    filters: { showMe: "everyone", showMeTo: "everyone", languages: [], topics: [] },
    paused: false,
    hidden: false,
    lastActiveDay: dayOf(Date.now()),
    ...extra.profile,
  });
  const stayId = await ctx.db.insert("stays", {
    world,
    profileId,
    cityId: person.cityId,
    role: person.role,
    topics: person.topics,
    active: true,
    ...extra.stay,
  });
  await ctx.db.patch("profiles", profileId, { activeStayId: stayId });
  await ctx.db.insert("usage", { world, profileId, yesDay: "", yesCount: 0, openMissions: 0 });
  return profileId;
}

function monthsFromNow(months: number): string {
  const now = new Date(Date.now());
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + months, 1)).toISOString().slice(0, 7);
}

async function botByDemoId(ctx: MutationCtx, world: string, demoId: string) {
  return await ctx.db
    .query("profiles")
    .withIndex("by_world_demoId", (q) => q.eq("world", world).eq("demoId", demoId))
    .first();
}

/** People who always answer yes have already said it, so a match comes within five swipes. */
async function addBotLikes(ctx: MutationCtx, world: string, me: Id<"profiles">) {
  for (const bot of DEMO_BOTS.filter((b) => b.reply === "likes")) {
    const profile = await botByDemoId(ctx, world, bot.demoId);
    if (profile) await ctx.db.insert("swipes", { world, from: profile._id, to: me, yes: true });
  }
}

/** A short history, so the first mission already shows a living passport. */
async function addStamps(ctx: MutationCtx, world: string, me: Id<"profiles">, cityId: CityId) {
  for (const missionKey of ["transport-pass", "study-spot"]) {
    const place = PLACES[cityId].find(({ missions }) => missions.includes(missionKey));
    await ctx.db.insert("stamps", { world, profileId: me, cityId, missionKey, placeKey: place?.key });
  }
}

async function addGuidedPeople(ctx: MutationCtx, world: string, me: Id<"profiles">, cityId: CityId) {
  // Newcomers of another city: the ones here still have to be met.
  const guided = DEMO_BOTS.filter((bot) => bot.role === "new" && bot.cityId !== cityId).slice(0, 4);
  for (const { demoId } of guided) {
    const bot = await botByDemoId(ctx, world, demoId);
    if (bot) await ctx.db.insert("guided", { world, localId: me, cityId, newId: bot._id, country: bot.homeCountry });
  }
  const stay = await ctx.db
    .query("stays")
    .withIndex("by_profile_city", (q) => q.eq("profileId", me).eq("cityId", cityId))
    .unique();
  await ctx.db.patch("stays", stay!._id, { guidedCount: guided.length });
}
