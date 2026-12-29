/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { jpeg } from "./market.fake.helpers";
import { addMatch, addPerson, agree, getMatch, newTest, newToken, type Test } from "./test.helpers";

// A client that calls the server directly, with keys and ids it should not have.

const today = new Date().toISOString().slice(0, 10);

/** One match with an open mission and a message, plus two people who have nothing to do with it. */
async function world() {
  const t = newTest();
  const match = await addMatch(t);
  await agree(t, match);
  await t.mutation(api.messages.send, { token: match.newcomer.token, matchId: match.matchId, text: "private words" });
  const { mission } = await getMatch(t, match.newcomer.token, match.matchId);
  // A plan of one of the two, with the other in it.
  const planId = await t.mutation(api.plans.create, {
    token: match.newcomer.token,
    title: "Secret picnic",
    description: "A picnic anyone of the city can read about.",
    startsAt: Date.now() + 24 * 60 * 60 * 1000,
    capacity: 5,
    placeName: "The park",
  });
  await t.mutation(api.plans.join, { token: match.local.token, planId });
  await t.mutation(api.plans.send, { token: match.newcomer.token, planId, text: "private words" });
  // A listing of one of the two, with its photo.
  const { photoId } = await t.mutation(api.market.addPhoto, { token: match.newcomer.token, bytes: jpeg(), requestId: "r1" });
  const listingId = await t.mutation(api.market.create, {
    token: match.newcomer.token,
    requestId: "r2",
    title: "Desk lamp",
    description: "A lamp that works well.",
    category: "home",
    condition: "good",
    items: [],
    price: 10,
    zone: "Piola",
    pickupFrom: today,
    photos: [photoId],
  });
  // Somebody else of the same city asks about it.
  const buyer = await addPerson(t);
  const chatId = await t.mutation(api.marketChats.start, { token: buyer.token, listingId, text: "Mine?", requestId: "r5" });
  const stranger = await addPerson(t);
  const outsider = await addPerson(t, { profile: { world: "elsewhere" } });
  return { t, ...match, missionId: mission!.missionId, planId, listingId, photoId, buyer, chatId, stranger, outsider };
}
type World = Awaited<ReturnType<typeof world>>;

const identity = {
  nickname: "Intruder",
  gender: "man",
  homeCountry: "IT",
  homeCity: "Bari",
  languages: ["en"],
  prompts: [
    { key: "place", text: "x" },
    { key: "along", text: "y" },
  ],
};
const stay = { cityId: "milan", role: "local", university: "Other", topics: ["food"] };
const filters = { showMe: "everyone", showMeTo: "everyone", languages: [], topics: [] } as const;
const listing = { title: "Taken", description: "Somebody else's now.", category: "home", condition: "good", items: [], price: 1, zone: "Piola", pickupFrom: today };

type Call = (w: World, token: string) => Promise<unknown>;

/**
 * Every public function, with arguments that aim at someone else's data.
 * `reaches` marks the ones that must refuse a real person who is not part of it.
 * `anyone` marks what works without a profile: looking for a home.
 */
