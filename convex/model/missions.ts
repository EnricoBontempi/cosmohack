import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { clearPositions } from "./live";
import { changeOpenMissions, tryPending } from "./matching";
import { createRound } from "./rounds";

/** Codes and positions only make sense while the two are meeting. */
async function forgetMeetingUp(ctx: MutationCtx, missionId: Id<"missions">) {
  const codes = await ctx.db.query("codes").withIndex("by_mission", (q) => q.eq("missionId", missionId)).collect();
  for (const code of codes) await ctx.db.delete("codes", code._id);
  await clearPositions(ctx, missionId);
}

export type ClosedReason = NonNullable<Doc<"matches">["closedReason"]>;

/** Every way a mission stops goes through here, so slots are always given back. */
export async function endMission(ctx: MutationCtx, mission: Doc<"missions">, status: "done" | "cancelled" | "expired") {
  if (mission.status !== "open") return;
  await forgetMeetingUp(ctx, mission._id);
  await ctx.db.patch("missions", mission._id, { status });
  await ctx.db.patch("matches", mission.matchId, { missionId: undefined });
  await changeOpenMissions(ctx, mission.newId, -1);
  await changeOpenMissions(ctx, mission.localId, -1);
  const match = (await ctx.db.get("matches", mission.matchId))!;
  if (match.status === "active") await createRound(ctx, match);
  await tryPending(ctx, mission.newId);
  await tryPending(ctx, mission.localId);
}

export async function closeMatch(ctx: MutationCtx, match: Doc<"matches">, reason: ClosedReason) {
  // Closed first, so ending the mission does not start a new round.
  await ctx.db.patch("matches", match._id, {
    status: "closed",
    closedReason: reason,
    expiresAt: undefined,
    remainingMs: undefined,
    roundId: undefined,
  });
  if (match.roundId) await ctx.db.delete("rounds", match.roundId);
  const mission = match.missionId && (await ctx.db.get("missions", match.missionId));
  if (mission) await endMission(ctx, mission, "cancelled");
}

/** One stamp per mission and city, even if done again with someone else. */
async function addStamp(ctx: MutationCtx, mission: Doc<"missions">) {
  const { world, newId, cityId, missionKey, meeting } = mission;
  const placeKey = meeting?.accepted ? meeting.placeKey : undefined;
  const stamp = await ctx.db
    .query("stamps")
    .withIndex("by_profile_city", (q) => q.eq("profileId", newId).eq("cityId", cityId).eq("missionKey", missionKey))
    .first();
  if (!stamp) await ctx.db.insert("stamps", { world, profileId: newId, cityId, missionKey, placeKey });
}

/** The Local's number counts different people, not missions. */
async function countGuided(ctx: MutationCtx, mission: Doc<"missions">) {
  const { world, localId, newId, cityId } = mission;
  const known = await ctx.db
    .query("guided")
    .withIndex("by_local", (q) => q.eq("localId", localId).eq("cityId", cityId).eq("newId", newId))
    .first();
  if (known) return;
  const newcomer = (await ctx.db.get("profiles", newId))!;
  await ctx.db.insert("guided", { world, localId, cityId, newId, country: newcomer.homeCountry });
  const stay = await ctx.db
    .query("stays")
    .withIndex("by_profile_city", (q) => q.eq("profileId", localId).eq("cityId", cityId))
    .unique();
  if (stay) await ctx.db.patch("stays", stay._id, { guidedCount: stay.guidedCount + 1 });
}

/** A mission that happened is no longer a wish. */
async function dropWish(ctx: MutationCtx, profileId: Id<"profiles">, { cityId, missionKey }: Doc<"missions">) {
  const stay = await ctx.db
    .query("stays")
    .withIndex("by_profile_city", (q) => q.eq("profileId", profileId).eq("cityId", cityId))
    .unique();
  if (stay?.wishes?.includes(missionKey)) await ctx.db.patch("stays", stay._id, { wishes: stay.wishes.filter((key) => key !== missionKey) });
}

/** Only `redeemCode` calls this: a mission counts when one has scanned the other's code. */
export async function completeMission(ctx: MutationCtx, match: Doc<"matches">, mission: Doc<"missions">) {
  const now = Date.now();
  await ctx.db.patch("missions", mission._id, { completedAt: now });
  await addStamp(ctx, mission);
  await countGuided(ctx, mission);
  await dropWish(ctx, mission.newId, mission);
  await dropWish(ctx, mission.localId, mission);
  await ctx.db.patch("matches", match._id, { doneCount: match.doneCount + 1, lastDoneMissionId: mission._id, lastActivityAt: now });
  await endMission(ctx, mission, "done");
}
