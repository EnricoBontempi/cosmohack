import { placeByKey } from "../../shared/feed";
import { isPlaceName, liveWindow } from "../../shared/meeting";
import { WALK_STEPS } from "../../shared/limits";
import { internal } from "../_generated/api";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { fail } from "./errors";
import { clearPositions } from "./live";
import { nudgeBot } from "./matching";
import type { Side } from "./rounds";

type Mission = Doc<"missions">;
export type Proposal = { at: number; placeKey?: string; placeName?: string };

export function meetingView({ meeting, cityId }: Mission, side: Side) {
  if (!meeting) return null;
  const place = meeting.placeKey ? placeByKey(cityId, meeting.placeKey) : undefined;
  return {
    at: meeting.at,
    place: {
      key: place?.key ?? null,
      name: place?.name ?? meeting.placeName ?? "",
      address: place?.address ?? null,
      point: place ? { lat: place.lat, lng: place.lng } : null,
    },
    mine: meeting.by === side,
    accepted: meeting.accepted,
    version: meeting.version,
  };
}

/** The first proposal and every change are the same thing: the other person has to say yes. */
export async function proposeMeeting(ctx: MutationCtx, match: Doc<"matches">, mission: Mission, side: Side, { at, placeKey, placeName }: Proposal) {
  if (!Number.isInteger(at) || at <= Date.now() || at >= mission.endsAt) fail("BAD_TIME");
  const known = placeKey !== undefined && placeByKey(mission.cityId, placeKey) !== undefined;
  const typed = placeName !== undefined && isPlaceName(placeName);
  if (placeKey !== undefined ? !known || placeName !== undefined : !typed) fail("INVALID_INPUT", "place");

  await clearPositions(ctx, mission._id);
  await ctx.db.patch("missions", mission._id, {
    meeting: { at, placeKey, placeName: placeName?.trim(), by: side, accepted: false, version: (mission.meeting?.version ?? 0) + 1 },
  });
  await ctx.db.patch("matches", match._id, { lastActivityAt: Date.now() });
  await nudgeBot(ctx, match, { type: "meeting", from: side === "new" ? match.newId : match.localId });
}

export async function acceptMeeting(ctx: MutationCtx, match: Doc<"matches">, mission: Mission, side: Side, version: number) {
  const { meeting } = mission;
  if (!meeting || meeting.version !== version || meeting.by === side) fail("STALE");
  if (meeting.accepted) return;
  if (meeting.at <= Date.now()) fail("BAD_TIME");
  await ctx.db.patch("missions", mission._id, { meeting: { ...meeting, accepted: true } });
  await ctx.db.patch("matches", match._id, { lastActivityAt: Date.now() });
  await bookWalk(ctx, match, mission, { ...meeting, from: liveWindow(meeting.at).from });
}

/** When the window opens a demo character starts walking. With two people nothing is booked. */
export async function bookWalk(ctx: MutationCtx, match: Doc<"matches">, mission: Mission, plan: { at: number; version: number; from: number; stepMs?: number }) {
  const start = Math.max(plan.from, Date.now());
  const stepMs = plan.stepMs ?? Math.max(1000, Math.round((plan.at - start) / WALK_STEPS));
  await ctx.scheduler.runAt(start, internal.bots.walk, { matchId: match._id, missionId: mission._id, version: plan.version, step: 0, stepMs });
}
