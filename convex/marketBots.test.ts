/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CITIES } from "../shared/catalog";
import { LISTINGS } from "../shared/market/catalog";
import { suggestedQuestions } from "../shared/market/script";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { addPhoto, DAY, dump, list, NOW, publish, requestId, status } from "./market.fake.helpers";
import { addPerson, newTest, newToken, type Test } from "./test.helpers";

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

async function demo(t: Test, cityId: "milan" | "paris" = "milan", worldId?: string) {
  const token = newToken();
  await t.mutation(api.demo.start, { token, role: "new", cityId, worldId });
  const me = (await t.query(api.profiles.me, { token }))!;
  return { token, profileId: me.profileId, worldId: me.worldId! };
}
type Guest = Awaited<ReturnType<typeof demo>>;

/** Lets the clock run, and everything booked in the meantime happen. */
async function pass(t: Test, ms: number) {
  for (let elapsed = 0; elapsed < ms; elapsed += 1000) {
    vi.advanceTimersByTime(1000);
    await t.finishInProgressScheduledFunctions();
  }
}

const feed = async (t: Test, me: Guest) => (await t.query(api.market.list, { token: me.token }))!.listings;
const chats = async (t: Test, me: Guest) => (await t.query(api.marketChats.list, { token: me.token }))!;
const texts = async (t: Test, me: Guest, chatId: string) =>
  (await t.query(api.marketChats.messages, { token: me.token, chatId }))!.flatMap((e) => (e.kind === "message" ? [e.text] : []));
const start = (t: Test, me: Guest, listingId: Id<"listings">, text: string) =>
  t.mutation(api.marketChats.start, { token: me.token, listingId, text, requestId: requestId() });
const send = (t: Test, me: Guest, chatId: Id<"marketChats">, text: string) =>
  t.mutation(api.marketChats.send, { token: me.token, chatId, text, requestId: requestId() });
const byTitle = async (t: Test, me: Guest, id: string) => {
  const title = LISTINGS.find((item) => item.id === id)!.title;
  return (await feed(t, me)).find((listing) => listing.title === title)!;
};

describe("a new demo world", () => {
  it("has the 10 listings of each city, in the order of the catalogue, and none expires while it lives", async () => {
    const t = newTest();
    const me = await demo(t);
    const all = (await dump(t)).listings;
    expect(all).toHaveLength(100);
    expect((await dump(t)).photos).toHaveLength(100);
    for (const city of CITIES) expect(all.filter((listing) => listing.cityId === city.key)).toHaveLength(10);
    const shown = await feed(t, me);
    expect(shown.map((l) => l.title)).toEqual(LISTINGS.filter((item) => item.cityId === "milan").map((item) => item.title));
    expect(shown[0].photoUrl).toBe(`/market/${LISTINGS[0].id}.webp`);
    for (const listing of all) expect(listing.expiresAt).toBeGreaterThan(NOW + 2 * DAY);
  });

  it("gives the real market nothing", async () => {
    const t = newTest();
    await demo(t);
    const real = await addPerson(t);
    expect(await list(t, real)).toEqual([]);
  });
});

