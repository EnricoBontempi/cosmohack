// The rules of listings: who sees one, and how it changes.
import { cityById, type CityId } from "../../shared/catalog";
import {
  HIDDEN_LISTINGS_TO_STOP,
  LISTING_CHANGES_PER_HOUR,
  LISTING_CHAT_AFTER_MS,
  LISTING_PHOTOS_MAX,
  LISTINGS_LIVE_MAX,
  LISTINGS_PER_DAY,
} from "../../shared/limits";
import { cityClock } from "../../shared/meeting";
import { currencyOf } from "../../shared/market/money";
import type { ListingEventData } from "../../shared/market/events";
import { checkPickup, expiryOf, type Pickup } from "../../shared/market/pickup";
import { cleanLine, cleanText, validateListing, type ListingData } from "../../shared/validate";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { fail } from "./errors";
import { isBlocked } from "./groupPlans";

export type Listing = Doc<"listings">;
type Status = Listing["status"];

const HOUR = 60 * 60 * 1000;

export const isLive = (listing: Listing) => listing.status === "available" || listing.status === "reserved";
/** Live and not past its last day, whether or not the sweep has noticed. */
export const isOpen = (listing: Listing) => isLive(listing) && listing.expiresAt > Date.now();

const timeZoneOf = (cityId: CityId) => cityById(cityId)!.timeZone;
export const todayIn = (cityId: CityId) => cityClock(Date.now(), timeZoneOf(cityId)).day;

/** The people I blocked or who blocked me, and the listings I reported: read once, not per listing. */
export async function myShields(ctx: QueryCtx, me: Id<"profiles">) {
  const mine = await ctx.db.query("blocks").withIndex("by_from_to", (q) => q.eq("from", me)).collect();
  const theirs = await ctx.db.query("blocks").withIndex("by_to", (q) => q.eq("to", me)).collect();
  const reports = await ctx.db.query("listingReports").withIndex("by_from", (q) => q.eq("from", me)).collect();
  return {
    blocked: new Set<Id<"profiles">>([...mine.map((row) => row.to), ...theirs.map((row) => row.from)]),
    reported: new Set<Id<"listings">>(reports.map((row) => row.listingId)),
  };
}
export type Shields = Awaited<ReturnType<typeof myShields>>;

/**
 * Whether `me` may open this listing. Whoever does not pass gets "not found", never the reason.
 * My own is always there, until I remove it.
 */
export async function canSeeListing(ctx: QueryCtx, me: Doc<"profiles">, listing: Listing, shields?: Shields): Promise<boolean> {
  if (listing.world !== me.world || listing.status === "removed") return false;
  if (listing.sellerId === me._id) return true;
  if (listing.hidden) return false;
  const seller = await ctx.db.get("profiles", listing.sellerId);
  if (!seller || seller.hidden) return false;
  if (shields) return !shields.blocked.has(listing.sellerId) && !shields.reported.has(listing._id);
  if (await isBlocked(ctx, me._id, listing.sellerId)) return false;
  return !(await ctx.db
    .query("listingReports")
    .withIndex("by_listing_from", (q) => q.eq("listingId", listing._id).eq("from", me._id))
    .first());
}

/** The listing of an address or of an id, or null if there is nothing here for this person. */
export async function findListing(ctx: QueryCtx, me: Doc<"profiles">, listingId: string): Promise<Listing | null> {
  const id = ctx.db.normalizeId("listings", listingId);
  const listing = id && (await ctx.db.get("listings", id));
  return listing && (await canSeeListing(ctx, me, listing)) ? listing : null;
}

/** "Does not exist" and "is not yours" give the same error. */
export async function requireOwn(ctx: QueryCtx, me: Doc<"profiles">, listingId: Id<"listings">): Promise<Listing> {
  const listing = await ctx.db.get("listings", listingId);
  return listing && listing.sellerId === me._id ? listing : fail("NOT_FOUND");
}

export async function photosOf(ctx: QueryCtx, listingId: Id<"listings">) {
  return await ctx.db
    .query("listingPhotos")
    .withIndex("by_listing", (q) => q.eq("listingId", listingId))
    .collect();
}

export async function recordChange(ctx: MutationCtx, listing: Listing, change: ListingEventData) {
  await ctx.db.insert("listingEvents", { world: listing.world, listingId: listing._id, change });
}

export type ListingFields = ListingData & { pickupFrom: string; pickupTo?: string };

/** The fields as they are stored, checked for the city of the listing. */
function checkedFields(data: ListingFields, cityId: CityId) {
  const field = validateListing(data, cityId);
  if (field) fail("INVALID_INPUT", field);
  return {
    title: cleanLine(data.title),
    description: cleanText(data.description),
    category: data.category as Listing["category"],
    condition: data.condition as Listing["condition"],
    items: data.items.map(cleanLine),
    price: data.price,
    zone: data.zone,
  };
}

