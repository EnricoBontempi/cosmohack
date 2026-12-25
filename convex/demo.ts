import { v } from "convex/values";
import { CITIES, type CityId, type Role } from "../shared/catalog";
import { DEMO_BOTS, READY_PROFILES, demoPhotos, type DemoProfile } from "../shared/demoPeople";
import { DEMO_MAX_HUMANS, TOKEN_LENGTH } from "../shared/limits";
import { dayOf } from "../shared/rules";
import type { Id } from "./_generated/dataModel";
import { mutation, type MutationCtx } from "./_generated/server";
import { fail } from "./model/errors";
import { getMe, hashToken } from "./model/session";
import { roleValidator } from "./model/validators";

export const start = mutation({
  args: { token: v.string(), role: roleValidator, worldId: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, { token, role, worldId }) => {
    if (token.length !== TOKEN_LENGTH || !/^[0-9a-f]+$/.test(token)) fail("INVALID_INPUT", "token");
    if (await getMe(ctx, token)) fail("ALREADY_EXISTS");

    const world = worldId === undefined ? await createWorld(ctx) : await joinableWorld(ctx, worldId);
    const joined = (await ctx.db.get("worlds", world))!.joined;
    await ctx.db.patch("worlds", world, { joined: joined + 1 });

    const me = await addReadyProfile(ctx, world, role, await hashToken(token));
    await addBotLikes(ctx, world, me);
    if (role === "new") await addStamps(ctx, world, me);
    else await addGuidedPeople(ctx, world, me);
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

async function createWorld(ctx: MutationCtx): Promise<Id<"worlds">> {
  const world = await ctx.db.insert("worlds", { joined: 0 });
  for (const [index, bot] of DEMO_BOTS.entries()) {
    const universities = CITIES.find((city) => city.key === bot.cityId)!.universities.filter((name) => name !== "Other");
    await addProfile(ctx, world, bot, {
      profile: { kind: "bot", botReply: bot.reply },
      stay: {
        university: universities[index % universities.length],
        ...(bot.role === "new" ? { arriveMonth: monthsFromNow(-(1 + (index % 4))), leaveMonth: monthsFromNow(3 + (index % 4)) } : {}),
        seenCount: bot.seenCount,
        guidedCount: bot.guidedCount,
        compliments: bot.compliments ?? {},
      },
    });
  }
  return world;
}

async function addReadyProfile(ctx: MutationCtx, world: string, role: Role, tokenHash: string): Promise<Id<"profiles">> {
  const ready = READY_PROFILES[role];
  return await addProfile(ctx, world, ready, {
    profile: { kind: "human", tokenHash },
    stay: {
      university: ready.university,
      ...(role === "new" ? { arriveMonth: monthsFromNow(-1), leaveMonth: monthsFromNow(5) } : {}),
      seenCount: 0,
      guidedCount: 0,
      compliments: {},
    },
  });
}

type Extra = {
  profile: { kind: "human" | "bot"; botReply?: "likes" | "shy"; tokenHash?: string };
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
    photos: demoPhotos(person.demoId).map((path) => ({ path })),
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
async function addStamps(ctx: MutationCtx, world: string, me: Id<"profiles">) {
  for (const missionKey of ["student-night", "study-spot"]) {
    await ctx.db.insert("stamps", { world, profileId: me, cityId: "milan", missionKey });
  }
}

async function addGuidedPeople(ctx: MutationCtx, world: string, me: Id<"profiles">) {
  const cityId: CityId = "milan";
  const guided = ["madrid-new-1", "madrid-new-2", "madrid-new-3", "copenhagen-new-1"];
  for (const demoId of guided) {
    const bot = await botByDemoId(ctx, world, demoId);
    if (bot) await ctx.db.insert("guided", { world, localId: me, cityId, newId: bot._id, country: bot.homeCountry });
  }
  const stay = await ctx.db
    .query("stays")
    .withIndex("by_profile_city", (q) => q.eq("profileId", me).eq("cityId", cityId))
    .unique();
  await ctx.db.patch("stays", stay!._id, { guidedCount: guided.length });
}
