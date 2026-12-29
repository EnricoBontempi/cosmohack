// The rules of Plans. People and demo characters go through these same functions.
import { PLAN_CHAT_AFTER_MS, PLANS_JOINED_MAX } from "../../shared/limits";
import { CANCELLED_TITLE } from "../../shared/plans/texts";
import { validateMessage } from "../../shared/validate";
import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { fail } from "./errors";

export type Plan = Doc<"plans">;
type Membership = Doc<"planMembers">["status"];
type SystemKind = Exclude<Doc<"planMessages">["kind"], "text">;

export const hasStarted = (plan: Plan) => plan.startsAt <= Date.now();

export async function membershipOf(ctx: QueryCtx, planId: Id<"plans">, profileId: Id<"profiles">) {
  return await ctx.db
    .query("planMembers")
    .withIndex("by_plan_profile", (q) => q.eq("planId", planId).eq("profileId", profileId))
    .unique();
}

export async function joinedRows(ctx: QueryCtx, planId: Id<"plans">) {
  return await ctx.db
    .query("planMembers")
    .withIndex("by_plan", (q) => q.eq("planId", planId).eq("status", "joined"))
    .collect();
}

/** True if either of the two has blocked the other. */
export async function isBlocked(ctx: QueryCtx, a: Id<"profiles">, b: Id<"profiles">): Promise<boolean> {
  for (const [from, to] of [[a, b], [b, a]]) {
    if (await ctx.db.query("blocks").withIndex("by_from_to", (q) => q.eq("from", from).eq("to", to)).first()) return true;
  }
  return false;
}

async function blockedByAny(ctx: QueryCtx, me: Id<"profiles">, others: Id<"profiles">[]) {
  for (const other of others) if (other !== me && (await isBlocked(ctx, me, other))) return true;
  return false;
}

/**
 * Whether `me` may open this plan. Who is in it always may. For everybody else it has to be open,
 * with nobody blocked inside and an organiser who was not reported away.
 */
export async function canSeePlan(ctx: QueryCtx, me: Doc<"profiles">, plan: Plan, members: Doc<"planMembers">[]): Promise<boolean> {
  if (plan.world !== me.world) return false;
  if (members.some((row) => row.profileId === me._id)) return true;
  if (plan.status !== "open") return false;
  if ((await ctx.db.get("profiles", plan.organiserId))?.hidden) return false;
  return !(await blockedByAny(ctx, me._id, members.map((row) => row.profileId)));
}

/** Plans still open where this person is in, their own included. */
export async function openPlansOf(ctx: QueryCtx, profileId: Id<"profiles">): Promise<Plan[]> {
  const rows = await ctx.db
    .query("planMembers")
    .withIndex("by_profile", (q) => q.eq("profileId", profileId).eq("status", "joined"))
    .collect();
  const plans = await Promise.all(rows.map((row) => ctx.db.get("plans", row.planId)));
  return plans.filter((plan): plan is Plan => plan?.status === "open");
}

/**
 * The one place where somebody gets in or out: the row and the counter change together, so two
 * people taking the last spot conflict on the plan and only one of them gets it. `null` erases.
 */
export async function setMembership(ctx: MutationCtx, planId: Id<"plans">, profileId: Id<"profiles">, status: Membership | null) {
  const plan = await ctx.db.get("plans", planId);
  const row = await membershipOf(ctx, planId, profileId);
  const change = Number(status === "joined") - Number(row?.status === "joined");

  if (status === null) {
    if (row) await ctx.db.delete("planMembers", row._id);
  } else if (row) await ctx.db.patch("planMembers", row._id, { status });
  else if (plan) await ctx.db.insert("planMembers", { world: plan.world, planId, profileId, status });

  if (plan && change !== 0) await ctx.db.patch("plans", planId, { memberCount: plan.memberCount + change });
}

async function note(ctx: MutationCtx, plan: Plan, from: Id<"profiles">, kind: SystemKind) {
  await ctx.db.insert("planMessages", { world: plan.world, planId: plan._id, from, kind, text: "" });
}

/** "Does not exist" and "is in another world" give the same error. */
async function requirePlan(ctx: QueryCtx, me: Doc<"profiles">, planId: Id<"plans">): Promise<Plan> {
  const plan = await ctx.db.get("plans", planId);
  return plan && plan.world === me.world ? plan : fail("NOT_FOUND");
}

function requireUpcoming(plan: Plan) {
  if (plan.status !== "open" || hasStarted(plan)) fail("PLAN_CLOSED");
}

async function hasWritten(ctx: QueryCtx, profileId: Id<"profiles">, planId: Id<"plans">) {
  const theirs = await ctx.db
    .query("planMessages")
    .withIndex("by_from", (q) => q.eq("from", profileId))
    .collect();
  return theirs.some((message) => message.planId === planId && message.kind === "text");
}

const WELCOME_AFTER_MS = 3000;
const NOD_AFTER_MS = 4000;

/** In a demo a character answers a real person. In the real app there is nobody to nudge. */
async function nudgePlanBots(ctx: MutationCtx, person: Doc<"profiles">, plan: Plan, kind: "welcome" | "nod", after: number) {
  if (plan.world === "real" || person.kind === "bot") return;
  await ctx.scheduler.runAfter(after, internal.planBots.react, { planId: plan._id, to: person._id, kind });
}