function checkedPickup(pickup: Pickup, cityId: CityId): Pickup {
  return checkPickup(pickup, todayIn(cityId)) ?? fail("PICKUP_DATES");
}

async function requireRoom(ctx: QueryCtx, sellerId: Id<"profiles">) {
  let live = 0;
  for (const status of ["available", "reserved"] as const) {
    const rows = await ctx.db
      .query("listings")
      .withIndex("by_seller", (q) => q.eq("sellerId", sellerId).eq("status", status))
      .take(LISTINGS_LIVE_MAX);
    live += rows.length;
  }
  if (live >= LISTINGS_LIVE_MAX) fail("LISTING_LIMIT");
}

/** A hidden person, or one with too many hidden listings, cannot publish. */
async function requireWelcome(ctx: QueryCtx, me: Doc<"profiles">) {
  if (me.hidden) fail("MARKET_UNAVAILABLE");
  let hidden = 0;
  for await (const listing of ctx.db.query("listings").withIndex("by_seller_time", (q) => q.eq("sellerId", me._id))) {
    if (listing.hidden && ++hidden >= HIDDEN_LISTINGS_TO_STOP) fail("MARKET_UNAVAILABLE");
  }
}

/** My draft or a photo already on this listing, each once, between one and five. */
async function requirePhotos(ctx: QueryCtx, me: Id<"profiles">, ids: Id<"listingPhotos">[], listingId?: Id<"listings">) {
  if (ids.length < 1 || ids.length > LISTING_PHOTOS_MAX || new Set(ids).size !== ids.length) fail("INVALID_INPUT", "photos");
  for (const id of ids) {
    const photo = await ctx.db.get("listingPhotos", id);
    const usable = photo && photo.profileId === me && (photo.listingId === undefined || photo.listingId === listingId);
    if (!usable) fail("INVALID_INPUT", "photos");
  }
}

async function arrange(ctx: MutationCtx, listingId: Id<"listings">, ids: Id<"listingPhotos">[]) {
  for (const [position, id] of ids.entries()) await ctx.db.patch("listingPhotos", id, { listingId, position, requestId: undefined });
}

export async function deletePhoto(ctx: MutationCtx, photo: Doc<"listingPhotos">) {
  if (photo.storageId) await ctx.storage.delete(photo.storageId);
  await ctx.db.delete("listingPhotos", photo._id);
}

export async function createListing(
  ctx: MutationCtx,
  me: Doc<"profiles">,
  cityId: CityId,
  { requestId, photos, pickupFrom, pickupTo, ...data }: ListingFields & { requestId: string; photos: Id<"listingPhotos">[] },
) {
  // A second tap, or a retry after a lost answer: the same listing.
  const already = await ctx.db
    .query("listings")
    .withIndex("by_seller_request", (q) => q.eq("sellerId", me._id).eq("requestId", requestId))
    .first();
  if (already) return { listingId: already._id, created: false };

  await requireWelcome(ctx, me);
  const fields = checkedFields({ ...data, pickupFrom }, cityId);
  const pickup = checkedPickup({ from: pickupFrom, to: pickupTo }, cityId);
  await requirePhotos(ctx, me._id, photos);
  await requireRoom(ctx, me._id);
  const latest = await ctx.db
    .query("listings")
    .withIndex("by_seller_time", (q) => q.eq("sellerId", me._id))
    .order("desc")
    .take(LISTINGS_PER_DAY);
  if (latest.length === LISTINGS_PER_DAY && latest.at(-1)!._creationTime > Date.now() - 24 * HOUR) fail("LISTING_LIMIT");

  const listingId = await ctx.db.insert("listings", {
    world: me.world,
    cityId,
    sellerId: me._id,
    requestId,
    ...fields,
    currency: currencyOf(cityId).code,
    pickupFrom: pickup.from,
    pickupTo: pickup.to,
    status: "available",
    hidden: false,
    version: 1,
    expiresAt: expiryOf(pickup, Date.now(), timeZoneOf(cityId)),
  });
  await arrange(ctx, listingId, photos);
  return { listingId, created: true };
}

async function requireCalm(ctx: QueryCtx, listingId: Id<"listings">) {
  const latest = await ctx.db
    .query("listingEvents")
    .withIndex("by_listing", (q) => q.eq("listingId", listingId))
    .order("desc")
    .take(LISTING_CHANGES_PER_HOUR);
  if (latest.length === LISTING_CHANGES_PER_HOUR && latest.at(-1)!._creationTime > Date.now() - HOUR) fail("TOO_FAST");
}

/** Sold and still within the days in which it can come back. */
const canReopen = (listing: Listing) =>
  listing.status === "expired" || (listing.status === "sold" && listing.closedAt! + LISTING_CHAT_AFTER_MS > Date.now());

