/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  HIDDEN_LISTINGS_TO_STOP,
  LISTING_CHANGES_PER_HOUR,
  LISTINGS_LIVE_MAX,
  LISTINGS_PER_DAY,
  MARKET_DRAFT_PHOTOS_MAX,
  MARKET_UPLOADS_PER_DAY,
  PHOTO_MAX_BYTES,
} from "../shared/limits";
import { api, internal } from "./_generated/api";
import { addPhoto, DAY, dump, fields, get, HOUR, jpeg, list, NOW, publish, requestId, status, TODAY, type Someone } from "./market.fake.helpers";
import { addPerson, newTest, type Test } from "./test.helpers";

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

const code = (value: string, field?: string) => ({ data: field ? { code: value, field } : { code: value } });
const events = async (t: Test) => (await dump(t)).events.map((e) => (e.change.type === "status" ? e.change.to : e.change.type));

async function setup() {
  const t = newTest();
  const seller = await addPerson(t);
  const buyer = await addPerson(t, { stay: { role: "local" } });
  return { t, seller, buyer };
}

/** The same fields as the listing has, ready to be changed. */
async function edit(t: Test, who: Someone, listingId: Awaited<ReturnType<typeof publish>>, over: object = {}, version?: number) {
  const now = (await get(t, who, listingId))!;
  const { title, description, category, condition, items, price, zone, pickupFrom } = now;
  return await t.mutation(api.market.update, {
    token: who.token,
    listingId,
    version: version ?? now.version,
    title,
    description,
    category,
    condition,
    items,
    price,
    zone,
    pickupFrom,
    ...(now.pickupTo ? { pickupTo: now.pickupTo } : {}),
    photos: now.photos.map((photo) => photo.photoId),
    ...over,
  });
}

describe("publishing", () => {
  it("shows a listing to the people of its city, newest first", async () => {
    const { t, seller, buyer } = await setup();
    const first = await publish(t, seller);
    vi.advanceTimersByTime(1000);
    const second = await publish(t, seller, { price: null, items: ["a pot", "a pan"] });
    expect(await list(t, buyer)).toEqual([second, first]);
    const card = (await t.query(api.market.list, { token: buyer.token }))!;
    expect(card.currency).toBe("EUR");
    expect(card.listings[0]).toMatchObject({ pieces: 2, price: null, mine: false, status: "available", seller: { nickname: "Test" } });
    expect(await get(t, buyer, first)).toMatchObject({ title: "Secret lamp", version: 1, sample: false, more: [{ listingId: second }] });
  });

  it("is one listing for one request, however many taps", async () => {
    const { t, seller } = await setup();
    const id = requestId();
    const photos = [await addPhoto(t, seller)];
    const make = () => t.mutation(api.market.create, { token: seller.token, requestId: id, ...fields, photos });
    expect(await make()).toBe(await make());
    expect((await dump(t)).listings).toHaveLength(1);
  });

  it("keeps the city, the currency and the days of where it was born", async () => {
    const { t } = await setup();
    const tokyo = await addPerson(t, { stay: { cityId: "tokyo" } });
    const id = await publish(t, tokyo, { zone: "Hongo", price: 900, pickupFrom: "2026-01-01", pickupTo: "2027-01-25" });
    expect(await get(t, tokyo, id)).toMatchObject({ currency: "JPY", cityId: "tokyo", pickupFrom: TODAY, expiresAt: Date.parse("2027-01-25T15:00:00Z") });
  });

  it.each([
    [{ title: "ab" }, "INVALID_INPUT", "title"],
    [{ description: "no" }, "INVALID_INPUT", "description"],
    [{ price: 12.5 }, "INVALID_INPUT", "price"],
    [{ price: 501 }, "INVALID_INPUT", "price"],
    [{ zone: "My street 1" }, "INVALID_INPUT", "zone"],
    [{ items: ["one"] }, "INVALID_INPUT", "items"],
    [{ photos: [] }, "INVALID_INPUT", "photos"],
    [{ pickupTo: "2027-01-19" }, "PICKUP_DATES", undefined],
    [{ pickupFrom: "2027-08-01" }, "PICKUP_DATES", undefined],
  ])("refuses %o", async (over, error, field) => {
    const { t, seller } = await setup();
    await expect(publish(t, seller, over)).rejects.toMatchObject(code(error, field));
    expect((await dump(t)).listings).toHaveLength(0);
  });

  it("takes only my own unused photos, each once, five at most", async () => {
    const { t, seller, buyer } = await setup();
    const theirs = await addPhoto(t, buyer);
    const mine = await addPhoto(t, seller);
    const used = (await get(t, seller, await publish(t, seller)))!.photos[0].photoId;
    for (const photos of [[theirs], [used], [mine, mine]]) {
      await expect(publish(t, seller, { photos })).rejects.toMatchObject(code("INVALID_INPUT", "photos"));
    }
    const six = [];
    for (let i = 0; i < 6; i++) six.push(await addPhoto(t, seller));
    await expect(publish(t, seller, { photos: six })).rejects.toMatchObject(code("INVALID_INPUT", "photos"));
    expect((await get(t, seller, await publish(t, seller, { photos: six.slice(0, 5) })))!.photos.map((p) => p.photoId)).toEqual(six.slice(0, 5));
  });

  it("stops at ten live listings and at ten in a day", async () => {
    const { t, seller } = await setup();
    const ids = [];
    for (let i = 0; i < LISTINGS_LIVE_MAX; i++) ids.push(await publish(t, seller));
    await expect(publish(t, seller)).rejects.toMatchObject(code("LISTING_LIMIT"));
    // One sold makes room, but today's ten are still today's.
    await status(t, seller, ids[0], "sold");
    expect(LISTINGS_PER_DAY).toBe(LISTINGS_LIVE_MAX);
    await expect(publish(t, seller)).rejects.toMatchObject(code("LISTING_LIMIT"));
    vi.advanceTimersByTime(DAY + 1000);
    await publish(t, seller);
  });

  it("refuses a hidden person and somebody with three hidden listings", async () => {
    const { t, seller } = await setup();
    const hidden = await addPerson(t, { profile: { hidden: true } });
    await expect(publish(t, hidden, { photos: [] })).rejects.toMatchObject(code("MARKET_UNAVAILABLE"));
    for (let i = 0; i < HIDDEN_LISTINGS_TO_STOP; i++) {
      await t.mutation(internal.marketAdmin.setHidden, { listingId: await publish(t, seller), hidden: true });
    }
    await expect(publish(t, seller)).rejects.toMatchObject(code("MARKET_UNAVAILABLE"));
  });
});