describe("writing to a character", () => {
  it("answers every suggested question of a kit", async () => {
    const t = newTest();
    const me = await demo(t);
    const item = LISTINGS[0];
    const listing = await byTitle(t, me, item.id);
    const questions = suggestedQuestions(true, item.chat.question);
    const chatId = await start(t, me, listing.listingId, questions[0].text);
    await pass(t, 4000);
    for (const question of questions.slice(1)) {
      await send(t, me, chatId, question.text);
      await pass(t, 4000);
    }
    const all = await texts(t, me, chatId);
    expect(all).toHaveLength(questions.length * 2);
    expect(all[1]).toContain("still here");
    expect(all[3]).toBe(item.chat.condition);
    expect(all.at(-1)).toBe(item.chat.answer);
  });

  it("is honest with free text: once what it knows, once that it is simulated, then quiet", async () => {
    const t = newTest();
    const me = await demo(t);
    const chatId = await start(t, me, (await byTitle(t, me, LISTINGS[0].id)).listingId, "Can you do 10?");
    await pass(t, 4000);
    await send(t, me, chatId, "Please?");
    await pass(t, 4000);
    await send(t, me, chatId, "Hello?");
    await pass(t, 4000);
    const all = await texts(t, me, chatId);
    expect(all).toHaveLength(5);
    expect(all[1]).toMatch(/^Thanks for writing!/);
    expect(all[3]).toMatch(/simulated person/);
  });

  it("says nothing if the listing is gone, or the character blocked, in the meantime", async () => {
    const t = newTest();
    const me = await demo(t);
    const listing = await byTitle(t, me, LISTINGS[0].id);
    const chatId = await start(t, me, listing.listingId, "Is it still available?");
    await t.mutation(api.safety.block, { token: me.token, profileId: listing.seller.profileId });
    await pass(t, 4000);
    expect((await dump(t)).messages).toHaveLength(1);
    expect(chatId).toBeDefined();
  });

  it("does nothing outside a demo world", async () => {
    const t = newTest();
    const seller = await addPerson(t);
    const buyer = await addPerson(t);
    const listingId = await publish(t, seller);
    const chatId = await t.mutation(api.marketChats.start, { token: buyer.token, listingId, text: "Hi", requestId: "r" });
    const message = (await dump(t)).messages[0];
    await t.run((ctx) => ctx.db.patch("profiles", seller.profileId, { kind: "bot" }));
    await t.mutation(internal.marketBots.answer, { chatId, messageId: message._id });
    await t.mutation(internal.marketBots.ask, { listingId, step: 0 });
    expect((await dump(t)).messages).toHaveLength(1);
    expect((await dump(t)).chats).toHaveLength(1);
  });

  it("answers nobody between two people of a demo", async () => {
    const t = newTest();
    const me = await demo(t);
    const other = await demo(t, "milan", me.worldId);
    const listingId = await publish(t, me);
    const chatId = await start(t, other, listingId, "Is it still available?");
    await send(t, me, chatId, "Yes");
    await pass(t, 5000);
    expect(await texts(t, me, chatId)).toEqual(["Is it still available?", "Yes"]);
  });
});

describe("publishing in a demo", () => {
  it("brings three requests from three people within a minute, and changes nothing of the listing", async () => {
    const t = newTest();
    const me = await demo(t);
    const listingId = await publish(t, me);
    await pass(t, 60_000);
    const mine = await chats(t, me);
    expect(mine).toHaveLength(3);
    expect(new Set(mine.map((chat) => chat.other.profileId)).size).toBe(3);
    expect(mine.every((chat) => chat.other.simulated && chat.unread && chat.role === "selling")).toBe(true);

    const chatId = mine[0].chatId;
    await send(t, me, chatId, "Hi! Yes it is.");
    await pass(t, 5000);
    await send(t, me, chatId, "Come tomorrow?");
    await pass(t, 5000);
    const all = await texts(t, me, chatId);
    expect(all).toHaveLength(4);
    expect(all[2]).toMatch(/^Thanks for getting back/);
    const listing = (await t.query(api.market.get, { token: me.token, listingId }))!;
    expect(listing).toMatchObject({ status: "available", price: 25, version: 1 });
  });

  it.each(["reserved", "sold"] as const)("stops asking once the listing is %s", async (to) => {
    const t = newTest();
    const me = await demo(t);
    const listingId = await publish(t, me);
    await pass(t, 10_000);
    await status(t, me, listingId, to);
    await pass(t, 60_000);
    expect(await chats(t, me)).toHaveLength(1);
  });

  it("stops when the account or the world goes", async () => {
    const t = newTest();
    const me = await demo(t);
    await publish(t, me);
    await t.mutation(api.profiles.deleteMe, { token: me.token });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect((await dump(t)).chats).toEqual([]);
  });

  it("starts nothing for a photo alone or in the real market", async () => {
    const t = newTest();
    const me = await demo(t);
    await addPhoto(t, me);
    const real = await addPerson(t);
    await publish(t, real);
    await pass(t, 60_000);
    expect((await dump(t)).chats).toEqual([]);
  });
});
