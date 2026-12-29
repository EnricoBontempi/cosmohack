import { v } from "convex/values";
import { currencyOf } from "../shared/market/money";
import {
  LISTING_REPORTS_TO_HIDE,
  LISTINGS_LIVE_MAX,
  MARKET_CHATS_SHOWN,
  MARKET_DRAFT_PHOTOS_MAX,
  MARKET_RESERVED_SHOWN,
  MARKET_SHOWN,
  MARKET_UPLOADS_PER_DAY,
  PHOTO_MAX_BYTES,
} from "../shared/limits";
import { LISTING_REPORT_REASONS } from "../shared/market/options";
import { dayOf } from "../shared/rules";
import { internal } from "./_generated/api";
import { ASK_AT_MS } from "./marketBots";
import { mutation, query, type QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { fail } from "./model/errors";
import * as rules from "./model/market";
import { currencyValidator, listingCardValidator, listingValidator, myListingValidator, sellerValidator } from "./model/marketValidators";
import { photoViews, specialOf, toCard, toCards, toSeller } from "./model/marketViews";
import { photoUrl } from "./model/photos";
import { activeCity, getMe, loadPerson, requireMe } from "./model/session";
import { cityValidator } from "./model/validators";

export const list = query({
  args: { token: v.string() },
  returns: v.union(v.object({ cityId: cityValidator, currency: currencyValidator, listings: v.array(listingCardValidator) }), v.null()),
  handler: async (ctx, { token }) => {
    const me = await getMe(ctx, token);
    const cityId = me && (await activeCity(ctx, me));
    if (!me || !cityId) return null;
    const shields = await rules.myShields(ctx, me._id);

    const shown = [];
    for (const [status, most] of [["available", MARKET_SHOWN], ["reserved", MARKET_RESERVED_SHOWN]] as const) {
      const found = await ctx.db
        .query("listings")
        .withIndex("by_city", (q) => q.eq("world", me.world).eq("cityId", cityId).eq("status", status))
        .order("desc")
        .take(most);
      for (const listing of found) if (await rules.canSeeListing(ctx, me, listing, shields)) shown.push(listing);
    }
    // Newest first; a reserved one keeps its place.
    shown.sort((a, b) => b._creationTime - a._creationTime);
    return { cityId, currency: currencyOf(cityId).code, listings: await toCards(ctx, shown, me) };
  },
});

/** The live listings of one person that I may see, in one city or anywhere. */
async function liveListingsOf(ctx: QueryCtx, me: Doc<"profiles">, sellerId: Doc<"profiles">["_id"], cityId?: string) {
  const shields = await rules.myShields(ctx, me._id);
  const found = [];
  for (const status of ["available", "reserved"] as const) {
    const rows = await ctx.db
      .query("listings")
      .withIndex("by_seller", (q) => q.eq("sellerId", sellerId).eq("status", status))
      .take(LISTINGS_LIVE_MAX);
    for (const listing of rows) {
      if (cityId !== undefined && listing.cityId !== cityId) continue;
      if (await rules.canSeeListing(ctx, me, listing, shields)) found.push(listing);
    }
  }
  return found.sort((a, b) => b._creationTime - a._creationTime);
}

export const get = query({
  args: { token: v.string(), listingId: v.string() },
  returns: v.union(listingValidator, v.null()),
  handler: async (ctx, { token, listingId }) => {
    const me = await getMe(ctx, token);
    const listing = me && (await rules.findListing(ctx, me, listingId));
    if (!me || !listing) return null;
    const seller = await toSeller(ctx, listing.sellerId);
    const profile = await ctx.db.get("profiles", listing.sellerId);
    if (!seller || !profile) return null;
    const stay =
      (await ctx.db
        .query("stays")
        .withIndex("by_profile_city", (q) => q.eq("profileId", listing.sellerId).eq("cityId", listing.cityId))
        .first()) ?? (profile.activeStayId ? await ctx.db.get("stays", profile.activeStayId) : null);
    const others = await liveListingsOf(ctx, me, listing.sellerId, listing.cityId);
    const chat = await ctx.db
      .query("marketChats")
      .withIndex("by_listing_buyer", (q) => q.eq("listingId", listing._id).eq("buyerId", me._id))
      .first();

    return {
      ...(await toCard(ctx, listing, me, seller)),
      description: listing.description,
      condition: listing.condition,
      items: listing.items,
      photos: await photoViews(ctx, listing._id),
      version: listing.version,
      sample: listing.catalogId !== undefined,
      special: specialOf(listing) ?? null,
      sellerRole: stay?.role ?? "new",
      sellerBadge: profile.studentBadge !== undefined,
      more: await toCards(ctx, others.filter((other) => other._id !== listing._id), me),
      myChatId: chat?._id ?? null,
    };
  },
});

/** The page of who sells: only for somebody with something on sale, or with a chat with me. */
export const seller = query({
  args: { token: v.string(), profileId: v.string() },
  returns: v.union(sellerValidator, v.null()),
  handler: async (ctx, { token, profileId }) => {
    const me = await getMe(ctx, token);
    const id = ctx.db.normalizeId("profiles", profileId);
    const profile = id && (await ctx.db.get("profiles", id));
    if (!me || !profile || profile.world !== me.world || profile.hidden) return null;
    if (profile._id !== me._id && (await rules.myShields(ctx, me._id)).blocked.has(profile._id)) return null;
    const cityId = await activeCity(ctx, me);
    if (!cityId) return null;

    if ((await liveListingsOf(ctx, me, profile._id)).length === 0) {
      const asSeller = await ctx.db.query("marketChats").withIndex("by_seller", (q) => q.eq("sellerId", profile._id)).take(MARKET_CHATS_SHOWN);
      const asBuyer = await ctx.db.query("marketChats").withIndex("by_buyer", (q) => q.eq("buyerId", profile._id)).take(MARKET_CHATS_SHOWN);
      const chatted = asSeller.some((chat) => chat.buyerId === me._id) || asBuyer.some((chat) => chat.sellerId === me._id);
      if (!chatted) return null;
    }
    // Their role where I am, or where they are if they never were here.
    const stay =
      (await ctx.db
        .query("stays")
        .withIndex("by_profile_city", (q) => q.eq("profileId", profile._id).eq("cityId", cityId))
        .first()) ?? (profile.activeStayId ? await ctx.db.get("stays", profile.activeStayId) : null);
    const card = await toSeller(ctx, profile._id);
    if (!stay || !card) return null;
    return {
      ...card,
      homeCity: profile.homeCity,
      homeCountry: profile.homeCountry,
      role: stay.role,
      cityId: stay.cityId,
      university: stay.university,
      languages: profile.languages,
      studentBadge: profile.studentBadge !== undefined,
      simulated: profile.kind === "bot",
      listings: await toCards(ctx, await liveListingsOf(ctx, me, profile._id, cityId), me),
    };
  },
});

export const mine = query({
  args: { token: v.string() },
  returns: v.union(v.array(myListingValidator), v.null()),
  handler: async (ctx, { token }) => {
    const me = await getMe(ctx, token);
    if (!me) return null;
    const card = await toSeller(ctx, me._id);
    const rows = [];
    for (const status of ["available", "reserved", "sold", "expired"] as const) {
      const found = await ctx.db
        .query("listings")
        .withIndex("by_seller", (q) => q.eq("sellerId", me._id).eq("status", status))
        .order("desc")
        .take(MARKET_RESERVED_SHOWN);
      rows.push(...found);
    }
    rows.sort((a, b) => b._creationTime - a._creationTime);
    const cards = [];
    for (const listing of rows) {
      const chats = await ctx.db
        .query("marketChats")
        .withIndex("by_listing_buyer", (q) => q.eq("listingId", listing._id))
        .take(MARKET_CHATS_SHOWN);
      cards.push({ ...(await toCard(ctx, listing, me, card!)), chats: chats.length, version: listing.version });
    }
    return cards;
  },
});

/** Drafts of photos of one person, at most as many as they may keep. */
async function draftsOf(ctx: QueryCtx, profileId: Doc<"profiles">["_id"]) {
  return await ctx.db
    .query("listingPhotos")
    .withIndex("by_profile", (q) => q.eq("profileId", profileId).eq("listingId", undefined))
    .take(MARKET_DRAFT_PHOTOS_MAX);
}

/** A JPEG starts with these three bytes. */
const isJpeg = (bytes: ArrayBuffer) => {
  const [a, b, c] = new Uint8Array(bytes, 0, Math.min(3, bytes.byteLength));
  return a === 0xff && b === 0xd8 && c === 0xff;
};

/**
 * The bytes, not an upload address: the file and its row are written in one transaction, so no file
 * is ever left without an owner and the limits are checked where they count.
 */
export const addPhoto = mutation({
  args: { token: v.string(), bytes: v.bytes(), requestId: v.string() },
  returns: v.object({ photoId: v.id("listingPhotos"), url: v.string() }),
  handler: async (ctx, { token, bytes, requestId }) => {
    const me = await requireMe(ctx, token);
    if (me.hidden) fail("MARKET_UNAVAILABLE");
    const drafts = await draftsOf(ctx, me._id);
    const sent = drafts.find((draft) => draft.requestId === requestId);
    if (sent) return { photoId: sent._id, url: (await photoUrl(ctx, sent))! };

    if (bytes.byteLength > PHOTO_MAX_BYTES || !isJpeg(bytes)) fail("INVALID_INPUT", "photos");
    if (drafts.length >= MARKET_DRAFT_PHOTOS_MAX) fail("MARKET_LIMIT");
    const usage = (await loadPerson(ctx, me._id))!.usage;
    const today = dayOf(Date.now());
    const uploads = usage.uploadDay === today ? (usage.uploads ?? 0) : 0;
    if (uploads >= MARKET_UPLOADS_PER_DAY) fail("MARKET_LIMIT");
    await ctx.db.patch("usage", usage._id, { uploadDay: today, uploads: uploads + 1 });

    const storageId = await ctx.storage.store(new Blob([bytes], { type: "image/jpeg" }));
    const photoId = await ctx.db.insert("listingPhotos", { world: me.world, profileId: me._id, position: 0, storageId, requestId });
    return { photoId, url: (await ctx.storage.getUrl(storageId))! };
  },
});

export const dropPhoto = mutation({
  args: { token: v.string(), photoId: v.id("listingPhotos") },
  returns: v.null(),
  handler: async (ctx, { token, photoId }) => {
    const me = await requireMe(ctx, token);
    const photo = await ctx.db.get("listingPhotos", photoId);
    if (!photo) return null;
    // Only my own drafts: a photo of a listing goes with an edit.
    if (photo.profileId !== me._id || photo.listingId !== undefined) fail("NOT_FOUND");
    await rules.deletePhoto(ctx, photo);
    return null;
  },
});

const listingArgs = {
  title: v.string(),
  description: v.string(),
  category: v.string(),
  condition: v.string(),
  items: v.array(v.string()),
  price: v.union(v.number(), v.null()),
  zone: v.string(),
  pickupFrom: v.string(),
  pickupTo: v.optional(v.string()),
  photos: v.array(v.id("listingPhotos")),
};

export const create = mutation({
  args: { token: v.string(), requestId: v.string(), ...listingArgs },
  returns: v.id("listings"),
  handler: async (ctx, { token, ...data }) => {
    const me = await requireMe(ctx, token);
    const cityId = (await activeCity(ctx, me)) ?? fail("NO_PROFILE");
    const { listingId, created } = await rules.createListing(ctx, me, cityId, data);
    // In a demo, somebody asks about it within the minute.
    if (created && ctx.db.normalizeId("worlds", me.world)) {
      await ctx.scheduler.runAfter(ASK_AT_MS[0], internal.marketBots.ask, { listingId, step: 0 });
    }
    return listingId;
  },
});

export const update = mutation({
  args: { token: v.string(), listingId: v.id("listings"), version: v.number(), ...listingArgs },
  returns: v.null(),
  handler: async (ctx, { token, listingId, version, ...data }) => {
    await rules.updateListing(ctx, await requireMe(ctx, token), listingId, version, data);
    return null;
  },
});

export const setStatus = mutation({
  args: {
    token: v.string(),
    listingId: v.id("listings"),
    status: v.union(v.literal("available"), v.literal("reserved"), v.literal("sold")),
    version: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, { token, listingId, status, version }) => {
    await rules.setListingStatus(ctx, await requireMe(ctx, token), listingId, status, version);
    return null;
  },
});

export const remove = mutation({
  args: { token: v.string(), listingId: v.id("listings") },
  returns: v.null(),
  handler: async (ctx, { token, listingId }) => {
    await rules.removeListing(ctx, await requireMe(ctx, token), listingId);
    return null;
  },
});

export const report = mutation({
  args: { token: v.string(), listingId: v.id("listings"), reason: v.string() },
  returns: v.null(),
  handler: async (ctx, { token, listingId, reason }) => {
    const me = await requireMe(ctx, token);
    const listing = await ctx.db.get("listings", listingId);
    if (!listing || listing.world !== me.world || listing.sellerId === me._id) fail("NOT_FOUND");
    const already = await ctx.db
      .query("listingReports")
      .withIndex("by_listing_from", (q) => q.eq("listingId", listingId).eq("from", me._id))
      .first();
    // A second report of the same person changes nothing.
    if (already) return null;
    if (!(await rules.canSeeListing(ctx, me, listing))) fail("NOT_FOUND");
    if (!LISTING_REPORT_REASONS.some((item) => item.key === reason)) fail("INVALID_INPUT", "reason");
    await ctx.db.insert("listingReports", { world: me.world, listingId, from: me._id, reason });

    // One row per person, so this counts different people.
    const reports = await ctx.db
      .query("listingReports")
      .withIndex("by_listing_from", (q) => q.eq("listingId", listingId))
      .take(LISTING_REPORTS_TO_HIDE);
    if (reports.length >= LISTING_REPORTS_TO_HIDE) await ctx.db.patch("listings", listingId, { hidden: true });
    return null;
  },
});
