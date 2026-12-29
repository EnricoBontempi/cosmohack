import { v } from "convex/values";
import { MARKET_CHATS_SHOWN, MARKET_EVENTS_SHOWN, MESSAGES_SHOWN } from "../shared/limits";
import { suggestedQuestions } from "../shared/market/script";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { fail } from "./model/errors";
import { canSeeListing, myShields, type Shields } from "./model/market";
import * as rules from "./model/marketChats";
import { internal } from "./_generated/api";
import { ANSWER_AFTER_MS, THANKS_AFTER_MS } from "./marketBots";
import { chatEntryValidator, chatRowValidator, chatValidator } from "./model/marketValidators";
import { coverUrl, specialOf, toSeller } from "./model/marketViews";
import { getMe, requireMe } from "./model/session";

/** My chats on both sides, the latest first, without the ones I may not see. */
async function myChats(ctx: QueryCtx, me: Doc<"profiles">, shields: Shields) {
  const buying = await ctx.db
    .query("marketChats")
    .withIndex("by_buyer", (q) => q.eq("buyerId", me._id))
    .order("desc")
    .take(MARKET_CHATS_SHOWN);
  const selling = await ctx.db
    .query("marketChats")
    .withIndex("by_seller", (q) => q.eq("sellerId", me._id))
    .order("desc")
    .take(MARKET_CHATS_SHOWN);
  const found = [];
  for (const chat of [...buying, ...selling].sort((a, b) => b.lastMessageAt - a.lastMessageAt)) {
    const visible = await rules.visibleChat(ctx, me, chat._id, shields.blocked);
    if (visible) found.push(visible);
  }
  return found;
}

const unreadFor = (chat: rules.MarketChat, me: Id<"profiles">) => (chat.buyerId === me ? chat.buyerUnread : chat.sellerUnread);
const roleOf = (chat: rules.MarketChat, me: Id<"profiles">) => (chat.buyerId === me ? ("buying" as const) : ("selling" as const));

async function toPerson(ctx: QueryCtx, other: Doc<"profiles">) {
  return { ...(await toSeller(ctx, other._id))!, simulated: other.kind === "bot" };
}

export const list = query({
  args: { token: v.string() },
  returns: v.union(v.array(chatRowValidator), v.null()),
  handler: async (ctx, { token }) => {
    const me = await getMe(ctx, token);
    if (!me) return null;
    const shields = await myShields(ctx, me._id);
    const rows = [];
    for (const { chat, other, listing } of await myChats(ctx, me, shields)) {
      const linkable = await canSeeListing(ctx, me, listing, shields);
      rows.push({
        chatId: chat._id,
        role: roleOf(chat, me._id),
        other: await toPerson(ctx, other),
        title: listing.title,
        photoUrl: linkable ? await coverUrl(ctx, listing._id) : null,
        lastMessageAt: chat.lastMessageAt,
        unread: unreadFor(chat, me._id),
      });
    }
    return rows;
  },
});

export const get = query({
  args: { token: v.string(), chatId: v.string() },
  returns: v.union(chatValidator, v.null()),
  handler: async (ctx, { token, chatId }) => {
    const me = await getMe(ctx, token);
    const found = me && (await rules.visibleChat(ctx, me, chatId));
    if (!me || !found) return null;
    const { chat, other, listing } = found;
    const linkable = await canSeeListing(ctx, me, listing);
    const writableUntil = rules.writableUntil(listing, me, other);
    const role = roleOf(chat, me._id);

    let questions: { key: string; text: string }[] = [];
    if (role === "buying" && writableUntil > 0) {
      const messages = await ctx.db
        .query("marketMessages")
        .withIndex("by_chat", (q) => q.eq("chatId", chat._id))
        .order("desc")
        .take(MESSAGES_SHOWN);
      const asked = new Set(messages.filter((message) => message.from === me._id).map((message) => message.text));
      questions = suggestedQuestions(listing.items.length > 0, specialOf(listing)).filter((q) => !asked.has(q.text));
    }

    return {
      chatId: chat._id,
      role,
      other: await toPerson(ctx, other),
      listing: {
        listingId: listing._id,
        cityId: listing.cityId,
        title: listing.title,
        price: listing.price,
        currency: listing.currency,
        status: listing.status,
        expiresAt: listing.expiresAt,
        version: listing.version,
        photoUrl: linkable ? await coverUrl(ctx, listing._id) : null,
        linkable,
      },
      writableUntil,
      questions,
    };
  },
});

