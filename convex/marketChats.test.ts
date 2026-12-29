import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  LISTING_CHAT_AFTER_MS,
  MARKET_CHATS_PER_DAY,
  MARKET_MESSAGES_PER_MINUTE,
} from "../shared/limits";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { DAY, dump, fields, HOUR, NOW, publish, requestId, status, type Someone } from "./market.fake.helpers";
import { addPerson, newTest, type Test } from "./test.helpers";

let t: Test;
let seller: Someone;
let buyer: Someone;
let second: Someone;
let listingId: Id<"listings">;

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  t = newTest();
  seller = await addPerson(t);
  buyer = await addPerson(t);
  second = await addPerson(t);
  listingId = await publish(t, seller);
});
afterEach(() => vi.useRealTimers());

const start = (who: Someone, text = "Is it still available?", request = requestId(), id = listingId) =>
  t.mutation(api.marketChats.start, { token: who.token, listingId: id, text, requestId: request });
const send = (who: Someone, chatId: Id<"marketChats">, text = "Hello", request = requestId()) =>
  t.mutation(api.marketChats.send, { token: who.token, chatId, text, requestId: request });
const chat = (who: Someone, chatId: string) => t.query(api.marketChats.get, { token: who.token, chatId });
const entries = (who: Someone, chatId: string) => t.query(api.marketChats.messages, { token: who.token, chatId });
const rows = (who: Someone) => t.query(api.marketChats.list, { token: who.token });
const unread = (who: Someone) => t.query(api.marketChats.hasUnread, { token: who.token });
const texts = async (who: Someone, chatId: string) =>
  (await entries(who, chatId))!.map((entry) => (entry.kind === "message" ? entry.text : entry.change.type));
const update = async (over: object) => {
  const mine = (await t.query(api.market.get, { token: seller.token, listingId }))!;
  await t.mutation(api.market.update, {
    token: seller.token,
    listingId,
    version: mine.version,
    ...fields,
    photos: mine.photos.map((photo) => photo.photoId),
    ...over,
  });
};

describe("who is in a chat", () => {
  it("gives each buyer a chat of their own, which the other cannot read", async () => {
    const one = await start(buyer, "From the first");
    const two = await start(second, "From the second");
    expect(two).not.toBe(one);
    expect(await texts(seller, one)).toEqual(["From the first"]);
    expect(await texts(seller, two)).toEqual(["From the second"]);
    expect(await chat(second, one)).toBeNull();
    expect(await entries(second, one)).toBeNull();
    await expect(send(second, one)).rejects.toThrow("NOT_FOUND");
    await expect(t.mutation(api.marketChats.markRead, { token: second.token, chatId: one })).rejects.toThrow("NOT_FOUND");
    expect((await rows(seller))!.map((row) => [row.chatId, row.role])).toEqual([[two, "selling"], [one, "selling"]]);
    expect((await rows(buyer))!.map((row) => row.role)).toEqual(["buying"]);
  });

  it("answers nothing for an id that is not a chat", async () => {
    expect(await chat(buyer, "nothing")).toBeNull();
    expect(await chat(buyer, listingId)).toBeNull();
  });

  it("goes back to the same chat when the buyer writes again, and once for a repeated send", async () => {
    const request = requestId();
    const one = await start(buyer, "Hi", request);
    expect(await start(buyer, "Hi", request)).toBe(one);
    expect(await start(buyer, "Still there?")).toBe(one);
    const again = requestId();
    await send(seller, one, "Yes", again);
    await send(seller, one, "Yes", again);
    expect(await texts(buyer, one)).toEqual(["Hi", "Still there?", "Yes"]);
    expect((await dump(t)).chats).toHaveLength(1);
  });

  it("does not let a seller write to their own listing, nor someone of another city", async () => {
    await expect(start(seller)).rejects.toThrow("NOT_FOUND");
    const away = await addPerson(t, { stay: { cityId: "paris" } });
    await expect(start(away)).rejects.toThrow("city");
    const elsewhere = await addPerson(t, { profile: { world: "demo" } });
    await expect(start(elsewhere)).rejects.toThrow("NOT_FOUND");
    expect((await dump(t)).chats).toHaveLength(0);
  });

  it("creates nothing for an empty message", async () => {
    await expect(start(buyer, "   ")).rejects.toThrow("INVALID_INPUT");
    expect((await dump(t)).chats).toHaveLength(0);
  });
});

