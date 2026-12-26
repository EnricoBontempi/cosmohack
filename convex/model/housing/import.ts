import { HOUSING_BATCH_MAX } from "../../../shared/housing/limits";
import { sampleSnapshots } from "../../../shared/housing/fixtures";
import { offerKey, type Offer, type SourceId } from "../../../shared/housing/types";
import type { MutationCtx } from "../../_generated/server";
import { fail } from "../errors";

/** Inserts or updates each offer of one source, all of them or none. */
export async function importOffers(ctx: MutationCtx, world: string, source: SourceId, offers: Offer[], now: number) {
  if (offers.length > HOUSING_BATCH_MAX || offers.some((offer) => offer.source !== source)) fail("INVALID_INPUT", "snapshot");
  for (const offer of offers) await upsert(ctx, world, offer, now);
}

async function upsert(ctx: MutationCtx, world: string, offer: Offer, now: number) {
  const old = await ctx.db
    .query("housingOffers")
    .withIndex("by_key", (q) => q.eq("world", world).eq("source", offer.source).eq("externalId", offer.externalId))
    .unique();
  if (!old) {
    await ctx.db.insert("housingOffers", { ...offer, world, status: "active", groupKey: offerKey(offer), firstSeenAt: now, lastSeenAt: now });
    return;
  }
  // An older revision than the one we hold says nothing new.
  if (old.sourceUpdatedAt !== undefined && (offer.sourceUpdatedAt ?? 0) < old.sourceUpdatedAt) return;
  const { _id, groupKey, firstSeenAt } = old;
  await ctx.db.replace("housingOffers", _id, { ...offer, world, status: "active", groupKey, firstSeenAt, lastSeenAt: now });
}

/** The made-up listings of a new demo world. */
export async function addSampleOffers(ctx: MutationCtx, world: string) {
  for (const { source, offers } of sampleSnapshots()) await importOffers(ctx, world, source, offers, Date.now());
}