const queries: Record<string, { call: Call; reaches?: boolean; anyone?: boolean }> = {
  "profiles.me": { call: (w, token) => w.t.query(api.profiles.me, { token }) },
  "discover.feed": { call: (w, token) => w.t.query(api.discover.feed, { token, today }) },
  "discover.profile": { call: (w, token) => w.t.query(api.discover.profile, { token, profileId: w.newcomer.profileId }), reaches: true },
  "matches.list": { call: (w, token) => w.t.query(api.matches.list, { token }) },
  "matches.get": { call: (w, token) => w.t.query(api.matches.get, { token, matchId: w.matchId }), reaches: true },
  "live.get": { call: (w, token) => w.t.query(api.live.get, { token, matchId: w.matchId }), reaches: true },
  "messages.list": { call: (w, token) => w.t.query(api.messages.list, { token, matchId: w.matchId }), reaches: true },
  "passport.get": { call: (w, token) => w.t.query(api.passport.get, { token }) },
  // The plan itself is open to everyone of its world and city: its chat is not.
  "plans.list": { call: (w, token) => w.t.query(api.plans.list, { token }) },
  "plans.get": { call: (w, token) => w.t.query(api.plans.get, { token, planId: w.planId }) },
  "plans.person": { call: (w, token) => w.t.query(api.plans.person, { token, planId: w.planId, profileId: w.newcomer.profileId }) },
  "plans.mine": { call: (w, token) => w.t.query(api.plans.mine, { token }) },
  "plans.messages": { call: (w, token) => w.t.query(api.plans.messages, { token, planId: w.planId }), reaches: true },
  // Listings, like plans, are open to everyone of their world and city.
  "market.list": { call: (w, token) => w.t.query(api.market.list, { token }) },
  "market.get": { call: (w, token) => w.t.query(api.market.get, { token, listingId: w.listingId }) },
  "market.seller": { call: (w, token) => w.t.query(api.market.seller, { token, profileId: w.newcomer.profileId }) },
  "market.mine": { call: (w, token) => w.t.query(api.market.mine, { token }) },
  "marketChats.list": { call: (w, token) => w.t.query(api.marketChats.list, { token }) },
  "marketChats.get": { call: (w, token) => w.t.query(api.marketChats.get, { token, chatId: w.chatId }), reaches: true },
  "marketChats.messages": { call: (w, token) => w.t.query(api.marketChats.messages, { token, chatId: w.chatId }), reaches: true },
  "marketChats.hasUnread": { call: (w, token) => w.t.query(api.marketChats.hasUnread, { token }) },
  "safety.blocked": { call: (w, token) => w.t.query(api.safety.blocked, { token }) },
  "housing.list": { call: (w, token) => w.t.query(api.housing.list, { token }), anyone: true },
  "housing.saved": { call: (w, token) => w.t.query(api.housing.saved, { token }), anyone: true },
  "housing.sample": { call: (w, token) => w.t.query(api.housing.sample, { token, source: "sample-a", externalId: "A1" }) },
};

