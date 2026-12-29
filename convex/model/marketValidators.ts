// The shapes of UniMarket, shared by the schema and by what leaves the server.
import { v } from "convex/values";
import { cityValidator, roleValidator } from "./validators";

export const categoryValidator = v.union(
  v.literal("books"),
  v.literal("study"),
  v.literal("kitchen"),
  v.literal("home"),
  v.literal("furniture"),
  v.literal("bikes"),
  v.literal("other"),
);
export const conditionValidator = v.union(v.literal("new"), v.literal("likeNew"), v.literal("good"), v.literal("worn"));
export const currencyValidator = v.union(
  v.literal("EUR"),
  v.literal("DKK"),
  v.literal("USD"),
  v.literal("JPY"),
  v.literal("THB"),
  v.literal("INR"),
);
export const listingStatusValidator = v.union(
  v.literal("available"),
  v.literal("reserved"),
  v.literal("sold"),
  v.literal("expired"),
  v.literal("removed"),
);
const priceValidator = v.union(v.number(), v.null());

export const changeValidator = v.union(
  v.object({ type: v.literal("status"), to: listingStatusValidator }),
  v.object({ type: v.literal("price"), from: priceValidator, to: priceValidator }),
  v.object({ type: v.literal("title"), from: v.string(), to: v.string() }),
  v.object({ type: v.literal("pickup"), from: v.string(), to: v.optional(v.string()) }),
  v.object({ type: v.literal("edited") }),
);

const nullableString = v.union(v.string(), v.null());

const sellerFields = { profileId: v.id("profiles"), nickname: v.string(), photoUrl: nullableString };

const cardFields = {
  listingId: v.id("listings"),
  cityId: cityValidator,
  title: v.string(),
  category: categoryValidator,
  /** How many pieces: 0 for a single object. */
  pieces: v.number(),
  price: priceValidator,
  currency: currencyValidator,
  zone: v.string(),
  pickupFrom: v.string(),
  pickupTo: nullableString,
  status: listingStatusValidator,
  expiresAt: v.number(),
  closedAt: v.union(v.number(), v.null()),
  photoUrl: nullableString,
  seller: v.object(sellerFields),
  mine: v.boolean(),
  hidden: v.boolean(),
};
export const listingCardValidator = v.object(cardFields);

export const listingValidator = v.object({
  ...cardFields,
  description: v.string(),
  condition: conditionValidator,
  items: v.array(v.string()),
  photos: v.array(v.object({ photoId: v.id("listingPhotos"), url: v.string() })),
  version: v.number(),
  /** A listing of the demo catalogue: made up. */
  sample: v.boolean(),
  special: nullableString,
  sellerRole: roleValidator,
  sellerBadge: v.boolean(),
  more: v.array(listingCardValidator),
  myChatId: v.union(v.id("marketChats"), v.null()),
});

/** Who sells: nothing of the matching. */
export const sellerValidator = v.object({
  ...sellerFields,
  homeCity: v.string(),
  homeCountry: v.string(),
  role: roleValidator,
  cityId: cityValidator,
  university: v.string(),
  languages: v.array(v.string()),
  studentBadge: v.boolean(),
  simulated: v.boolean(),
  listings: v.array(listingCardValidator),
});

export const myListingValidator = v.object({ ...cardFields, chats: v.number(), version: v.number() });

const personValidator = v.object({ ...sellerFields, simulated: v.boolean() });
const roleInChat = v.union(v.literal("buying"), v.literal("selling"));

export const chatRowValidator = v.object({
  chatId: v.id("marketChats"),
  role: roleInChat,
  other: personValidator,
  title: v.string(),
  photoUrl: nullableString,
  lastMessageAt: v.number(),
  unread: v.boolean(),
});

export const chatValidator = v.object({
  chatId: v.id("marketChats"),
  role: roleInChat,
  other: personValidator,
  listing: v.object({
    listingId: v.id("listings"),
    cityId: cityValidator,
    title: v.string(),
    price: priceValidator,
    currency: currencyValidator,
    status: listingStatusValidator,
    expiresAt: v.number(),
    version: v.number(),
    /** Null, like `linkable`, when the listing can no longer be opened: only its title and price stay. */
    photoUrl: nullableString,
    linkable: v.boolean(),
  }),
  /** Until when one can write. 0 when the chat can only be read. */
  writableUntil: v.number(),
  /** Questions to fill the field with. Only the buyer gets them. */
  questions: v.array(v.object({ key: v.string(), text: v.string() })),
});

export const chatEntryValidator = v.union(
  v.object({ kind: v.literal("message"), id: v.id("marketMessages"), at: v.number(), mine: v.boolean(), text: v.string() }),
  v.object({ kind: v.literal("change"), id: v.id("listingEvents"), at: v.number(), change: changeValidator }),
);
