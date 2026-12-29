import { ConvexError } from "convex/values";
import type { ErrorCode } from "../../convex/model/errors";

const TEXTS: Record<ErrorCode, string> = {
  NO_PROFILE: "You need a profile first.",
  ALREADY_EXISTS: "You already have a profile on this phone.",
  NOT_ADULT: "You need to be 18 or older.",
  INVALID_INPUT: "Something's off here. Check it and try again.",
  PROFILE_INCOMPLETE: "Add a photo to start swiping.",
  YES_LIMIT: "That was your 15th yes today. Come back tomorrow, they'll still be here.",
  NOT_AVAILABLE: "", // No message: we just move on to the next card.
  NOT_FOUND: "This isn't here anymore.",
  CHAT_LOCKED: "Pick a mission first. Then talk.",
  MISSION_NOT_OPEN: "This mission is already closed.",
  STALE: "Things moved. Take another look.",
  BAD_TIME: "Pick a time that is still to come, within the 14 days of this mission.",
  NOT_NOW: "Live location only works around the time you meet.",
  WORLD_NOT_FOUND: "This demo has ended. Start your own.",
  WORLD_FULL: "This demo is full. Start your own.",
  HOUSING_LIMIT: "You already saved 30 homes. Remove one to add another.",
  PLAN_FULL: "Someone just took the last spot.",
  PLAN_CLOSED: "This plan isn't open anymore.",
  PLAN_LIMIT: "You already have a lot of plans. Leave or cancel one first.",
  PLAN_TIME: "Pick a time between 30 minutes and 30 days from now.",
  PLAN_PHOTO: "Add a photo of yourself first, so the group can recognise you.",
  LISTING_CLOSED: "This listing isn't open anymore.",
  LISTING_LIMIT: "You already have a lot of listings. Remove one, or try again tomorrow.",
  MARKET_LIMIT: "That's a lot for one day. Come back tomorrow.",
  TOO_FAST: "Slow down a little, then try again.",
  PICKUP_DATES: "Choose pick-up days from today, within the next six months.",
  MARKET_UNAVAILABLE: "UniMarket isn't available for your profile right now.",
};

export function errorCode(error: unknown): ErrorCode | null {
  if (!(error instanceof ConvexError)) return null;
  const data = error.data as { code?: ErrorCode };
  return data.code ?? null;
}

export function errorText(error: unknown): string {
  const code = errorCode(error);
  return code ? TEXTS[code] : "That didn't work. Try again.";
}