// `error` is what a real stranger gets; without it the call only ever touches their own data.
const mutations: Record<string, { call: Call; error?: string; anyone?: boolean }> = {
  "profiles.update": { call: (w, token) => w.t.mutation(api.profiles.update, { token, nickname: "Changed" }) },
  "profiles.getUploadUrl": { call: (w, token) => w.t.mutation(api.profiles.getUploadUrl, { token }) },
  "profiles.setPhotos": { call: (w, token) => w.t.mutation(api.profiles.setPhotos, { token, photos: [{ path: "/demo/people/you-new.webp" }] }) },
  "profiles.setStay": { call: (w, token) => w.t.mutation(api.profiles.setStay, { token, ...stay }) },
  "profiles.setFilters": { call: (w, token) => w.t.mutation(api.profiles.setFilters, { token, filters: { ...filters, languages: [], topics: [] } }) },
  "profiles.setPaused": { call: (w, token) => w.t.mutation(api.profiles.setPaused, { token, paused: true }) },
  "profiles.deleteMe": { call: (w, token) => w.t.mutation(api.profiles.deleteMe, { token }) },
  "profiles.touch": { call: (w, token) => w.t.mutation(api.profiles.touch, { token }) },
  "discover.swipe": {
    call: (w, token) => w.t.mutation(api.discover.swipe, { token, profileId: w.newcomer.profileId, yes: true }),
    error: "NOT_AVAILABLE",
  },
  "discover.undoNo": { call: (w, token) => w.t.mutation(api.discover.undoNo, { token }) },
  "discover.seeSkipped": { call: (w, token) => w.t.mutation(api.discover.seeSkipped, { token }) },
  "matches.vote": {
    call: (w, token) => w.t.mutation(api.matches.vote, { token, matchId: w.matchId, missionKey: "study-spot", yes: true }),
    error: "NOT_FOUND",
  },
  "matches.answerProposal": {
    call: (w, token) => w.t.mutation(api.matches.answerProposal, { token, matchId: w.matchId, missionKey: "study-spot", accept: true }),
    error: "NOT_FOUND",
  },
  "matches.unmatch": { call: (w, token) => w.t.mutation(api.matches.unmatch, { token, matchId: w.matchId }), error: "NOT_FOUND" },
  "missions.cancel": { call: (w, token) => w.t.mutation(api.missions.cancel, { token, missionId: w.missionId }), error: "NOT_FOUND" },
  "missions.showCode": { call: (w, token) => w.t.mutation(api.missions.showCode, { token, missionId: w.missionId }), error: "NOT_FOUND" },
  "missions.redeemCode": { call: (w, token) => w.t.mutation(api.missions.redeemCode, { token, missionId: w.missionId, code: "000000" }), error: "NOT_FOUND" },
  "missions.proposeMeeting": {
    call: (w, token) => w.t.mutation(api.missions.proposeMeeting, { token, missionId: w.missionId, at: Date.now() + 60_000, placeName: "Somewhere dark" }),
    error: "NOT_FOUND",
  },
  "missions.acceptMeeting": { call: (w, token) => w.t.mutation(api.missions.acceptMeeting, { token, missionId: w.missionId, version: 1 }), error: "NOT_FOUND" },
  "live.share": { call: (w, token) => w.t.mutation(api.live.share, { token, missionId: w.missionId, lat: 45, lng: 9 }), error: "NOT_FOUND" },
  "live.stop": { call: (w, token) => w.t.mutation(api.live.stop, { token, missionId: w.missionId }), error: "NOT_FOUND" },
  "demo.jumpToMeeting": { call: (w, token) => w.t.mutation(api.demo.jumpToMeeting, { token, missionId: w.missionId }), error: "NOT_FOUND" },
  "housing.setSaved": { call: (w, token) => w.t.mutation(api.housing.setSaved, { token, groupKey: "sample-a:A1", saved: false }), anyone: true },
  "housing.forgetSaved": { call: (w, token) => w.t.mutation(api.housing.forgetSaved, { token }), anyone: true },
  "wishes.add": { call: (w, token) => w.t.mutation(api.wishes.add, { token, missionKey: "coffee" }) },
  "wishes.remove": { call: (w, token) => w.t.mutation(api.wishes.remove, { token, missionKey: "coffee" }) },
  "profiles.setStudentBadge": { call: (w, token) => w.t.mutation(api.profiles.setStudentBadge, { token, on: true }) },
  "missions.compliment": { call: (w, token) => w.t.mutation(api.missions.compliment, { token, missionId: w.missionId, kind: "laugh" }), error: "NOT_FOUND" },
  "missions.setPhoto": { call: (w, token) => w.t.mutation(api.missions.setPhoto, { token, missionId: w.missionId, storageId: null }), error: "NOT_FOUND" },
  "missions.setShareOk": { call: (w, token) => w.t.mutation(api.missions.setShareOk, { token, missionId: w.missionId, ok: true }), error: "NOT_FOUND" },
  "messages.send": { call: (w, token) => w.t.mutation(api.messages.send, { token, matchId: w.matchId, text: "hi" }), error: "NOT_FOUND" },
  "plans.create": {
    call: (w, token) =>
      w.t.mutation(api.plans.create, { token, title: "Mine", description: "Ten letters at least", startsAt: Date.now() + 3_600_000, capacity: 3, placeName: "Home" }),
  },
  // Joining is open to whoever is in the same world: the outsider is refused below.
  "plans.join": { call: (w, token) => w.t.mutation(api.plans.join, { token, planId: w.planId }) },
  "plans.leave": { call: (w, token) => w.t.mutation(api.plans.leave, { token, planId: w.planId }), error: "NOT_FOUND" },
  "plans.remove": { call: (w, token) => w.t.mutation(api.plans.remove, { token, planId: w.planId, profileId: w.local.profileId }), error: "NOT_FOUND" },
  "plans.cancel": { call: (w, token) => w.t.mutation(api.plans.cancel, { token, planId: w.planId }), error: "NOT_FOUND" },
  "plans.send": { call: (w, token) => w.t.mutation(api.plans.send, { token, planId: w.planId, text: "hi" }), error: "NOT_FOUND" },
  "market.addPhoto": { call: (w, token) => w.t.mutation(api.market.addPhoto, { token, bytes: jpeg(), requestId: "r3" }) },
  "market.dropPhoto": { call: (w, token) => w.t.mutation(api.market.dropPhoto, { token, photoId: w.photoId }), error: "NOT_FOUND" },
  "market.create": {
    call: (w, token) => w.t.mutation(api.market.create, { token, requestId: "r4", ...listing, photos: [w.photoId] }),
    error: "INVALID_INPUT",
  },
  "market.update": {
    call: (w, token) => w.t.mutation(api.market.update, { token, listingId: w.listingId, version: 1, ...listing, photos: [w.photoId] }),
    error: "NOT_FOUND",
  },
  "market.setStatus": {
    call: (w, token) => w.t.mutation(api.market.setStatus, { token, listingId: w.listingId, status: "sold", version: 1 }),
    error: "NOT_FOUND",
  },
  "market.remove": { call: (w, token) => w.t.mutation(api.market.remove, { token, listingId: w.listingId }), error: "NOT_FOUND" },
  // Anyone of the same world may report a listing: elsewhere is covered below.
  "market.report": { call: (w, token) => w.t.mutation(api.market.report, { token, listingId: w.listingId, reason: "scam" }) },
  // Anyone of the same world and city may ask about a listing.
  "marketChats.start": {
    call: (w, token) => w.t.mutation(api.marketChats.start, { token, listingId: w.listingId, text: "Hi", requestId: "r6" }),
  },
  "marketChats.send": {
    call: (w, token) => w.t.mutation(api.marketChats.send, { token, chatId: w.chatId, text: "Hi", requestId: "r7" }),
    error: "NOT_FOUND",
  },
  "marketChats.markRead": { call: (w, token) => w.t.mutation(api.marketChats.markRead, { token, chatId: w.chatId }), error: "NOT_FOUND" },
  // Anyone in the same world may block or report; people elsewhere are covered below.
  "safety.block": { call: (w, token) => w.t.mutation(api.safety.block, { token, profileId: w.newcomer.profileId }) },
  "safety.unblock": { call: (w, token) => w.t.mutation(api.safety.unblock, { token, profileId: w.newcomer.profileId }) },
  "safety.report": { call: (w, token) => w.t.mutation(api.safety.report, { token, profileId: w.newcomer.profileId, reason: "rude" }) },
};

