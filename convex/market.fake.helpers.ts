// Shared by the tests of UniMarket. Not a function of the app.
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { addPerson, type Test } from "./test.helpers";

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;
/** A morning in Milan, so "today" there is the same day as in UTC. */
export const NOW = Date.parse("2027-01-20T10:00:00Z");
export const TODAY = "2027-01-20";

export type Someone = Awaited<ReturnType<typeof addPerson>>;

export const jpeg = (size = 32) => {
  const bytes = new Uint8Array(size);
  bytes.set([0xff, 0xd8, 0xff]);
  return bytes.buffer;
};

let counter = 0;
export const requestId = () => `request-${++counter}`;

export const addPhoto = async (t: Test, who: Pick<Someone, "token">) =>
  (await t.mutation(api.market.addPhoto, { token: who.token, bytes: jpeg(), requestId: requestId() })).photoId;

export const fields = {
  title: "Secret lamp",
  description: "Secret description of a lamp.",
  category: "home",
  condition: "good",
  items: [] as string[],
  price: 25 as number | null,
  zone: "Piola",
  pickupFrom: TODAY,
};

export async function publish(t: Test, who: Pick<Someone, "token">, over: object = {}): Promise<Id<"listings">> {
  const photos = "photos" in over ? [] : [await addPhoto(t, who)];
  return await t.mutation(api.market.create, { token: who.token, requestId: requestId(), ...fields, photos, ...over });
}

export const get = (t: Test, who: Pick<Someone, "token">, listingId: string) => t.query(api.market.get, { token: who.token, listingId });
export const list = async (t: Test, who: Someone) => (await t.query(api.market.list, { token: who.token }))!.listings.map((l) => l.listingId);
export const status = async (t: Test, who: Pick<Someone, "token">, listingId: Id<"listings">, to: "available" | "reserved" | "sold") =>
  t.mutation(api.market.setStatus, { token: who.token, listingId, status: to, version: (await get(t, who, listingId))!.version });

export const dump = (t: Test) =>
  t.run(async (ctx) => ({
    listings: await ctx.db.query("listings").collect(),
    photos: await ctx.db.query("listingPhotos").collect(),
    chats: await ctx.db.query("marketChats").collect(),
    messages: await ctx.db.query("marketMessages").collect(),
    events: await ctx.db.query("listingEvents").collect(),
    reports: await ctx.db.query("listingReports").collect(),
    files: await ctx.db.system.query("_storage").collect(),
  }));
