import { SOURCES } from "../../../shared/housing/sources";
import { SOURCE_IDS } from "../../../shared/housing/types";
import type { Doc } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";
import { HOUSING_BATCH_MAX } from "../../../shared/housing/limits";

export function offerView(offer: Doc<"housingOffers">) {
  const { name, sample } = SOURCES[offer.source];
  return {
    source: offer.source,
    externalId: offer.externalId,
    sourceName: name,
    badge: sample ? "Sample listing" : null,
    openLabel: sample ? "Open sample source" : "Open source",
    kind: offer.kind,
    zone: offer.zone ?? null,
    rentCents: offer.rentCents,
    costs: offer.costs,
    availableFrom: offer.availableFrom ?? null,
    position: offer.position ?? null,
    photos: offer.photos,
    url: offer.url,
    sourceUpdatedAt: offer.sourceUpdatedAt ?? null,
  };
}

/** Bounded by construction: two sources, fifty offers each. */
export async function activeOffers(ctx: QueryCtx, world: string) {
  const bySource = await Promise.all(
    SOURCE_IDS.map((source) =>
      ctx.db
        .query("housingOffers")
        .withIndex("by_city", (q) => q.eq("world", world).eq("cityId", "milan").eq("source", source).eq("status", "active"))
        .take(HOUSING_BATCH_MAX),
    ),
  );
  return bySource.flat();
}

/** One card per group, the newest first. Inside it, the offer confirmed last comes first. */
export function toGroups(offers: Doc<"housingOffers">[]) {
  const groups = new Map<string, Doc<"housingOffers">[]>();
  for (const offer of offers) groups.set(offer.groupKey, [...(groups.get(offer.groupKey) ?? []), offer]);
  return [...groups]
    .map(([groupKey, variants]) => ({
      groupKey,
      firstSeenAt: Math.min(...variants.map((offer) => offer.firstSeenAt)),
      offers: variants.sort((a, b) => b.lastSeenAt - a.lastSeenAt || a.source.localeCompare(b.source) || a.externalId.localeCompare(b.externalId)).map(offerView),
    }))
    .sort((a, b) => b.firstSeenAt - a.firstSeenAt || a.groupKey.localeCompare(b.groupKey));
}