/** These two make a new person, so an unknown key is welcome if it is well formed. */
const entrances: Record<string, (w: World, token: string) => Promise<unknown>> = {
  "profiles.create": (w, token) => w.t.mutation(api.profiles.create, { token, adult: true, ...identity, ...stay }),
  "demo.start": (w, token) => w.t.mutation(api.demo.start, { token, role: "new" }),
};

it("covers every public function", async () => {
  const modules = import.meta.glob<Record<string, { isPublic?: boolean }>>(["./*.ts", "!./*.test.ts", "!./test.helpers.ts", "!./*.helpers.ts"], { eager: true });
  const exported = Object.entries(modules).flatMap(([path, module]) =>
    Object.entries(module)
      .filter(([, value]) => value?.isPublic)
      .map(([name]) => `${path.slice(2, -3)}.${name}`),
  );
  expect(exported.sort()).toEqual([...Object.keys(queries), ...Object.keys(mutations), ...Object.keys(entrances), "housing.open"].sort());
});

describe("without a real key", () => {
  it.each(["", "not-a-key", newToken()])("queries answer null and mutations refuse (%#)", async (token) => {
    const w = await world();
    for (const { call, anyone } of Object.values(queries)) if (!anyone) expect(await call(w, token)).toBeNull();
    for (const [name, { call, anyone }] of Object.entries(mutations)) if (!anyone) await expect(call(w, token), name).rejects.toThrow("NO_PROFILE");
  });

  it("looking for a home takes a well formed key, and shows no demo and nobody's saves", async () => {
    const w = await world();
    for (const token of ["", "not-a-key"]) {
      for (const { call, anyone } of Object.values(queries)) if (anyone) expect(await call(w, token)).toBeNull();
      for (const { call, anyone } of Object.values(mutations)) if (anyone) await expect(call(w, token)).rejects.toThrow("INVALID_INPUT");
    }
    const token = newToken();
    expect(await queries["housing.list"].call(w, token)).toEqual({ state: "off", groups: [], notices: [] });
    expect(await queries["housing.saved"].call(w, token)).toEqual({ items: [] });
    expect(await queries["housing.sample"].call(w, token)).toBeNull();
    expect(await w.t.query(api.housing.open, {})).toBe(false);
  });

  it("does not let an empty or made up key become a person", async () => {
    const w = await world();
    for (const call of Object.values(entrances)) {
      await expect(call(w, "")).rejects.toThrow("INVALID_INPUT");
      await expect(call(w, "x".repeat(64))).rejects.toThrow("INVALID_INPUT");
      await expect(call(w, w.newcomer.token)).rejects.toThrow("ALREADY_EXISTS");
    }
  });
});