export async function joinPlan(ctx: MutationCtx, me: Doc<"profiles">, planId: Id<"plans">) {
  const plan = await requirePlan(ctx, me, planId);
  const mine = await membershipOf(ctx, planId, me._id);
  // A second tap does no harm.
  if (mine?.status === "joined") return;
  requireUpcoming(plan);
  if (mine?.status === "removed") fail("NOT_AVAILABLE");
  if (me.photos.length === 0) fail("PLAN_PHOTO");
  if (me.hidden) fail("NOT_AVAILABLE");
  const stay = me.activeStayId && (await ctx.db.get("stays", me.activeStayId));
  if (stay?.cityId !== plan.cityId) fail("NOT_AVAILABLE");
  if (!(await canSeePlan(ctx, me, plan, await joinedRows(ctx, planId)))) fail("NOT_FOUND");
  if ((await openPlansOf(ctx, me._id)).length >= PLANS_JOINED_MAX) fail("PLAN_LIMIT");
  if (plan.memberCount >= plan.capacity) fail("PLAN_FULL");

  await setMembership(ctx, planId, me._id, "joined");
  await note(ctx, plan, me._id, "joined");
  await nudgePlanBots(ctx, me, plan, "welcome", WELCOME_AFTER_MS);
}

export async function leavePlan(ctx: MutationCtx, me: Doc<"profiles">, planId: Id<"plans">) {
  const plan = await requirePlan(ctx, me, planId);
  const mine = await membershipOf(ctx, planId, me._id);
  if (mine?.status === "left") return;
  // Who organises does not leave: they cancel.
  if (mine?.status !== "joined" || plan.organiserId === me._id) fail("NOT_FOUND");
  requireUpcoming(plan);
  await setMembership(ctx, planId, me._id, "left");
  await note(ctx, plan, me._id, "left");
}

export async function removeFromPlan(ctx: MutationCtx, me: Doc<"profiles">, planId: Id<"plans">, profileId: Id<"profiles">) {
  const plan = await requirePlan(ctx, me, planId);
  if (plan.organiserId !== me._id || profileId === me._id) fail("NOT_FOUND");
  const theirs = await membershipOf(ctx, planId, profileId);
  if (theirs?.status === "removed") return;
  if (theirs?.status !== "joined") fail("NOT_FOUND");
  requireUpcoming(plan);
  await setMembership(ctx, planId, profileId, "removed");
  await note(ctx, plan, profileId, "removed");
}

export async function cancelPlan(ctx: MutationCtx, me: Doc<"profiles">, planId: Id<"plans">) {
  const plan = await requirePlan(ctx, me, planId);
  if (plan.organiserId !== me._id) fail("NOT_FOUND");
  if (plan.status === "cancelled") return;
  requireUpcoming(plan);
  await ctx.db.patch("plans", planId, { status: "cancelled" });
  await note(ctx, plan, me._id, "cancelled");
}

export async function sendToPlan(ctx: MutationCtx, me: Doc<"profiles">, planId: Id<"plans">, text: string) {
  const plan = await requirePlan(ctx, me, planId);
  if ((await membershipOf(ctx, planId, me._id))?.status !== "joined") fail("NOT_FOUND");
  if (validateMessage(text)) fail("INVALID_INPUT", "text");
  if (Date.now() > plan.startsAt + PLAN_CHAT_AFTER_MS) fail("PLAN_CLOSED");
  const first = !(await hasWritten(ctx, me._id, planId));
  await ctx.db.insert("planMessages", { world: plan.world, planId, from: me._id, kind: "text", text: text.trim() });
  // Once: characters do not read, so they cannot hold a conversation.
  if (first) await nudgePlanBots(ctx, me, plan, "nod", NOD_AFTER_MS);
}

/**
 * After a block the two cannot stay in the same plan: the organiser keeps theirs and the other one
 * goes, otherwise whoever blocked goes. Plans that are over are left as they were.
 */
export async function separateAfterBlock(ctx: MutationCtx, me: Doc<"profiles">, other: Doc<"profiles">) {
  for (const plan of await openPlansOf(ctx, me._id)) {
    if (hasStarted(plan) || (await membershipOf(ctx, plan._id, other._id))?.status !== "joined") continue;
    const theyGo = plan.organiserId === me._id;
    const gone = theyGo ? other._id : me._id;
    await setMembership(ctx, plan._id, gone, theyGo ? "removed" : "left");
    await note(ctx, plan, gone, theyGo ? "removed" : "left");
  }
}

/** Takes away everything the organiser wrote or uploaded. The group and its dates stay until the sweep. */
export async function emptyPlan(ctx: MutationCtx, plan: Plan) {
  if (plan.title === CANCELLED_TITLE) return;
  if (plan.photo?.storageId) await ctx.storage.delete(plan.photo.storageId);
  await ctx.db.patch("plans", plan._id, { title: CANCELLED_TITLE, description: "", place: { name: "" }, costNote: undefined, photo: undefined });
}

/** At once when an account goes: nobody keeps reading its plans or counting it in a group. */
export async function leaveAllOpenPlans(ctx: MutationCtx, me: Id<"profiles">) {
  for (const plan of await openPlansOf(ctx, me)) {
    if (plan.organiserId !== me) {
      await setMembership(ctx, plan._id, me, null);
      continue;
    }
    await emptyPlan(ctx, plan);
    await ctx.db.patch("plans", plan._id, { status: hasStarted(plan) ? "past" : "cancelled" });
  }
}