export async function updateListing(
  ctx: MutationCtx,
  me: Doc<"profiles">,
  listingId: Id<"listings">,
  version: number,
  { photos, pickupFrom, pickupTo, ...data }: ListingFields & { photos: Id<"listingPhotos">[] },
) {
  const listing = await requireOwn(ctx, me, listingId);
  if (listing.status === "removed") fail("NOT_FOUND");
  if (listing.version !== version) fail("STALE");
  const reopening = !isOpen(listing);
  if (listing.hidden || (reopening && !isLive(listing) && !canReopen(listing))) fail("LISTING_CLOSED");
  if (me.hidden) fail("MARKET_UNAVAILABLE");

  const fields = checkedFields({ ...data, pickupFrom }, listing.cityId);
  const pickup = checkedPickup({ from: pickupFrom, to: pickupTo }, listing.cityId);
  await requirePhotos(ctx, me._id, photos, listingId);
  const before = await photosOf(ctx, listingId);

  const changes: ListingEventData[] = [];
  if (fields.price !== listing.price) changes.push({ type: "price", from: listing.price, to: fields.price });
  if (fields.title !== listing.title) changes.push({ type: "title", from: listing.title, to: fields.title });
  // A start already past means "from today", so it does not count as a change by itself.
  const today = todayIn(listing.cityId);
  const oldFrom = listing.pickupFrom < today ? today : listing.pickupFrom;
  const newPickup = pickup.from !== oldFrom || pickup.to !== listing.pickupTo;
  if (newPickup) changes.push({ type: "pickup", from: pickup.from, to: pickup.to });
  const edited =
    fields.description !== listing.description ||
    fields.category !== listing.category ||
    fields.condition !== listing.condition ||
    fields.zone !== listing.zone ||
    fields.items.join("\n") !== listing.items.join("\n") ||
    photos.join() !== before.map((photo) => photo._id).join();
  if (edited) changes.push({ type: "edited" });
  if (reopening) {
    await requireRoom(ctx, me._id);
    changes.push({ type: "status", to: "available" });
  }
  if (changes.length === 0) return;
  await requireCalm(ctx, listingId);

  for (const photo of before) if (!photos.includes(photo._id)) await deletePhoto(ctx, photo);
  await arrange(ctx, listingId, photos);
  await ctx.db.patch("listings", listingId, {
    ...fields,
    ...(newPickup ? { pickupFrom: pickup.from, pickupTo: pickup.to } : {}),
    ...(reopening ? { status: "available" as const, closedAt: undefined } : {}),
    version: listing.version + 1,
    expiresAt: expiryOf(pickup, Date.now(), timeZoneOf(listing.cityId)),
  });
  for (const change of changes) await recordChange(ctx, listing, change);
}

export async function setListingStatus(
  ctx: MutationCtx,
  me: Doc<"profiles">,
  listingId: Id<"listings">,
  status: "available" | "reserved" | "sold",
  version: number,
) {
  const listing = await requireOwn(ctx, me, listingId);
  if (listing.status === "removed") fail("NOT_FOUND");
  // Asking for what is already there does no harm.
  if (listing.status === status) return;
  if (listing.version !== version) fail("STALE");
  if (listing.hidden) fail("LISTING_CLOSED");

  const patch: Partial<Listing> = { status, version: listing.version + 1 };
  if (listing.status === "sold") {
    // Only back to available, within a week, and only while the pick-up days are not over.
    if (status !== "available" || !canReopen(listing)) fail("LISTING_CLOSED");
    const pickup = { from: listing.pickupFrom, to: listing.pickupTo };
    patch.expiresAt = expiryOf(pickup, Date.now(), timeZoneOf(listing.cityId));
    if (patch.expiresAt <= Date.now()) fail("PICKUP_DATES");
    await requireRoom(ctx, me._id);
    patch.closedAt = undefined;
  } else {
    if (!isOpen(listing)) fail("LISTING_CLOSED");
    if (status === "sold") patch.closedAt = Date.now();
  }
  await requireCalm(ctx, listingId);
  await ctx.db.patch("listings", listingId, patch);
  await recordChange(ctx, listing, { type: "status", to: status });
}

/** For good: the photos, the words and the place go. Title and price stay for the chats. */
export async function removeListing(ctx: MutationCtx, me: Doc<"profiles">, listingId: Id<"listings">) {
  const listing = await requireOwn(ctx, me, listingId);
  if (listing.status === "removed") return;
  for (const photo of await photosOf(ctx, listingId)) await deletePhoto(ctx, photo);
  await ctx.db.patch("listings", listingId, {
    status: "removed" satisfies Status,
    description: "",
    zone: "",
    items: [],
    closedAt: Date.now(),
    version: listing.version + 1,
  });
  await recordChange(ctx, listing, { type: "status", to: "removed" });
}
