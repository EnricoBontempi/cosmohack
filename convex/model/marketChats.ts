// One chat per buyer and listing. Characters of the demo go through these same rules.
import {
  LISTING_CHAT_AFTER_MS,
  MARKET_CHATS_PER_DAY,
  MARKET_MESSAGES_PER_MINUTE,
} from "../../shared/limits";
import { validateMessage } from "../../shared/validate";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { fail } from "./errors";
import { isBlocked } from "./groupPlans";
import { canSeeListing, isOpen, type Listing } from "./market";
import { activeCity } from "./session";

export type MarketChat = Doc<"marketChats">;

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

export const otherIn = (chat: MarketChat, me: Id<"profiles">) => (chat.buyerId === me ? chat.sellerId : chat.buyerId);

/**
 * The chat and the other person, or null when there is nothing here for me: another world, not one of
 * the two, somebody who left, or a block in either direction.
 */
export async function visibleChat(ctx: QueryCtx, me: Doc<"profiles">, chatId: string, blocked?: Set<Id<"profiles">>) {
  const id = ctx.db.normalizeId("marketChats", chatId);
  const chat = id && (await ctx.db.get("marketChats", id));
  if (!chat || chat.world !== me.world || (chat.buyerId !== me._id && chat.sellerId !== me._id)) return null;
  const other = await ctx.db.get("profiles", otherIn(chat, me._id));
  const listing = await ctx.db.get("listings", chat.listingId);
  if (!other || !listing) return null;
  if (blocked ? blocked.has(other._id) : await isBlocked(ctx, me._id, other._id)) return null;
  return { chat, other, listing };
}

/** Until when one can write. 0 when the chat can only be read. No clock here, so queries can use it. */
export function writableUntil(listing: Listing, me: Doc<"profiles">, other: Doc<"profiles">): number {
  if (listing.hidden || me.hidden || other.hidden) return 0;
  return (listing.closedAt ?? listing.expiresAt) + LISTING_CHAT_AFTER_MS;
}

async function requireText(ctx: QueryCtx, me: Id<"profiles">, text: string) {
  if (validateMessage(text)) fail("INVALID_INPUT", "text");
  const latest = await ctx.db
    .query("marketMessages")
    .withIndex("by_from", (q) => q.eq("from", me))
    .order("desc")
    .take(MARKET_MESSAGES_PER_MINUTE);
  if (latest.length === MARKET_MESSAGES_PER_MINUTE && latest.at(-1)!._creationTime > Date.now() - MINUTE) fail("TOO_FAST");
}

/** Whether this exact send already arrived: a second tap, or a retry after a lost answer. */
async function alreadySent(ctx: QueryCtx, chatId: Id<"marketChats">, me: Id<"profiles">, requestId: string) {
  const same = await ctx.db
    .query("marketMessages")
    .withIndex("by_request", (q) => q.eq("chatId", chatId).eq("requestId", requestId))
    .take(2);
  return same.some((message) => message.from === me);
}

async function addMessage(ctx: MutationCtx, me: Id<"profiles">, chat: MarketChat, text: string, requestId: string) {
  const messageId = await ctx.db.insert("marketMessages", {
    world: chat.world,
    chatId: chat._id,
    from: me,
    text: text.trim(),
    requestId,
  });
  await ctx.db.patch("marketChats", chat._id, {
    lastMessageAt: Date.now(),
    ...(chat.buyerId === me ? { sellerUnread: true } : { buyerUnread: true }),
  });
  return messageId;
}

/** `messageId` is null when this send had already arrived. */
export async function sendInChat(
  ctx: MutationCtx,
  me: Doc<"profiles">,
  chatId: Id<"marketChats">,
  text: string,
  requestId: string,
) {
  if (me.hidden) fail("MARKET_UNAVAILABLE");
  const found = (await visibleChat(ctx, me, chatId)) ?? fail("NOT_FOUND");
  const sent = { chat: found.chat, other: found.other };
  if (await alreadySent(ctx, chatId, me._id, requestId)) return { ...sent, messageId: null };
  // The clock, not only the status: between expiry and the sweep the listing still says "available".
  if (writableUntil(found.listing, me, found.other) <= Date.now()) fail("LISTING_CLOSED");
  await requireText(ctx, me._id, text);
  return { ...sent, messageId: await addMessage(ctx, me._id, found.chat, text, requestId) };
}

export async function startChat(
  ctx: MutationCtx,
  me: Doc<"profiles">,
  { listingId, text, requestId }: { listingId: Id<"listings">; text: string; requestId: string },
) {
  if (me.hidden) fail("MARKET_UNAVAILABLE");
  const listing = await ctx.db.get("listings", listingId);
  if (!listing || listing.sellerId === me._id || !(await canSeeListing(ctx, me, listing))) fail("NOT_FOUND");

  const existing = await ctx.db
    .query("marketChats")
    .withIndex("by_listing_buyer", (q) => q.eq("listingId", listingId).eq("buyerId", me._id))
    .first();
  if (existing) return await sendInChat(ctx, me, existing._id, text, requestId);

  if (!isOpen(listing)) fail("LISTING_CLOSED");
  if ((await activeCity(ctx, me)) !== listing.cityId) fail("INVALID_INPUT", "city");
  await requireText(ctx, me._id, text);
  const latest = await ctx.db
    .query("marketChats")
    .withIndex("by_buyer_time", (q) => q.eq("buyerId", me._id))
    .order("desc")
    .take(MARKET_CHATS_PER_DAY);
  if (latest.length === MARKET_CHATS_PER_DAY && latest.at(-1)!._creationTime > Date.now() - DAY) fail("MARKET_LIMIT");

  const chatId = await ctx.db.insert("marketChats", {
    world: me.world,
    listingId,
    buyerId: me._id,
    sellerId: listing.sellerId,
    lastMessageAt: Date.now(),
    buyerUnread: false,
    sellerUnread: false,
  });
  const chat = (await ctx.db.get("marketChats", chatId))!;
  const other = (await ctx.db.get("profiles", listing.sellerId))!;
  return { chat, other, messageId: await addMessage(ctx, me._id, chat, text, requestId) };
}
