import { ConvexError } from "convex/values";

export type ErrorCode =
  | "NO_PROFILE"
  | "ALREADY_EXISTS"
  | "NOT_ADULT"
  | "INVALID_INPUT"
  | "PROFILE_INCOMPLETE"
  | "YES_LIMIT"
  | "NOT_AVAILABLE"
  | "NOT_FOUND"
  | "CHAT_LOCKED"
  | "MISSION_NOT_OPEN"
  | "STALE"
  | "BAD_TIME"
  | "NOT_NOW"
  | "WORLD_NOT_FOUND"
  | "WORLD_FULL"
  | "HOUSING_LIMIT"
  | "PLAN_FULL"
  | "PLAN_CLOSED"
  | "PLAN_LIMIT"
  | "PLAN_TIME"
  | "PLAN_PHOTO"
  | "LISTING_CLOSED"
  | "LISTING_LIMIT"
  | "MARKET_LIMIT"
  | "TOO_FAST"
  | "PICKUP_DATES"
  | "MARKET_UNAVAILABLE";

export function fail(code: ErrorCode, field?: string): never {
  throw new ConvexError(field === undefined ? { code } : { code, field });
}