describe("photos", () => {
  it("refuse anything that is not a small JPEG, and leave neither file nor row", async () => {
    const { t, seller } = await setup();
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47]).buffer;
    for (const bytes of [png, new ArrayBuffer(0), jpeg(PHOTO_MAX_BYTES + 1)]) {
      await expect(t.mutation(api.market.addPhoto, { token: seller.token, bytes, requestId: requestId() })).rejects.toMatchObject(code("INVALID_INPUT", "photos"));
    }
    expect(await dump(t)).toMatchObject({ photos: [], files: [] });
  });

  it("keep one file for a retry", async () => {
    const { t, seller } = await setup();
    const send = () => t.mutation(api.market.addPhoto, { token: seller.token, bytes: jpeg(), requestId: "again" });
    expect((await send()).photoId).toBe((await send()).photoId);
    expect((await dump(t)).files).toHaveLength(1);
  });

  it("limit drafts and uploads of a day", async () => {
    const { t, seller } = await setup();
    const drafts = [];
    for (let i = 0; i < MARKET_DRAFT_PHOTOS_MAX; i++) drafts.push(await addPhoto(t, seller));
    await expect(addPhoto(t, seller)).rejects.toMatchObject(code("MARKET_LIMIT"));
    for (let i = MARKET_DRAFT_PHOTOS_MAX; i < MARKET_UPLOADS_PER_DAY; i++) {
      await t.mutation(api.market.dropPhoto, { token: seller.token, photoId: drafts.shift()! });
      drafts.push(await addPhoto(t, seller));
    }
    await t.mutation(api.market.dropPhoto, { token: seller.token, photoId: drafts.shift()! });
    await expect(addPhoto(t, seller)).rejects.toMatchObject(code("MARKET_LIMIT"));
    vi.advanceTimersByTime(DAY);
    await addPhoto(t, seller);
  });

  it("can be dropped twice, but only my own drafts", async () => {
    const { t, seller, buyer } = await setup();
    const photoId = await addPhoto(t, seller);
    const drop = (who: Someone, id = photoId) => t.mutation(api.market.dropPhoto, { token: who.token, photoId: id });
    await expect(drop(buyer)).rejects.toMatchObject(code("NOT_FOUND"));
    await drop(seller);
    await drop(seller);
    expect(await dump(t)).toMatchObject({ photos: [], files: [] });
    const attached = (await get(t, seller, await publish(t, seller)))!.photos[0].photoId;
    await expect(drop(seller, attached)).rejects.toMatchObject(code("NOT_FOUND"));
  });
});

