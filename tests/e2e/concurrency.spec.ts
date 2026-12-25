import { expect, test } from "@playwright/test";
import { ConvexHttpClient } from "convex/browser";
import sharp from "sharp";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

// Real requests arriving together at the real local server, with no screens.
// Madrid, so the other tests keep finding the other cities empty.

const client = new ConvexHttpClient("http://127.0.0.1:3210");
// By default the client queues mutations one behind the other.
const together = { skipQueue: true };

type Who = { token: string; profileId: Id<"profiles"> };

const newToken = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex");

async function uploadPhoto(token: string): Promise<Id<"_storage">> {
  const photo = await sharp({ create: { width: 4, height: 5, channels: 3, background: "#006D77" } }).jpeg().toBuffer();
  const url = await client.mutation(api.profiles.getUploadUrl, { token }, together);
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: new Uint8Array(photo) });
  return ((await response.json()) as { storageId: Id<"_storage"> }).storageId;
}

// People are made one at a time: what has to happen at once is what they do next.
async function people(roles: ("new" | "local")[]): Promise<Who[]> {
  const made = [];
  for (const role of roles) made.push(await person(role));
  return made;
}

async function person(role: "new" | "local"): Promise<Who> {
  const token = newToken();
  await client.mutation(
    api.profiles.create,
    {
      token,
      nickname: "Tester",
      adult: true,
      gender: "undisclosed",
      homeCountry: "IT",
      homeCity: "Bari",
      languages: ["en"],
      prompts: [
        { key: "place", text: "the coffee is good" },
        { key: "along", text: "you walk fast" },
      ],
      cityId: "madrid",
      role,
      university: "Other",
      ...(role === "new" ? { arriveMonth: "2027-01", leaveMonth: "2027-06" } : {}),
      topics: ["food"],
    },
    together,
  );
  await client.mutation(api.profiles.setPhotos, { token, photos: [{ storageId: await uploadPhoto(token) }] }, together);
  const me = await client.query(api.profiles.me, { token });
  return { token, profileId: me!.profileId };
}

const sayYes = (from: Who, to: Who) => client.mutation(api.discover.swipe, { token: from.token, profileId: to.profileId, yes: true }, together);
const matchesOf = async (who: Who) => (await client.query(api.matches.list, { token: who.token }))!;
const openMissions = async (who: Who) => (await client.query(api.profiles.me, { token: who.token }))!.openMissions;
const getMatch = async (who: Who, matchId: Id<"matches">) => (await client.query(api.matches.get, { token: who.token, matchId }))!;
const vote = (who: Who, matchId: Id<"matches">, missionKey: string) =>
  client.mutation(api.matches.vote, { token: who.token, matchId, missionKey, yes: true }, together);

async function matched(newcomer: Who, local: Who) {
  await sayYes(newcomer, local);
  const { matchId } = await sayYes(local, newcomer);
  const { round } = await getMatch(newcomer, matchId!);
  return { matchId: matchId!, key: round!.cards[0] };
}

async function locked(newcomer: Who, local: Who) {
  const match = await matched(newcomer, local);
  await vote(newcomer, match.matchId, match.key);
  await vote(local, match.matchId, match.key);
  return match;
}

test("twenty couples say yes at the same instant and each gets one match", async () => {
  const all = await people(Array.from({ length: 40 }, (_, i) => (i % 2 === 0 ? "new" : "local")));
  const couples = Array.from({ length: 20 }, (_, i) => [all[2 * i], all[2 * i + 1]] as const);
  await Promise.all(couples.flatMap(([a, b]) => [sayYes(a, b), sayYes(b, a)]));
  for (const [a, b] of couples) {
    const [mine, theirs] = [await matchesOf(a), await matchesOf(b)];
    expect(mine).toHaveLength(1);
    expect(theirs.map((m) => m.matchId)).toEqual([mine[0].matchId]);
  }
});

test("five double yeses at once never take someone past three missions", async () => {
  const local = await person("local");
  const newcomers = await people(Array.from({ length: 7 }, () => "new"));
  await locked(newcomers[0], local);
  await locked(newcomers[1], local);
  expect(await openMissions(local)).toBe(2);

  const waiting = [];
  for (const newcomer of newcomers.slice(2)) {
    const match = await matched(newcomer, local);
    await vote(newcomer, match.matchId, match.key);
    waiting.push(match);
  }
  await Promise.all(waiting.map((match) => vote(local, match.matchId, match.key)));

  expect(await openMissions(local)).toBe(3);
  expect((await matchesOf(local)).filter((m) => m.missionKey !== null)).toHaveLength(3);
});

test("two votes at once lock one mission, two scans at once give one stamp", async () => {
  const [newcomer, local] = [await person("new"), await person("local")];
  const { matchId, key } = await matched(newcomer, local);
  await Promise.all([vote(newcomer, matchId, key), vote(local, matchId, key)]);
  expect(await openMissions(newcomer)).toBe(1);
  const { mission } = await getMatch(newcomer, matchId);

  // Both show a code and both scan the other's, in the same instant.
  const missionId = mission!.missionId;
  const [mine, theirs] = await Promise.all([newcomer, local].map((who) => client.mutation(api.missions.showCode, { token: who.token, missionId }, together)));
  const answers = await Promise.allSettled([
    client.mutation(api.missions.redeemCode, { token: newcomer.token, missionId, code: theirs.code }, together),
    client.mutation(api.missions.redeemCode, { token: local.token, missionId, code: mine.code }, together),
  ]);
  expect(answers.filter((answer) => answer.status === "fulfilled" && answer.value.result === "stamped")).toHaveLength(1);
  expect((await client.query(api.passport.get, { token: newcomer.token }))!).toMatchObject({ stamps: [{ missionKey: key }] });
  expect((await client.query(api.passport.get, { token: local.token }))!).toMatchObject({ guidedCount: 1 });
  expect((await getMatch(newcomer, matchId)).doneCount).toBe(1);
});
