import type { Doc } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { changeOpenMissions, tryPending } from "./matching";
import { createRound } from "./rounds";

export type ClosedReason = NonNullable<Doc<"matches">["closedReason"]>;

/** Every way a mission stops goes through here, so slots are always given back. */
export async function endMission(ctx: MutationCtx, mission: Doc<"missions">, status: "done" | "cancelled" | "expired") {
  if (mission.status !== "open") return;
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