describe("who sees a listing", () => {
  it("is nobody of another city or world, and not the other way round", async () => {
    const { t, seller } = await setup();
    const id = await publish(t, seller);
    const paris = await addPerson(t, { stay: { cityId: "paris" } });
    const demo = await addPerson(t, { profile: { world: "demo" } });
    expect(await list(t, paris)).toEqual([]);
    expect(await list(t, demo)).toEqual([]);
    expect(await get(t, demo, id)).toBeNull();
    // Another city can open it by its address: it is the writing that needs the city.
    expect(await get(t, paris, id)).not.toBeNull();
    expect(await get(t, seller, "nothing")).toBeNull();
  });
});

describe("states", () => {
  it("goes between available and reserved, keeping its place", async () => {
    const { t, seller, buyer } = await setup();
    const id = await publish(t, seller);
    await status(t, seller, id, "reserved");
    expect(await list(t, buyer)).toEqual([id]);
    await status(t, seller, id, "available");
    expect(await events(t)).toEqual(["reserved", "available"]);
  });

  it("is sold, can come back for a week, and then cannot", async () => {
    const { t, seller, buyer } = await setup();
    const id = await publish(t, seller);
    await status(t, seller, id, "sold");
    expect(await list(t, buyer)).toEqual([]);
    expect(await get(t, buyer, id)).toMatchObject({ status: "sold" });
    expect((await get(t, buyer, id))!.closedAt).toBeGreaterThanOrEqual(NOW);
    await expect(status(t, seller, id, "reserved")).rejects.toMatchObject(code("LISTING_CLOSED"));
    vi.advanceTimersByTime(6 * DAY);
    await status(t, seller, id, "available");
    expect((await get(t, buyer, id))!.closedAt).toBeNull();
    await status(t, seller, id, "sold");
    vi.advanceTimersByTime(8 * DAY);
    await expect(status(t, seller, id, "available")).rejects.toMatchObject(code("LISTING_CLOSED"));
    await expect(edit(t, seller, id)).rejects.toMatchObject(code("LISTING_CLOSED"));
  });

  it("does not come back from sold when its pick-up days are over", async () => {
    const { t, seller } = await setup();
    const id = await publish(t, seller, { pickupTo: TODAY });
    await status(t, seller, id, "sold");
    vi.advanceTimersByTime(2 * DAY);
    await expect(status(t, seller, id, "available")).rejects.toMatchObject(code("PICKUP_DATES"));
    await edit(t, seller, id, { pickupTo: "2027-02-20" });
    expect(await get(t, seller, id)).toMatchObject({ status: "available", closedAt: null });
  });

  it("is closed after its last day even before the sweep, and can be renewed", async () => {
    const { t, seller } = await setup();
    const id = await publish(t, seller, { pickupTo: TODAY });
    vi.advanceTimersByTime(DAY);
    await expect(status(t, seller, id, "reserved")).rejects.toMatchObject(code("LISTING_CLOSED"));
    await edit(t, seller, id, { pickupFrom: "2027-01-21", pickupTo: "2027-02-01" });
    expect(await get(t, seller, id)).toMatchObject({ status: "available", pickupTo: "2027-02-01" });
    expect(await events(t)).toEqual(["pickup", "available"]);
  });

  it("does nothing when asked for the state it has, and refuses an old version", async () => {
    const { t, seller } = await setup();
    const id = await publish(t, seller);
    const set = (to: "available" | "reserved", version: number) => t.mutation(api.market.setStatus, { token: seller.token, listingId: id, status: to, version });
    await set("available", 99);
    await set("reserved", 1);
    await set("reserved", 1);
    expect(await events(t)).toEqual(["reserved"]);
    await expect(set("available", 1)).rejects.toMatchObject(code("STALE"));
    expect((await get(t, seller, id))!.status).toBe("reserved");
  });

  it("stops after twenty changes in an hour", async () => {
    const { t, seller } = await setup();
    const id = await publish(t, seller);
    for (let i = 0; i < LISTING_CHANGES_PER_HOUR; i++) await status(t, seller, id, i % 2 === 0 ? "reserved" : "available");
    await expect(status(t, seller, id, "reserved")).rejects.toMatchObject(code("TOO_FAST"));
    vi.advanceTimersByTime(HOUR + 1000);
    await status(t, seller, id, "reserved");
  });

  it("belongs to who sells", async () => {
    const { t, seller, buyer } = await setup();
    const id = await publish(t, seller);
    const notFound = code("NOT_FOUND");
    await expect(status(t, buyer, id, "sold")).rejects.toMatchObject(notFound);
    await expect(edit(t, buyer, id, { price: 1 })).rejects.toMatchObject(notFound);
    await expect(t.mutation(api.market.remove, { token: buyer.token, listingId: id })).rejects.toMatchObject(notFound);
  });
});

