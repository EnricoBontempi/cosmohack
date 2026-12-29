// What leaves the server about a listing and who sells it, field by field, as in views.ts.
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { photosOf, type Listing } from "./market";
import { photoUrl } from "./photos";
import { LISTINGS } from "../../shared/market/catalog";

/** The one question only a listing of the demo catalogue has. It reaches the phone from here. */
export const specialOf = (listing: Listing) => LISTINGS.find((item) => item.id === listing.catalogId)?.chat.question;

export async function toSeller(ctx: QueryCtx, profileId: Id<"profiles">) {
  const profile = await ctx.db.get("profiles", profileId);
  if (!profile) return null;
  return {
    profileId,
    nickname: profile.nickname,
    photoUrl: (profile.photos[0] && (await photoUrl(ctx, profile.photos[0]))) || null,
  };
}
type Seller = NonNullable<Awaited<ReturnType<typeof toSeller>>>;

export async function photoViews(ctx: QueryCtx, listingId: Id<"listings">) {
  const views = [];
  for (const photo of await photosOf(ctx, listingId)) {
    const url = await photoUrl(ctx, photo);
    if (url) views.push({ photoId: photo._id, url });
  }
  return views;
}

export async function coverUrl(ctx: QueryCtx, listingId: Id<"listings">): Promise<string | null> {
  const cover = await ctx.db
    .query("listingPhotos")
    .withIndex("by_listing", (q) => q.eq("listingId", listingId))
    .first();
  return cover ? await photoUrl(ctx, cover) : null;
}

export async function toCard(ctx: QueryCtx, listing: Listing, me: Doc<"profiles">, seller: Seller) {
  return {
    listingId: listing._id,
    cityId: listing.cityId,
    title: listing.title,
    category: listing.category,
    pieces: listing.items.length,
    price: listing.price,
    currency: listing.currency,
    zone: listing.zone,
    pickupFrom: listing.pickupFrom,
    pickupTo: listing.pickupTo ?? null,
    status: listing.status,
    expiresAt: listing.expiresAt,
    closedAt: listing.closedAt ?? null,
    photoUrl: await coverUrl(ctx, listing._id),
    seller,
    mine: listing.sellerId === me._id,
    hidden: listing.hidden,
  };
}

/** Cards of many listings, looking each seller up once. */
export async function toCards(ctx: QueryCtx, listings: Listing[], me: Doc<"profiles">) {
  const sellers = new Map<Id<"profiles">, Seller | null>();
  const cards = [];
  for (const listing of listings) {
    if (!sellers.has(listing.sellerId)) sellers.set(listing.sellerId, await toSeller(ctx, listing.sellerId));
    const seller = sellers.get(listing.sellerId);
    if (seller) cards.push(await toCard(ctx, listing, me, seller));
  }
  return cards;
}
