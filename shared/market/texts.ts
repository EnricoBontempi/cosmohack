// Sentences of UniMarket used in more than one place, or that decide something.
import type { ListingEventData } from "./events.ts";
import { formatPrice, type CurrencyCode } from "./money.ts";
import { pickupLine } from "./pickup.ts";

export const SLOGAN = "Who leaves passes things on to who arrives.";
export const PHOTO_HINT = "Check that no address, document or face is visible.";
export const ZONE_HINT = "Only the area is shown. Agree on the exact spot in the chat.";
export const TEXT_HINT = "Leave out your address and phone number.";
export const RULES = "No weapons, alcohol, tobacco, medicines, documents, tickets, animals or fakes.";
export const publishNotice = (city: string) =>
  `Everyone with a profile in ${city} will see this listing, your name, photo, university, home city and languages. Pausing Meet Your Local doesn't hide it. Removing the listing does.`;
export const REMOVE_LISTING = "Remove this listing? The photos and description are deleted now. People you're chatting with will see it was removed.";
export const GONE = "This isn't here anymore.";
export const HIDDEN_NOTE = "Hidden: several people reported it. We're checking.";
export const SAMPLE_LISTING = "Sample listing. The photo is an illustration.";
export const SIMULATED_PERSON = "Simulated person. Replies are scripted.";
export const SAFETY_ADVICE = "Meet in public and check the item before you pay. UniLife doesn't handle payments.";
export const CHAT_CLOSED = "This chat is closed. You can still read it.";
export const BLOCK_IN_MARKET = "You won't see each other's listings or chats.";
export const PICKUP_NOTE = "Still here? Renew it to keep it open.";

const STATUS_LINES = {
  available: "Available again",
  reserved: "Marked as reserved",
  sold: "Marked as sold",
  expired: "The pick-up period is over",
  removed: "The listing was removed",
};

/** The line in a chat about something that changed. `today` is the day in the city of the listing. */
export function changeLine(change: ListingEventData, currency: CurrencyCode, today: string): string {
  switch (change.type) {
    case "status":
      return STATUS_LINES[change.to];
    case "price":
      return `Price changed from ${formatPrice(change.from, currency)} to ${formatPrice(change.to, currency)}`;
    case "title":
      return `Title changed from “${change.from}” to “${change.to}”`;
    case "pickup":
      return `New pick-up: ${pickupLine({ from: change.from, to: change.to }, today).slice("Pick up ".length)}`;
    case "edited":
      return "The listing was edited";
  }
}
