import { convexTest } from "convex-test";
import type { Doc } from "./_generated/dataModel";
import { hashToken } from "./model/session";
import schema from "./schema";

const modules = import.meta.glob(["./**/*.ts", "./_generated/*.js", "!./**/*.test.ts", "!./test.helpers.ts"]);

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
      photos: [{ path: "/demo/people/you-new.svg" }],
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