export const messages = query({
  args: { token: v.string(), chatId: v.string() },
  returns: v.union(v.array(chatEntryValidator), v.null()),
  handler: async (ctx, { token, chatId }) => {
    const me = await getMe(ctx, token);
    const found = me && (await rules.visibleChat(ctx, me, chatId));
    if (!me || !found) return null;
    const { chat, listing } = found;
    const written = await ctx.db
      .query("marketMessages")
      .withIndex("by_chat", (q) => q.eq("chatId", chat._id))
      .order("desc")
      .take(MESSAGES_SHOWN);
    // What happened to the listing is stored once, on the listing: each chat reads it from its birth on.
    const changes = await ctx.db
      .query("listingEvents")
      .withIndex("by_listing", (q) => q.eq("listingId", listing._id).gte("_creationTime", chat._creationTime))
      .order("desc")
      .take(MARKET_EVENTS_SHOWN);
    return [
      ...written.map((message) => ({
        kind: "message" as const,
        id: message._id,
        at: message._creationTime,
        mine: message.from === me._id,
        text: message.text,
      })),
      ...changes.map((row) => ({ kind: "change" as const, id: row._id, at: row._creationTime, change: row.change })),
    ].sort((a, b) => a.at - b.at);
  },
});

/** For the dot on the Chats tab: only chats I can open count. */
export const hasUnread = query({
  args: { token: v.string() },
  returns: v.union(v.boolean(), v.null()),
  handler: async (ctx, { token }) => {
    const me = await getMe(ctx, token);
    if (!me) return null;
    const chats = await myChats(ctx, me, await myShields(ctx, me._id));
    return chats.some(({ chat }) => unreadFor(chat, me._id));
  },
});

/** The only place that looks at who is a character: writing to one books its answer. */
async function nudge(ctx: MutationCtx, sent: Awaited<ReturnType<typeof rules.sendInChat>>) {
  const { chat, other, messageId } = sent;
  if (other.kind !== "bot" || !messageId) return;
  const after = chat.sellerId === other._id ? ANSWER_AFTER_MS : THANKS_AFTER_MS;
  await ctx.scheduler.runAfter(after, internal.marketBots.answer, { chatId: chat._id, messageId });
}

export const start = mutation({
  args: { token: v.string(), listingId: v.id("listings"), text: v.string(), requestId: v.string() },
  returns: v.id("marketChats"),
  handler: async (ctx, { token, ...first }) => {
    const sent = await rules.startChat(ctx, await requireMe(ctx, token), first);
    await nudge(ctx, sent);
    return sent.chat._id;
  },
});

export const send = mutation({
  args: { token: v.string(), chatId: v.id("marketChats"), text: v.string(), requestId: v.string() },
  returns: v.null(),
  handler: async (ctx, { token, chatId, text, requestId }) => {
    await nudge(ctx, await rules.sendInChat(ctx, await requireMe(ctx, token), chatId, text, requestId));
    return null;
  },
});

export const markRead = mutation({
  args: { token: v.string(), chatId: v.id("marketChats") },
  returns: v.null(),
  handler: async (ctx, { token, chatId }) => {
    const me = await requireMe(ctx, token);
    const { chat } = (await rules.visibleChat(ctx, me, chatId)) ?? fail("NOT_FOUND");
    if (unreadFor(chat, me._id)) {
      await ctx.db.patch("marketChats", chat._id, chat.buyerId === me._id ? { buyerUnread: false } : { sellerUnread: false });
    }
    return null;
  },
});
