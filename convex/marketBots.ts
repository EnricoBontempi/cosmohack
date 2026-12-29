// The characters of the demo in UniMarket. Fixed sentences, no AI, and the same rules as people.
// They never change a price or a state, book nothing and buy nothing. Outside a demo they do nothing.
import { v } from "convex/values";
import { cityById } from "../shared/catalog";
import { cityClock } from "../shared/meeting";
import { LISTINGS } from "../shared/market/catalog";
import { pickupLine } from "../shared/market/pickup";
import { answerTo, answerToFreeText, askLine, questionOf, seedOf, thanksLine } from "../shared/market/script";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { internalMutation, type QueryCtx } from "./_generated/server";
import { isBlocked } from "./model/groupPlans";
import { canSeeListing, type Listing } from "./model/market";
import { sendInChat, startChat, visibleChat, writableUntil } from "./model/marketChats";

const ANSWERS_MAX = 8;
/** When the three requests come, counted from the publication: all within a minute. */
export const ASK_AT_MS = [8_000, 24_000, 42_000];
export const ANSWER_AFTER_MS = 3_000;
export const THANKS_AFTER_MS = 4_000;

/** Only a demo that is still there. "real" is not the id of a world, so nothing ever happens in it. */
async function inDemo(ctx: QueryCtx, world: string): Promise<boolean> {
  const id = ctx.db.normalizeId("worlds", world);
  return id !== null && (await ctx.db.get("worlds", id)) !== null;
}

/** The state as a person would say it: past its last day is over, swept or not. */
const stateOf = (listing: Listing) =>
  listing.status !== "sold" && listing.expiresAt <= Date.now() ? ("expired" as const) : listing.status;

function answerContext(listing: Listing, chat: (typeof LISTINGS)[number]["chat"]) {
  const today = cityClock(Date.now(), cityById(listing.cityId)!.timeZone).day;
  return {
    chat,
    cityId: listing.cityId,
    status: stateOf(listing),
    price: listing.price,
    currency: listing.currency,
    items: listing.items,
    zone: listing.zone,
    pickup: pickupLine({ from: listing.pickupFrom, to: listing.pickupTo }, today),
  };
}

/** The answer of a character who sells, to one message of a person. */
async function sellerAnswer(ctx: QueryCtx, listing: Listing, message: Doc<"marketMessages">, bot: Id<"profiles">) {
  const item = LISTINGS.find((sample) => sample.id === listing.catalogId);
  if (!item) return null;
  const before = await ctx.db
    .query("marketMessages")
    .withIndex("by_chat", (q) => q.eq("chatId", message.chatId).lt("_creationTime", message._creationTime))
    .collect();
  const replies = await ctx.db
    .query("marketMessages")
    .withIndex("by_chat", (q) => q.eq("chatId", message.chatId))
    .collect();
  if (replies.filter((reply) => reply.from === bot).length >= ANSWERS_MAX) return null;
  const special = item.chat.question;
  const context = answerContext(listing, item.chat);
  const key = questionOf(message.text, special);
  if (key) return answerTo(key, context);
  const freeBefore = before.filter((other) => other.from === message.from && !questionOf(other.text, special)).length;
  return answerToFreeText(freeBefore, context);
}

export const answer = internalMutation({
  args: { chatId: v.id("marketChats"), messageId: v.id("marketMessages") },
  returns: v.null(),
  handler: async (ctx, { chatId, messageId }) => {
    const chat = await ctx.db.get("marketChats", chatId);
    if (!chat || !(await inDemo(ctx, chat.world))) return null;
    const message = await ctx.db.get("marketMessages", messageId);
    const person = message && (await ctx.db.get("profiles", message.from));
    const found = person && (await visibleChat(ctx, person, chatId));
    if (!message || !person || !found || found.other.kind !== "bot") return null;
    const { other: bot, listing } = found;
    if (listing.status === "removed" || writableUntil(listing, bot, person) <= Date.now()) return null;
    // The person no longer sees the listing, so there is nobody to speak for it.
    if (!(await canSeeListing(ctx, person, listing))) return null;

    let text: string | null;
    if (chat.sellerId === bot._id) {
      text = await sellerAnswer(ctx, listing, message, bot._id);
    } else {
      // A character who asked says one sentence after the first answer, then stays quiet.
      const written = await ctx.db
        .query("marketMessages")
        .withIndex("by_chat", (q) => q.eq("chatId", chatId))
        .collect();
      const first = written.find((other) => other.from === person._id);
      text = first?._id === message._id ? thanksLine(stateOf(listing)) : null;
    }
    if (text) await sendInChat(ctx, bot, chatId, text, `bot:${messageId}`);
    return null;
  },
});

/** A character of this city who has not written about this listing yet. */
async function nextAsker(ctx: QueryCtx, listing: Listing, seller: Doc<"profiles">): Promise<Doc<"profiles"> | null> {
  const stays = [];
  for (const role of ["local", "new"] as const) {
    stays.push(
      ...(await ctx.db
        .query("stays")
        .withIndex("by_feed", (q) => q.eq("world", listing.world).eq("cityId", listing.cityId).eq("role", role).eq("active", true))
        .collect()),
    );
  }
  const start = seedOf(listing._id) % (stays.length || 1);
  for (const stay of [...stays.slice(start), ...stays.slice(0, start)]) {
    const profile = await ctx.db.get("profiles", stay.profileId);
    if (!profile || profile.kind !== "bot" || profile.hidden || (await isBlocked(ctx, profile._id, seller._id))) continue;
    const chat = await ctx.db
      .query("marketChats")
      .withIndex("by_listing_buyer", (q) => q.eq("listingId", listing._id).eq("buyerId", profile._id))
      .first();
    if (!chat) return profile;
  }
  return null;
}

/** One of the three requests a new listing gets, which then books the next one. */
export const ask = internalMutation({
  args: { listingId: v.id("listings"), step: v.number() },
  returns: v.null(),
  handler: async (ctx, { listingId, step }) => {
    const listing = await ctx.db.get("listings", listingId);
    if (!listing || !(await inDemo(ctx, listing.world))) return null;
    if (listing.status !== "available" || listing.hidden || listing.expiresAt <= Date.now()) return null;
    const seller = await ctx.db.get("profiles", listing.sellerId);
    if (!seller || seller.hidden) return null;
    const bot = await nextAsker(ctx, listing, seller);
    if (!bot || !(await canSeeListing(ctx, bot, listing))) return null;

    const about = {
      name: bot.nickname,
      category: listing.category,
      condition: listing.condition,
      gift: listing.price === null,
      kit: listing.items.length > 0,
      zone: listing.zone,
    };
    const text = askLine(step as 0 | 1 | 2, about, seedOf(listingId));
    await startChat(ctx, bot, { listingId, text, requestId: `bot:${step}` });
    if (step + 1 < ASK_AT_MS.length) {
      await ctx.scheduler.runAt(listing._creationTime + ASK_AT_MS[step + 1], internal.marketBots.ask, { listingId, step: step + 1 });
    }
    return null;
  },
});
