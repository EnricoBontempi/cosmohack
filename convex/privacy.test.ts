/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { publish } from "./market.fake.helpers";
import { addMatch, addPerson, agree, getMatch, newTest, vote, type Test } from "./test.helpers";

// Nothing anyone reads may change because of what another person does with third people.

const today = new Date().toISOString().slice(0, 10);

/** Every answer B can get that involves A. */
async function readings(t: Test, token: string, other: Id<"profiles">, matchId?: Id<"matches">) {
  return {
    feed: await t.query(api.discover.feed, { token, today }),
    profile: await t.query(api.discover.profile, { token, profileId: other }),
    list: await t.query(api.matches.list, { token }),
    get: matchId ? await t.query(api.matches.get, { token, matchId }) : null,
    messages: matchId ? await t.query(api.messages.list, { token, matchId }) : null,
    passport: await t.query(api.passport.get, { token }),
  };
}

const PRIVATE_FIELDS = ["openMissions", "seenCount", "hidden", "botReply", "closedReason", "pendingKey", "remainingMs", "wishes", "code"];

function expectNoPrivateFields(answers: unknown) {
  const text = JSON.stringify(answers);
  for (const field of PRIVATE_FIELDS) expect(text).not.toContain(`"${field}":`);
}

/** A matches three other people and has a mission open with each. */
async function busyElsewhere(t: Test, a: Awaited<ReturnType<typeof addPerson>>) {
  for (let i = 0; i < 3; i++) await agree(t, await addMatch(t, a));
  expect((await t.query(api.profiles.me, { token: a.token }))!.openMissions).toBe(3);
}

describe("what A does with others", () => {
  it("changes nothing for someone A has a match with", async () => {
    const t = newTest();
    const a = await addPerson(t);
    const match = await addMatch(t, a);
    const b = match.local;
    const before = await readings(t, b.token, a.profileId, match.matchId);
    await busyElsewhere(t, a);
    const after = await readings(t, b.token, a.profileId, match.matchId);
    expect(after).toEqual(before);
    expectNoPrivateFields(after);
  });

  it("changes nothing for someone who only sees A's card", async () => {
    const t = newTest();
    const a = await addPerson(t);
    const b = await addPerson(t, { stay: { role: "local" } });
    const before = await readings(t, b.token, a.profileId);
    await busyElsewhere(t, a);
    const after = await readings(t, b.token, a.profileId);
    // The new matches are with other Locals, so B still sees exactly A.
    expect(after).toEqual(before);
    expect(after.feed!.cards.map((card) => card.profileId)).toEqual([a.profileId]);
    expectNoPrivateFields(after);
  });
});

/** A has no free slot. B must not be able to tell whether A has said yes. */
async function fullMatch() {
  const t = newTest();
  const a = await addPerson(t, { usage: { openMissions: 3 } });
  const match = await addMatch(t, a);
  const deck = (await getMatch(t, match.local.token, match.matchId)).round!.cards;
  return { t, a, b: match.local, matchId: match.matchId, deck };
}

describe("a yes that is waiting for a free slot", () => {
  it("cannot be seen while swiping missions", async () => {
    const { t, a, b, matchId, deck } = await fullMatch();
    await vote(t, b.token, matchId, deck[0], true);
    const before = await readings(t, b.token, a.profileId, matchId);
    expect(await vote(t, a.token, matchId, deck[0], true)).toEqual({ result: "yourLimit" });
    const after = await readings(t, b.token, a.profileId, matchId);
    expect(after).toEqual(before);
    expectNoPrivateFields(after);
  });

  it("cannot be seen on a proposal", async () => {
    const { t, a, b, matchId, deck } = await fullMatch();
    for (const key of deck) {
      await vote(t, a.token, matchId, key, false);
      await vote(t, b.token, matchId, key, false);
    }
    const proposed = (await getMatch(t, b.token, matchId)).round!.key!;
    await t.mutation(api.matches.answerProposal, { token: b.token, matchId, missionKey: proposed, accept: true });
    const before = await readings(t, b.token, a.profileId, matchId);
    await t.mutation(api.matches.answerProposal, { token: a.token, matchId, missionKey: proposed, accept: true });
    expect((await getMatch(t, a.token, matchId)).round!.phase).toBe("yourLimit");
    const after = await readings(t, b.token, a.profileId, matchId);
    expect(after).toEqual(before);
    expectNoPrivateFields(after);
  });
});

it("every public function declares what it returns", () => {
  const modules = import.meta.glob<Record<string, { isPublic?: boolean; exportReturns: () => string }>>(
    ["./*.ts", "!./*.test.ts", "!./test.helpers.ts"],
    { eager: true },
  );
  const functions = Object.values(modules).flatMap((module) => Object.entries(module).filter(([, value]) => value?.isPublic));
  expect(functions.length).toBeGreaterThan(20);
  for (const [name, fn] of functions) expect(JSON.parse(fn.exportReturns()), name).not.toBeNull();
});

describe("what UniMarket answers", () => {
  it("never carries anything of the matching, a token or somebody's request id", async () => {
    const t = newTest();
    const seller = await addPerson(t);
    const buyer = await addPerson(t);
    const listingId = await publish(t, seller);
    const chatId = await t.mutation(api.marketChats.start, {
      token: buyer.token,
      listingId,
      text: "Hi",
      requestId: "private-request",
    });
    const answers = [];
    for (const { token } of [seller, buyer]) {
      answers.push(
        await t.query(api.market.list, { token }),
        await t.query(api.market.get, { token, listingId }),
        await t.query(api.market.seller, { token, profileId: seller.profileId }),
        await t.query(api.market.mine, { token }),
        await t.query(api.marketChats.list, { token }),
        await t.query(api.marketChats.get, { token, chatId }),
        await t.query(api.marketChats.messages, { token, chatId }),
      );
    }
    const text = JSON.stringify(answers);
    // "hidden" on a listing is its own flag, which only its seller can ever see raised.
    const fields = [...PRIVATE_FIELDS.filter((field) => field !== "hidden"), "tokenHash", "gender", "filters", "prompts", "requestId", "showMe"];
    for (const field of fields) expect(text).not.toContain(`"${field}":`);
    expect(text).not.toContain('"hidden":true');
    expect(text).not.toContain("private-request");
  });
});
