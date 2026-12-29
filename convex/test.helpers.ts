import { convexTest } from "convex-test";
import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { hashToken } from "./model/session";
import schema from "./schema";

const modules = import.meta.glob(["./**/*.ts", "./_generated/*.js", "!./**/*.test.ts", "!./test.helpers.ts", "!./market.fake.helpers.ts"]);

export const newTest = () => convexTest(schema, modules);
export type Test = ReturnType<typeof newTest>;

export function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export type PersonOverrides = {
  profile?: Partial<Doc<"profiles">>;
  stay?: Partial<Doc<"stays">>;
  usage?: Partial<Doc<"usage">>;
};

/** A ready person: profile with a photo, active city and counters. */
export async function addPerson(t: Test, overrides: PersonOverrides = {}) {
  const token = newToken();
  const tokenHash = await hashToken(token);
  return await t.run(async (ctx) => {
    const profileId = await ctx.db.insert("profiles", {
      world: "real",
      kind: "human",
      tokenHash,
      nickname: "Test",
      adult: true,
      gender: "woman",
      homeCountry: "IT",
      homeCity: "Bari",
      languages: ["en"],
      photos: [{ path: "/demo/people/you-new.webp" }],
      prompts: [
        { key: "place", text: "the coffee is good" },
        { key: "along", text: "you walk fast" },
      ],
      filters: { showMe: "everyone", showMeTo: "everyone", languages: [], topics: [] },
      paused: false,
      hidden: false,
      lastActiveDay: new Date().toISOString().slice(0, 10),
      ...overrides.profile,
    });
    const role = overrides.stay?.role ?? "new";
    const world = overrides.profile?.world ?? "real";
    const stayId = await ctx.db.insert("stays", {
      world,
      profileId,
      cityId: "milan",
      role,
      university: "Other",
      ...(role === "new" ? { arriveMonth: "2027-01", leaveMonth: "2027-06" } : {}),
      topics: ["food"],
      active: true,
      seenCount: 0,
      guidedCount: 0,
      compliments: {},
      ...overrides.stay,
    });
    await ctx.db.patch("profiles", profileId, { activeStayId: stayId });
    await ctx.db.insert("usage", { world, profileId, yesDay: "", yesCount: 0, openMissions: 0, ...overrides.usage });
    return { token, profileId, stayId };
  });
}

type Ready = Awaited<ReturnType<typeof addPerson>>;

/** Two people who have said yes to each other, ready to pick a mission. */
export async function addMatch(t: Test, newcomer?: Ready, local?: Ready) {
  const a = newcomer ?? (await addPerson(t));
  const b = local ?? (await addPerson(t, { stay: { role: "local" } }));
  await t.mutation(api.discover.swipe, { token: a.token, profileId: b.profileId, yes: true });
  const { matchId } = await t.mutation(api.discover.swipe, { token: b.token, profileId: a.profileId, yes: true });
  return { newcomer: a, local: b, matchId: matchId! };
}

export const getMatch = async (t: Test, token: string, matchId: Id<"matches">) =>
  (await t.query(api.matches.get, { token, matchId }))!;

export const vote = (t: Test, token: string, matchId: Id<"matches">, missionKey: string, yes: boolean) =>
  t.mutation(api.matches.vote, { token, matchId, missionKey, yes });

/** Both say yes to the first card, which locks it (or leaves it waiting). */
export async function agree(t: Test, match: { newcomer: Ready; local: Ready; matchId: Id<"matches"> }) {
  const key = (await getMatch(t, match.newcomer.token, match.matchId)).round!.cards[0];
  await vote(t, match.newcomer.token, match.matchId, key, true);
  await vote(t, match.local.token, match.matchId, key, true);
  return key;
}

/** The newcomer shows the code and the Local scans it. */
export async function meet(t: Test, match: { newcomer: Ready; local: Ready }, missionId: Id<"missions">) {
  const { code } = await t.mutation(api.missions.showCode, { token: match.newcomer.token, missionId });
  return await t.mutation(api.missions.redeemCode, { token: match.local.token, missionId, code });
}