describe("as somebody else", () => {
  it.each(["stranger", "outsider"] as const)("a %s reads nothing that is not theirs", async (who) => {
    const w = await world();
    for (const [name, { call, reaches }] of Object.entries(queries)) {
      const answer = await call(w, w[who].token);
      if (reaches) expect(answer, name).toBeNull();
      expect(JSON.stringify(answer), name).not.toContain("private words");
    }
  });

  it.each(["stranger", "outsider"] as const)("a %s changes nothing that is not theirs", async (who) => {
    const w = await world();
    const before = await theirs(w);
    for (const [name, { call, error }] of Object.entries(mutations)) {
      if (error) await expect(call(w, w[who].token), name).rejects.toThrow(error);
    }
    expect(await theirs(w)).toEqual(before);
  });

  it("cannot open or join a plan of another world", async () => {
    const w = await world();
    for (const name of ["plans.get", "plans.person"]) expect(await queries[name].call(w, w.outsider.token), name).toBeNull();
    await expect(mutations["plans.join"].call(w, w.outsider.token)).rejects.toThrow("NOT_FOUND");
  });

  it("cannot see, report or publish with what is in another world", async () => {
    const w = await world();
    for (const name of ["market.get", "market.seller"]) expect(await queries[name].call(w, w.outsider.token), name).toBeNull();
    await expect(mutations["market.report"].call(w, w.outsider.token)).rejects.toThrow("NOT_FOUND");
    await expect(mutations["marketChats.start"].call(w, w.outsider.token)).rejects.toThrow("NOT_FOUND");
  });

  it("cannot block or report someone from another world", async () => {
    const w = await world();
    await expect(mutations["safety.block"].call(w, w.outsider.token)).rejects.toThrow("NOT_FOUND");
    await expect(mutations["safety.report"].call(w, w.outsider.token)).rejects.toThrow("NOT_FOUND");
  });
});

/** Everything the two people of the match can see. */
const theirs = async (w: World) =>
  Promise.all(
    [w.newcomer.token, w.local.token].map(async (token) => [
      await w.t.query(api.profiles.me, { token }),
      await getMatch(w.t, token, w.matchId),
      await w.t.query(api.messages.list, { token, matchId: w.matchId }),
      await w.t.query(api.plans.messages, { token, planId: w.planId }),
      await w.t.query(api.market.get, { token, listingId: w.listingId }),
    ]),
  );

