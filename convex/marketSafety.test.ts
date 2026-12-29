import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LISTING_KEEP_MS, MARKET_DRAFT_TTL_MS, PURGE_BATCH } from "../shared/limits";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { addPhoto, DAY, dump, get, list, NOW, publish, requestId, status, type Someone } from "./market.fake.helpers";
import { addPerson, newTest, newToken, type Test } from "./test.helpers";

let t: Test;
let seller: Someone;
let buyer: Someone;
let listingId: Id<"listings">;
let chatId: Id<"marketChats">;

beforeEach(async () => {
  vi.useFakeTimers({ now: NOW });
  t = newTest();
  seller = await addPerson(t);
  buyer = await addPerson(t);
  listingId = await publish(t, seller);
  chatId = await ask(buyer, listingId);
});
afterEach(() => vi.useRealTimers());

const ask = (who: Someone, id: Id<"listings">) =>
  t.mutation(api.marketChats.start, { token: who.token, listingId: id, text: "Hi there", requestId: requestId() });
const chat = (who: Someone) => t.query(api.marketChats.get, { token: who.token, chatId });
const rows = async (who: Someone) => (await t.query(api.marketChats.list, { token: who.token }))!.length;
const sweepAt = async (time: number) => {
  vi.setSystemTime(time);
  await t.mutation(internal.cleanup.sweep, {});
};
const finish = () => t.finishAllScheduledFunctions(vi.runAllTimers);
const EMPTY = { listings: [], photos: [], chats: [], messages: [], events: [], reports: [], files: [] };

describe("blocks", () => {
  it.each(["the buyer", "the seller"])("hide listing and chat from both when %s blocks, until undone", async (who) => {
    const [from, to] = who === "the buyer" ? [buyer, seller] : [seller, buyer];
    await t.mutation(api.safety.block, { token: from.token, profileId: to.profileId });
    expect(await get(t, buyer, listingId)).toBeNull();
    expect(await list(t, buyer)).toEqual([]);
    expect(await t.query(api.market.seller, { token: buyer.token, profileId: seller.profileId })).toBeNull();
    for (const person of [buyer, seller]) {
      expect(await chat(person)).toBeNull();
      expect(await rows(person)).toBe(0);
      expect(await t.query(api.marketChats.hasUnread, { token: person.token })).toBe(false);
      await expect(
        t.mutation(api.marketChats.send, { token: person.token, chatId, text: "x", requestId: requestId() }),
      ).rejects.toThrow("NOT_FOUND");
    }
    await t.mutation(api.safety.unblock, { token: from.token, profileId: to.profileId });
    expect(await get(t, buyer, listingId)).not.toBeNull();
    expect(await rows(seller)).toBe(1);
  });
});

describe("a hidden profile", () => {
  it("has no listings to see, cannot publish and cannot write", async () => {
    await t.run((ctx) => ctx.db.patch("profiles", seller.profileId, { hidden: true }));
    expect(await get(t, buyer, listingId)).toBeNull();
    expect(await list(t, buyer)).toEqual([]);
    expect((await chat(buyer))!.writableUntil).toBe(0);
    await expect(publish(t, seller, { photos: [] })).rejects.toThrow("MARKET_UNAVAILABLE");
    await expect(
      t.mutation(api.marketChats.send, { token: seller.token, chatId, text: "x", requestId: requestId() }),
    ).rejects.toThrow("MARKET_UNAVAILABLE");
  });
});

describe("reports", () => {
  const report = (who: Someone) => t.mutation(api.market.report, { token: who.token, listingId, reason: "misleading" });

  it("hide it from the one who reported, and from everyone after three different people", async () => {
    const [second, third, watcher] = [await addPerson(t), await addPerson(t), await addPerson(t)];
    await report(buyer);
    expect(await get(t, buyer, listingId)).toBeNull();
    expect((await chat(buyer))!.listing).toMatchObject({ title: "Secret lamp", linkable: false, photoUrl: null });
    await report(buyer);
    await report(second);
    expect(await get(t, watcher, listingId)).not.toBeNull();
    await report(third);
    expect(await get(t, watcher, listingId)).toBeNull();
    expect((await get(t, seller, listingId))!.hidden).toBe(true);

    await t.mutation(internal.marketAdmin.setHidden, { listingId, hidden: false });
    expect(await get(t, watcher, listingId)).not.toBeNull();
    expect((await dump(t)).reports).toEqual([]);
  });
});

