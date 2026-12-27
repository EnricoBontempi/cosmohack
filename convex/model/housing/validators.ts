import { v } from "convex/values";

export const sourceValidator = v.union(v.literal("sample-a"), v.literal("sample-b"), v.literal("milanhousing"), v.literal("milanolocare"));
export const realSourceValidator = v.union(v.literal("milanhousing"), v.literal("milanolocare"));
/** Why a reading failed: `refused` means the source said no, and we stop asking. */
export const failureValidator = v.union(v.literal("refused"), v.literal("busy"), v.literal("unreachable"), v.literal("changed"));
export const kindValidator = v.union(v.literal("room"), v.literal("apartment"));

const chargeValidator = v.union(
  v.object({ type: v.literal("included") }),
  v.object({ type: v.literal("fixed"), cents: v.number() }),
  v.object({ type: v.literal("estimate"), cents: v.number() }),
  v.object({ type: v.literal("excluded") }),
  v.object({ type: v.literal("unknown") }),
);
const costsValidator = v.object({ condo: chargeValidator, utilities: chargeValidator, depositCents: v.optional(v.number()), feeCents: v.optional(v.number()) });
const positionValidator = v.object({ lat: v.number(), lng: v.number(), precision: v.optional(v.union(v.literal("precise"), v.literal("approximate"))) });
const listingPhotoValidator = v.object({ path: v.string(), thumb: v.optional(v.string()), alt: v.string(), credit: v.string(), expiresAt: v.optional(v.number()) });

/** The fields of shared/housing/types.ts, as stored. */
export const offerFields = {
  source: sourceValidator,
  externalId: v.string(),
  cityId: v.literal("milan"),
  kind: kindValidator,
  zone: v.optional(v.string()),
  rentCents: v.number(),
  costs: costsValidator,
  availableFrom: v.optional(v.string()),
  position: v.optional(positionValidator),
  photos: v.array(listingPhotoValidator),
  notes: v.optional(v.array(v.string())),
  url: v.string(),
  sourceUpdatedAt: v.optional(v.number()),
  expiresAt: v.optional(v.number()),
  unitRef: v.optional(v.string()),
};

/** What a phone gets: presentable fields only. */
export const offerViewValidator = v.object({
  source: sourceValidator,
  externalId: v.string(),
  sourceName: v.string(),
  /** Set for made-up listings. */
  badge: v.union(v.string(), v.null()),
  openLabel: v.string(),
  kind: kindValidator,
  zone: v.union(v.string(), v.null()),
  rentCents: v.number(),
  costs: costsValidator,
  availableFrom: v.union(v.string(), v.null()),
  position: v.union(positionValidator, v.null()),
  photos: v.array(listingPhotoValidator),
  notes: v.array(v.string()),
  url: v.string(),
  sourceUpdatedAt: v.union(v.number(), v.null()),
  /** The last time we found it on the source. */
  checkedAt: v.number(),
});

export const groupValidator = v.object({ groupKey: v.string(), firstSeenAt: v.number(), offers: v.array(offerViewValidator) });
