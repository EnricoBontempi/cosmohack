import { offerKey, SOURCE_IDS, type SourceId } from "../../../shared/housing/types";
import type { Doc } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";

// A group is one room or home, listed by one or more sources. Its key is always the key of one of
// its offers, so an older key saved by somebody still leads to the group that offer is in today.

async function offerByKey(ctx: QueryCtx, world: string, key: string) {
  const source = SOURCE_IDS.find((id) => key.startsWith(`${id}:`));
  if (!source) return null;
  return await ctx.db
    .query("housingOffers")
    .withIndex("by_key", (q) => q.eq("world", world).eq("source", source).eq("externalId", key.slice(source.length + 1)))
    .unique();
}

export const currentKey = async (ctx: QueryCtx, world: string, key: string) => (await offerByKey(ctx, world, key))?.groupKey ?? key;

export async function offersOfGroup(ctx: QueryCtx, world: string, groupKey: string) {
  const byStatus = await Promise.all(
    (["active", "unverified", "withdrawn"] as const).map((status) =>
      ctx.db
        .query("housingOffers")
        .withIndex("by_group", (q) => q.eq("world", world).eq("groupKey", groupKey).eq("status", status))
        .take(10),
    ),
  );
  return byStatus.flat();
}

/** An offer whose reference changed is no longer the same place as the others. */
export async function leaveGroup(ctx: MutationCtx, offer: Doc<"housingOffers">) {
  const others = (await offersOfGroup(ctx, offer.world, offer.groupKey)).filter((other) => other._id !== offer._id);
  if (others.length === 0) return;
  if (offer.groupKey !== offerKey(offer)) return await ctx.db.patch("housingOffers", offer._id, { groupKey: offerKey(offer) });
  // It gave the group its key and keeps it: the others take the key of one of them.
  const key = offerKey(others[0]);
  for (const other of others) await ctx.db.patch("housingOffers", other._id, { groupKey: key });
}

/** Joins the offers of other sources with the same verified reference and the same kind. The oldest key wins. */
export async function joinGroup(ctx: MutationCtx, offer: Doc<"housingOffers">) {
  const { world, unitRef, kind, source } = offer;
  if (unitRef === undefined) return;
  const same = await ctx.db
    .query("housingOffers")
    .withIndex("by_unit", (q) => q.eq("world", world).eq("unitRef", unitRef))
    .take(10);
  const peers = same.filter((other) => other.kind === kind && other.source !== (source as SourceId));
  if (peers.length === 0) return;
  const groups = new Set([offer.groupKey, ...peers.map((other) => other.groupKey)]);
  const members = (await Promise.all([...groups].map((key) => offersOfGroup(ctx, world, key)))).flat();
  const winner = members.reduce((first, other) => (other.firstSeenAt < first.firstSeenAt || (other.firstSeenAt === first.firstSeenAt && other.groupKey < first.groupKey) ? other : first));
  for (const member of members) {
    if (member.groupKey !== winner.groupKey) await ctx.db.patch("housingOffers", member._id, { groupKey: winner.groupKey });
  }
}
