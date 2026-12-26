import { HOUSING_BATCH_MAX } from "../../../shared/housing/limits";
import { sampleSnapshots } from "../../../shared/housing/fixtures";
import { offerKey, type Offer, type SourceId } from "../../../shared/housing/types";
import type { MutationCtx } from "../../_generated/server";
import { fail } from "../errors";
import { joinGroup, leaveGroup } from "./groups";
import { scheduleExpiry } from "./lifecycle";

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
  // An older revision than the one we hold says nothing new, except that the listing is still there.
  if (old && old.sourceUpdatedAt !== undefined && (offer.sourceUpdatedAt ?? 0) < old.sourceUpdatedAt) {
    if (old.status === "active") await ctx.db.patch("housingOffers", old._id, { lastSeenAt: now });
    return;
  }
  const row = { ...offer, world, status: "active" as const, groupKey: old?.groupKey ?? offerKey(offer), firstSeenAt: old?.firstSeenAt ?? now, lastSeenAt: now };
  if (old && old.unitRef !== offer.unitRef) {
    await leaveGroup(ctx, old);
    row.groupKey = (await ctx.db.get("housingOffers", old._id))!.groupKey;
  }
  const id = old ? old._id : await ctx.db.insert("housingOffers", row);
  if (old) await ctx.db.replace("housingOffers", id, row);
  await joinGroup(ctx, (await ctx.db.get("housingOffers", id))!);
  await scheduleExpiry(ctx, id, offer, old);
}

/** The made-up listings of a new demo world. */
export async function addSampleOffers(ctx: MutationCtx, world: string) {
  for (const { source, offers } of sampleSnapshots()) await importOffers(ctx, world, source, offers, Date.now());
}
