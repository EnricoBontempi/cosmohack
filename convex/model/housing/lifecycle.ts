import { HOUSING_BATCH_MAX, HOUSING_STALE_MS, HOUSING_SYNC_LOCK_MS } from "../../../shared/housing/limits";
import type { Offer, SourceId } from "../../../shared/housing/types";
import { internal } from "../../_generated/api";
import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx } from "../../_generated/server";
import { importOffers } from "./import";

export type Snapshot = {
  offers: Offer[];
  /** When the source produced it: an older one than the last is ignored. */
  takenAt: number;
  /** False for a delta, a missing page or an unreadable record: absence then proves nothing. */
  complete: boolean;
  /** An empty list only counts when the source says on purpose that it has nothing. */
  confirmedEmpty?: boolean;
};

async function sourceRow(ctx: MutationCtx, world: string, source: SourceId) {
  return await ctx.db
    .query("housingSources")
    .withIndex("by_key", (q) => q.eq("world", world).eq("source", source))
    .unique();
}

async function setSource(ctx: MutationCtx, world: string, source: SourceId, change: Partial<Doc<"housingSources">>) {
  const row = await sourceRow(ctx, world, source);
  if (row) await ctx.db.patch("housingSources", row._id, change);
  else await ctx.db.insert("housingSources", { world, source, status: "failing", lastAttemptAt: Date.now(), ...change });
}

export async function reportFailure(ctx: MutationCtx, world: string, source: SourceId, failure?: Doc<"housingSources">["failure"]) {
  if ((await sourceRow(ctx, world, source))?.status === "revoked") return;
  await setSource(ctx, world, source, { status: "failing", failure, runningSince: undefined, lastAttemptAt: Date.now() });
}

/** Switches a source on, also after a revocation. It shows nothing until its first good reading. */
export async function enable(ctx: MutationCtx, world: string, source: SourceId) {
  await setSource(ctx, world, source, { status: "pending", failure: undefined, runningSince: undefined });
}

/** One reading per source at a time, and none for a source that is off or has told us to stay away. */
export async function beginSync(ctx: MutationCtx, world: string, source: SourceId, now: number) {
  const row = await sourceRow(ctx, world, source);
  if (!row || row.status === "revoked" || row.failure === "refused") return false;
  if (row.runningSince !== undefined && row.runningSince > now - HOUSING_SYNC_LOCK_MS) return false;
  await ctx.db.patch("housingSources", row._id, { runningSince: now });
  return true;
}

export async function applySnapshot(ctx: MutationCtx, world: string, source: SourceId, snapshot: Snapshot) {
  const { offers, takenAt, complete, confirmedEmpty } = snapshot;
  const row = await sourceRow(ctx, world, source);
  if (row?.status === "revoked" || takenAt < (row?.takenAt ?? 0)) return;
  // Too long, or empty without a word: something is wrong, so nothing changes.
  if (offers.length > HOUSING_BATCH_MAX || (offers.length === 0 && !confirmedEmpty)) return await reportFailure(ctx, world, source, "changed");

  const now = Date.now();
  await importOffers(ctx, world, source, offers, now);
  if (!complete) return await reportFailure(ctx, world, source, "changed");
  await withdrawAbsent(ctx, world, source, new Set(offers.map((offer) => offer.externalId)));
  await setSource(ctx, world, source, { status: "ok", failure: undefined, runningSince: undefined, lastAttemptAt: now, lastSuccessAt: now, takenAt });
}

/** The offers of one source that are still shown or could come back. */
async function liveOffers(ctx: MutationCtx, world: string, source: SourceId) {
  const byStatus = await Promise.all(
    (["active", "unverified"] as const).map((status) =>
      ctx.db
        .query("housingOffers")
        .withIndex("by_city", (q) => q.eq("world", world).eq("cityId", "milan").eq("source", source).eq("status", status))
        .take(HOUSING_BATCH_MAX * 2),
    ),
  );
  return byStatus.flat();
}

/** Takes the content and the pictures away. The keys stay, so that saved homes still know what they were. */
export async function withdraw(ctx: MutationCtx, offer: Doc<"housingOffers">) {
  const { _id, world, source, externalId, cityId, kind, groupKey, firstSeenAt, lastSeenAt, sourceUpdatedAt, unitRef } = offer;
  await ctx.db.replace("housingOffers", _id, {
    world,
    source,
    externalId,
    cityId,
    kind,
    groupKey,
    firstSeenAt,
    lastSeenAt,
    ...(sourceUpdatedAt === undefined ? {} : { sourceUpdatedAt }),
    ...(unitRef === undefined ? {} : { unitRef }),
    status: "withdrawn",
    rentCents: 0,
    costs: { condo: { type: "unknown" }, utilities: { type: "unknown" } },
    photos: [],
    url: "",
  });
}

async function withdrawAbsent(ctx: MutationCtx, world: string, source: SourceId, present: Set<string>) {
  for (const offer of await liveOffers(ctx, world, source)) {
    if (!present.has(offer.externalId)) await withdraw(ctx, offer);
  }
}

export async function revoke(ctx: MutationCtx, world: string, source: SourceId) {
  await setSource(ctx, world, source, { status: "revoked", lastAttemptAt: Date.now() });
  for (const offer of await liveOffers(ctx, world, source)) await withdraw(ctx, offer);
}

/** Hides what one source has not confirmed for too long. */
export async function markStale(ctx: MutationCtx, { world, source }: Doc<"housingSources">, now: number) {
  for (const offer of await liveOffers(ctx, world, source)) {
    if (offer.status === "active" && offer.lastSeenAt <= now - HOUSING_STALE_MS) await ctx.db.patch("housingOffers", offer._id, { status: "unverified" });
  }
}

/** Removes a listing or its pictures the moment their time is over. */
export async function expire(ctx: MutationCtx, id: Id<"housingOffers">, now: number) {
  const offer = await ctx.db.get("housingOffers", id);
  if (!offer || offer.status === "withdrawn") return;
  if (offer.expiresAt !== undefined && offer.expiresAt <= now) return await withdraw(ctx, offer);
  const photos = offer.photos.filter((photo) => photo.expiresAt === undefined || photo.expiresAt > now);
  if (photos.length < offer.photos.length) await ctx.db.patch("housingOffers", id, { photos });
}

const expiryTimes = (offer: Pick<Offer, "expiresAt" | "photos">) =>
  new Set([offer.expiresAt, ...offer.photos.map((photo) => photo.expiresAt)].filter((time) => time !== undefined));

/** Books the removal at every new contractual end, once. */
export async function scheduleExpiry(ctx: MutationCtx, id: Id<"housingOffers">, offer: Offer, old: Doc<"housingOffers"> | null) {
  const booked = old ? expiryTimes(old) : new Set<number>();
  for (const time of expiryTimes(offer)) {
    if (!booked.has(time)) await ctx.scheduler.runAt(time, internal.housingSources.expireOffer, { id });
  }
}