const send = (t: Test, token: string, matchId: Id<"matches">) => t.mutation(api.messages.send, { token, matchId, text: "hi" });

describe("writing when it is not allowed", () => {
  it("needs a mission first", async () => {
    const t = newTest();
    const match = await addMatch(t);
    await expect(send(t, match.newcomer.token, match.matchId)).rejects.toThrow("CHAT_LOCKED");
  });

  it("stops after an unmatch and after a block", async () => {
    const w = await world();
    await w.t.mutation(api.matches.unmatch, { token: w.local.token, matchId: w.matchId });
    await expect(send(w.t, w.newcomer.token, w.matchId)).rejects.toThrow("NOT_FOUND");

    const other = await world();
    await other.t.mutation(api.safety.block, { token: other.local.token, profileId: other.newcomer.profileId });
    await expect(send(other.t, other.newcomer.token, other.matchId)).rejects.toThrow("NOT_FOUND");
  });
});

describe("bending the game", () => {
  it("refuses a mission that is not in the deck", async () => {
    const t = newTest();
    const match = await addMatch(t);
    const vote = t.mutation(api.matches.vote, { token: match.newcomer.token, matchId: match.matchId, missionKey: "made-up", yes: true });
    await expect(vote).rejects.toThrow("INVALID_INPUT");
  });

  it("cannot get a stamp alone, with its own code", async () => {
    const w = await world();
    const mine = { token: w.newcomer.token, missionId: w.missionId };
    const { code } = await w.t.mutation(api.missions.showCode, mine);
    expect(await w.t.mutation(api.missions.redeemCode, { ...mine, code })).toEqual({ result: "expired" });
    expect((await getMatch(w.t, w.newcomer.token, w.matchId)).doneCount).toBe(0);
  });

  it("cannot jump to a meeting outside the demo", async () => {
    const w = await world();
    await expect(w.t.mutation(api.demo.jumpToMeeting, { token: w.newcomer.token, missionId: w.missionId })).rejects.toThrow("NOT_FOUND");
  });

  it("cannot swipe itself or anyone it could not see", async () => {
    const t = newTest();
    const me = await addPerson(t);
    const local = { role: "local" } as const;
    const targets = {
      myself: me,
      sameRole: await addPerson(t),
      otherCity: await addPerson(t, { stay: { ...local, cityId: "madrid" } }),
      otherWorld: await addPerson(t, { profile: { world: "elsewhere" }, stay: local }),
      paused: await addPerson(t, { profile: { paused: true }, stay: local }),
      hidden: await addPerson(t, { profile: { hidden: true }, stay: local }),
      noPhotos: await addPerson(t, { profile: { photos: [] }, stay: local }),
    };
    for (const [name, target] of Object.entries(targets)) {
      const swipe = t.mutation(api.discover.swipe, { token: me.token, profileId: target.profileId, yes: true });
      await expect(swipe, name).rejects.toThrow("NOT_AVAILABLE");
    }
  });

  it("gets no more yeses by claiming it is tomorrow", async () => {
    const t = newTest();
    const me = await addPerson(t, { usage: { yesDay: today, yesCount: 15 } });
    const local = await addPerson(t, { stay: { role: "local" } });
    await t.query(api.discover.feed, { token: me.token, today: "2099-01-01" });
    await expect(t.mutation(api.discover.swipe, { token: me.token, profileId: local.profileId, yes: true })).rejects.toThrow("YES_LIMIT");
  });

  it("cannot attach someone else's photo", async () => {
    const t = newTest();
    const [owner, thief] = [await addPerson(t), await addPerson(t)];
    const storageId = await t.run((ctx) => ctx.storage.store(new Blob(["photo"], { type: "image/jpeg" })));
    await t.mutation(api.profiles.setPhotos, { token: owner.token, photos: [{ storageId }] });
    await expect(t.mutation(api.profiles.setPhotos, { token: thief.token, photos: [{ storageId }] })).rejects.toThrow("INVALID_INPUT");
  });
});