describe("editing", () => {
  it("writes one line for price, title and pick-up, one for everything else, none for nothing", async () => {
    const { t, seller } = await setup();
    const id = await publish(t, seller, { pickupFrom: "2027-01-19" });
    await edit(t, seller, id);
    vi.advanceTimersByTime(DAY);
    // A start that has passed is not a change by itself.
    await edit(t, seller, id);
    expect(await events(t)).toEqual([]);
    expect((await get(t, seller, id))!.version).toBe(1);

    await edit(t, seller, id, { price: null, title: "Another lamp", pickupTo: "2027-02-01", zone: "Isola", description: "Now with another text." });
    expect((await events(t)).sort()).toEqual(["edited", "pickup", "price", "title"]);
    expect((await get(t, seller, id))!.version).toBe(2);
  });

  it("does not overwrite a change made elsewhere", async () => {
    const { t, seller } = await setup();
    const id = await publish(t, seller);
    await edit(t, seller, id, { price: 10 }, 1);
    await expect(edit(t, seller, id, { price: 5 }, 1)).rejects.toMatchObject(code("STALE"));
    expect((await get(t, seller, id))!.price).toBe(10);
  });

  it("swaps photos, deleting the files that are gone, or changes nothing at all", async () => {
    const { t, seller } = await setup();
    const id = await publish(t, seller);
    const fresh = await addPhoto(t, seller);
    const dropped = await addPhoto(t, seller);
    await t.mutation(api.market.dropPhoto, { token: seller.token, photoId: dropped });
    await expect(edit(t, seller, id, { price: 1, photos: [fresh, dropped] })).rejects.toMatchObject(code("INVALID_INPUT", "photos"));
    expect((await get(t, seller, id))!.price).toBe(25);
    await edit(t, seller, id, { photos: [fresh] });
    expect(await dump(t)).toMatchObject({ photos: [{ _id: fresh }] });
    expect((await dump(t)).files).toHaveLength(1);
  });
});

describe("removing", () => {
  it("is for good: photos and words go, title and price stay", async () => {
    const { t, seller, buyer } = await setup();
    const id = await publish(t, seller, { items: ["a pot", "a pan"] });
    const remove = () => t.mutation(api.market.remove, { token: seller.token, listingId: id });
    await remove();
    await remove();
    expect(await get(t, buyer, id)).toBeNull();
    expect(await get(t, seller, id)).toBeNull();
    const all = await dump(t);
    expect(all).toMatchObject({ photos: [], files: [] });
    expect(all.listings[0]).toMatchObject({ status: "removed", title: "Secret lamp", price: 25, description: "", zone: "", items: [], closedAt: expect.any(Number) });
    expect(await events(t)).toEqual(["removed"]);
    await expect(edit(t, seller, id)).rejects.toThrow();
    expect(await t.query(api.market.mine, { token: seller.token })).toEqual([]);
  });
});

describe("my listings and who sells", () => {
  it("lists mine with their state, and shows a seller only with something to sell", async () => {
    const { t, seller, buyer } = await setup();
    const page = () => t.query(api.market.seller, { token: buyer.token, profileId: seller.profileId });
    expect(await page()).toBeNull();
    const id = await publish(t, seller);
    expect(await page()).toMatchObject({ nickname: "Test", role: "new", university: "Other", simulated: false, listings: [{ listingId: id }] });
    expect(Object.keys((await page())!)).not.toEqual(expect.arrayContaining(["prompts", "gender", "filters", "topics"]));
    await status(t, seller, id, "sold");
    expect(await page()).toBeNull();
    expect(await t.query(api.market.mine, { token: seller.token })).toMatchObject([{ listingId: id, status: "sold", chats: 0 }]);
  });
});