/** Enough rows that one round of cleaning cannot delete them all. */
const flood = (from: Id<"profiles">) =>
  t.run(async (ctx) => {
    for (let i = 0; i < PURGE_BATCH + 50; i++) {
      await ctx.db.insert("marketMessages", { world: "real", chatId, from, text: "x", requestId: `flood-${i}` });
    }
  });

describe("deleting the account", () => {
  it("leaves nothing of who sells, at once for the other and then in the data", async () => {
    await addPhoto(t, seller);
    await status(t, seller, listingId, "reserved");
    await flood(buyer.profileId);
    await t.mutation(api.profiles.deleteMe, { token: seller.token });
    expect(await get(t, buyer, listingId)).toBeNull();
    expect(await chat(buyer)).toBeNull();
    await finish();
    expect(await dump(t)).toEqual(EMPTY);
  });

  it("takes the chats of who buys, with the words of both, and leaves the listing", async () => {
    await t.mutation(api.marketChats.send, { token: seller.token, chatId, text: "Yes", requestId: requestId() });
    await addPhoto(t, buyer);
    const other = await publish(t, seller);
    await t.mutation(api.market.report, { token: buyer.token, listingId: other, reason: "scam" });
    await flood(seller.profileId);
    await t.mutation(api.profiles.deleteMe, { token: buyer.token });
    expect(await chat(seller)).toBeNull();
    await finish();
    const left = await dump(t);
    expect([left.chats, left.messages, left.reports]).toEqual([[], [], []]);
    expect(left.listings).toHaveLength(2);
    expect(left.files).toHaveLength(2);
  });
});

describe("time", () => {
  it("expires a listing at the end of its last day, once", async () => {
    await sweepAt(NOW + 29 * DAY);
    expect((await get(t, seller, listingId))!.status).toBe("available");
    await sweepAt(NOW + 31 * DAY);
    await sweepAt(NOW + 31 * DAY);
    const seen = (await get(t, seller, listingId))!;
    expect(seen.status).toBe("expired");
    expect(seen.closedAt).toBe(seen.expiresAt);
    expect((await dump(t)).events.map((event) => event.change)).toEqual([{ type: "status", to: "expired" }]);
  });

  it("forgets a closed listing after a month, chats and files included", async () => {
    await status(t, seller, listingId, "sold");
    await sweepAt(NOW + LISTING_KEEP_MS - 60_000);
    expect((await dump(t)).listings).toHaveLength(1);
    await flood(buyer.profileId);
    await sweepAt(NOW + LISTING_KEEP_MS + 60_000);
    await finish();
    expect(await dump(t)).toEqual(EMPTY);
  });

  it("drops a photo nobody published after a day, and keeps the published ones", async () => {
    await addPhoto(t, seller);
    await sweepAt(NOW + MARKET_DRAFT_TTL_MS - 60_000);
    expect((await dump(t)).photos).toHaveLength(2);
    await sweepAt(NOW + MARKET_DRAFT_TTL_MS + 60_000);
    expect((await dump(t)).photos).toHaveLength(1);
    expect((await dump(t)).files).toHaveLength(1);
  });
});

describe("a demo world", () => {
  it("takes its uploaded photos with it", async () => {
    const token = newToken();
    await t.mutation(api.demo.start, { token, role: "new", cityId: "milan" });
    const guest = { token, profileId: (await t.query(api.profiles.me, { token }))!.profileId };
    await publish(t, guest);
    const before = (await dump(t)).files.length;
    vi.setSystemTime(NOW + 25 * 60 * 60 * 1000);
    await t.mutation(internal.cleanup.oldWorlds, {});
    await finish();
    expect((await dump(t)).files).toHaveLength(before - 1);
    expect((await dump(t)).listings.every((listing) => listing.world === "real")).toBe(true);
  });
});