describe("when one can write", () => {
  it("gives no new chat on a closed listing, and a week to the one that exists", async () => {
    const one = await start(buyer);
    await status(t, seller, listingId, "sold");
    await expect(start(second)).rejects.toThrow("LISTING_CLOSED");
    expect((await chat(buyer, one))!.writableUntil).toBeGreaterThanOrEqual(NOW + LISTING_CHAT_AFTER_MS);
    vi.setSystemTime(NOW + LISTING_CHAT_AFTER_MS - HOUR);
    await send(buyer, one);
    vi.setSystemTime(NOW + LISTING_CHAT_AFTER_MS + HOUR);
    await expect(send(buyer, one)).rejects.toThrow("LISTING_CLOSED");
    await expect(start(buyer)).rejects.toThrow("LISTING_CLOSED");
    expect(await texts(buyer, one)).toContain("Hello");
  });

  it("refuses a first message after the last day, before the sweep", async () => {
    vi.setSystemTime(NOW + 31 * DAY);
    await expect(start(buyer)).rejects.toThrow("LISTING_CLOSED");
  });

  it("keeps title and price of a removed listing, without photo or link", async () => {
    const one = await start(buyer);
    await t.mutation(api.market.remove, { token: seller.token, listingId });
    const seen = (await chat(buyer, one))!;
    expect(seen.listing).toMatchObject({ title: "Secret lamp", price: 25, status: "removed", photoUrl: null, linkable: false });
    expect(seen.writableUntil).toBeGreaterThan(Date.now());
    expect((await rows(buyer))![0].photoUrl).toBeNull();
  });

  it("is read only when the listing was hidden by reports", async () => {
    const one = await start(buyer);
    for (const reporter of [second, await addPerson(t), await addPerson(t)]) {
      await t.mutation(api.market.report, { token: reporter.token, listingId, reason: "scam" });
    }
    expect((await chat(buyer, one))!).toMatchObject({ writableUntil: 0, questions: [] });
    await expect(send(buyer, one)).rejects.toThrow("LISTING_CLOSED");
    await expect(send(seller, one)).rejects.toThrow("LISTING_CLOSED");
  });
});

describe("what happens to the listing", () => {
  it("is told to every buyer with one write, and not to one who came later", async () => {
    const one = await start(buyer);
    const two = await start(second);
    vi.setSystemTime(NOW + 1000);
    await update({ price: 20, title: "Cheaper lamp", pickupFrom: "2027-01-22" });
    await update({ price: null, title: "Cheaper lamp", pickupFrom: "2027-01-22", zone: "Navigli" });
    await status(t, seller, listingId, "reserved");
    expect((await dump(t)).events).toHaveLength(6);
    for (const chatId of [one, two]) {
      expect((await texts(seller, chatId)).slice(1)).toEqual(["price", "title", "pickup", "price", "edited", "status"]);
    }
    vi.setSystemTime(NOW + 2000);
    const late = await start(await addPerson(t));
    expect(await texts(seller, late)).toEqual(["Is it still available?"]);
  });
});

describe("the dot", () => {
  it("lights for the other person and goes off when they look", async () => {
    const one = await start(buyer);
    expect(await unread(seller)).toBe(true);
    expect(await unread(buyer)).toBe(false);
    await t.mutation(api.marketChats.markRead, { token: seller.token, chatId: one });
    expect(await unread(seller)).toBe(false);
    await send(seller, one);
    expect(await unread(buyer)).toBe(true);
    expect((await rows(buyer))![0].unread).toBe(true);
  });
});

describe("questions", () => {
  it("offers the buyer the ones not asked yet, and nothing to the seller", async () => {
    const one = await start(buyer, "Is it still available?");
    const keys = (await chat(buyer, one))!.questions.map((question) => question.key);
    expect(keys).toEqual(["condition", "pickup", "zone", "reason"]);
    expect((await chat(seller, one))!.questions).toEqual([]);
  });
});

describe("limits", () => {
  it(`starts at most ${MARKET_CHATS_PER_DAY} chats a day`, async () => {
    const listings = [listingId];
    let owner = seller;
    while (listings.length <= MARKET_CHATS_PER_DAY) {
      if (listings.length % 10 === 0) owner = await addPerson(t);
      listings.push(await publish(t, owner));
    }
    for (const id of listings.slice(0, MARKET_CHATS_PER_DAY)) {
      vi.setSystemTime(Date.now() + 4000);
      await start(buyer, "Hi", requestId(), id);
    }
    const last = listings[MARKET_CHATS_PER_DAY];
    await expect(start(buyer, "Hi", requestId(), last)).rejects.toThrow("MARKET_LIMIT");
    vi.setSystemTime(Date.now() + DAY);
    await start(buyer, "Hi", requestId(), last);
  });

  it(`sends at most ${MARKET_MESSAGES_PER_MINUTE} messages a minute`, async () => {
    const one = await start(buyer);
    for (let sent = 1; sent < MARKET_MESSAGES_PER_MINUTE; sent++) await send(buyer, one);
    await expect(send(buyer, one)).rejects.toThrow("TOO_FAST");
    await send(seller, one);
    vi.setSystemTime(Date.now() + 61_000);
    await send(buyer, one);
  });
});
