import { v } from "convex/values";
import type { Topic } from "../shared/catalog";
import { FEED_CANDIDATES, FEED_SIZE, YES_PER_DAY } from "../shared/limits";
import { canMeet, dayOf, median, scoreCandidate, type Side } from "../shared/rules";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { fail } from "./model/errors";
import { createMatch, findMatch } from "./model/matching";
import { isBlocked, loadSide } from "./model/meeting";
import { getMe, loadPerson, requireMe, type Person } from "./model/session";
import { cardValidator, detailValidator } from "./model/validators";
import { toCard, toDetail } from "./model/views";

async function mySwipe(ctx: QueryCtx, from: Id<"profiles">, to: Id<"profiles">) {
  return await ctx.db
    .query("swipes")
    .withIndex("by_from_to", (q) => q.eq("from", from).eq("to", to))
    .unique();
}

type Candidate = { profile: Doc<"profiles">; stay: Doc<"stays">; side: Side };

/** People of the other role in my city: the ones I have not decided on yet, and the ones I skipped. */
async function peopleAround(ctx: QueryCtx, me: Person): Promise<{ undecided: Candidate[]; skipped: Candidate[] }> {
  const stays = await ctx.db
    .query("stays")
    .withIndex("by_feed", (q) =>
      q.eq("world", me.profile.world).eq("cityId", me.stay.cityId).eq("role", me.stay.role === "new" ? "local" : "new").eq("active", true),
    )
    .take(FEED_CANDIDATES);

  const undecided: Candidate[] = [];
  const skipped: Candidate[] = [];
  for (const stay of stays) {
    const profile = await ctx.db.get("profiles", stay.profileId);
    if (!profile || profile.photos.length === 0) continue;
    const swipe = await mySwipe(ctx, me.profile._id, profile._id);
    if (swipe?.yes || swipe?.blocked) continue;
    if (await isBlocked(ctx, me.profile._id, profile._id)) continue;
    // Whoever I unmatched stays gone, even if I had only swiped no.
    if (swipe && (await findMatch(ctx, me.profile._id, profile._id))) continue;
    (swipe ? skipped : undecided).push({ profile, stay, side: loadSide(profile, stay) });
  }
  return { undecided, skipped };
}

function rank(me: Person, candidates: Candidate[], today: string, boost?: string): Candidate[] {
  const medianSeenCount = median(candidates.map((c) => c.stay.seenCount));
  const boosted = (c: Candidate) => (boost && c.stay.topics.includes(boost) ? 1 : 0);
  return candidates
    .map((candidate) => ({
      candidate,
      score: scoreCandidate({
        myRole: me.stay.role,
        myTopics: me.stay.topics,
        myLanguages: me.profile.languages,
        theirTopics: candidate.stay.topics,
        theirLanguages: candidate.profile.languages,
        theirArriveMonth: candidate.stay.arriveMonth,
        theirLeaveMonth: candidate.stay.leaveMonth,
        theirLastActiveDay: candidate.profile.lastActiveDay,
        theirSeenCount: candidate.stay.seenCount,
        medianSeenCount,
        today,
      }),
    }))
    .sort(
      (a, b) =>
        boosted(b.candidate) - boosted(a.candidate) ||
        b.score - a.score ||
        a.candidate.stay.seenCount - b.candidate.stay.seenCount ||
        a.candidate.profile._id.localeCompare(b.candidate.profile._id),
    )
    .map((scored) => scored.candidate);
}

export const feed = query({
  args: { token: v.string(), today: v.string(), boost: v.optional(v.string()) },
  returns: v.union(
    v.object({ cards: v.array(cardValidator), yesLeft: v.number(), hiddenByMyFilters: v.number(), skipped: v.number() }),
    v.null(),
  ),
  handler: async (ctx, { token, today, boost }) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) fail("INVALID_INPUT", "today");
    const found = await getMe(ctx, token);
    const me = found && (await loadPerson(ctx, found._id));
    if (!me) return null;

    const { undecided, skipped } = await peopleAround(ctx, me);
    const mine = loadSide(me.profile, me.stay);
    const open: Side = { ...mine, filters: { showMe: "everyone", showMeTo: "everyone", languages: [], topics: [] as Topic[] } };
    const visible = undecided.filter((c) => canMeet(mine, c.side));
    const hiddenByMyFilters = undecided.filter((c) => canMeet(open, c.side)).length - visible.length;

    const best = rank(me, visible, today, boost).slice(0, FEED_SIZE);
    return {
      cards: await Promise.all(best.map((c) => toCard(ctx, c.profile, c.stay))),
      yesLeft: me.usage.yesDay === today ? Math.max(0, YES_PER_DAY - me.usage.yesCount) : YES_PER_DAY,
      hiddenByMyFilters,
      skipped: skipped.filter((c) => canMeet(mine, c.side)).length,
    };
  },
});

/** True if I could be shown this person's card right now. */
async function canSee(ctx: QueryCtx, me: Person, other: Person): Promise<boolean> {
  return (
    other.profile.photos.length > 0 &&
    canMeet(loadSide(me.profile, me.stay), loadSide(other.profile, other.stay)) &&
    !(await isBlocked(ctx, me.profile._id, other.profile._id))
  );
}

export const profile = query({
  args: { token: v.string(), profileId: v.id("profiles") },
  returns: v.union(detailValidator, v.null()),
  handler: async (ctx, { token, profileId }) => {
    const found = await getMe(ctx, token);
    const me = found && (await loadPerson(ctx, found._id));
    const other = await loadPerson(ctx, profileId);
    if (!me || !other || other.profile.world !== me.profile.world) return null;

    const match = await findMatch(ctx, me.profile._id, profileId);
    if (match?.status === "active") {
      // Show the city where we matched, even if they have moved on since.
      const stay = await ctx.db
        .query("stays")
        .withIndex("by_profile_city", (q) => q.eq("profileId", profileId).eq("cityId", match.cityId))
        .unique();
      return await toDetail(ctx, other.profile, stay ?? other.stay);
    }
    return (await canSee(ctx, me, other)) ? await toDetail(ctx, other.profile, other.stay) : null;
  },
});

/** Counts one more yes for today, or stops at the daily limit. */
async function spendYes(ctx: MutationCtx, usage: Doc<"usage">) {
  const today = dayOf(Date.now());
  const used = usage.yesDay === today ? usage.yesCount : 0;
  if (used >= YES_PER_DAY) fail("YES_LIMIT");
  await ctx.db.patch("usage", usage._id, { yesDay: today, yesCount: used + 1 });
}

export const swipe = mutation({
  args: { token: v.string(), profileId: v.id("profiles"), yes: v.boolean() },
  returns: v.object({ matchId: v.union(v.id("matches"), v.null()) }),
  handler: async (ctx, { token, profileId, yes }) => {
    const found = await requireMe(ctx, token);
    const me = (await loadPerson(ctx, found._id)) ?? fail("NO_PROFILE");

    if (await mySwipe(ctx, me.profile._id, profileId)) {
      const match = await findMatch(ctx, me.profile._id, profileId);
      return { matchId: match?.status === "active" ? match._id : null };
    }

    if (me.profile.photos.length === 0) fail("PROFILE_INCOMPLETE");
    const other = await loadPerson(ctx, profileId);
    if (!other || !(await canSee(ctx, me, other))) fail("NOT_AVAILABLE");

    if (yes) await spendYes(ctx, me.usage);
    await ctx.db.insert("swipes", { world: me.profile.world, from: me.profile._id, to: profileId, yes });
    await ctx.db.patch("stays", other.stay._id, { seenCount: other.stay.seenCount + 1 });

    // The answer is the same whether they said no or have not decided yet.
    const theirs = await mySwipe(ctx, profileId, me.profile._id);
    return { matchId: yes && theirs?.yes ? await createMatch(ctx, me, other) : null };
  },
});

/** A block leaves a no behind too, but only an unblock can take that one back. */
async function lastNo(ctx: QueryCtx, from: Id<"profiles">): Promise<Doc<"swipes"> | null> {
  const newestFirst = ctx.db
    .query("swipes")
    .withIndex("by_from_yes", (q) => q.eq("from", from).eq("yes", false))
    .order("desc");
  for await (const swipe of newestFirst) if (!swipe.blocked) return swipe;
  return null;
}

export const undoNo = mutation({
  args: { token: v.string() },
  returns: v.object({ profileId: v.union(v.id("profiles"), v.null()) }),
  handler: async (ctx, { token }) => {
    const me = await requireMe(ctx, token);
    const last = await lastNo(ctx, me._id);
    if (!last) return { profileId: null };

    await ctx.db.delete("swipes", last._id);
    const other = await loadPerson(ctx, last.to);
    if (other) await ctx.db.patch("stays", other.stay._id, { seenCount: Math.max(0, other.stay.seenCount - 1) });
    return { profileId: last.to };
  },
});

/** Puts the people I skipped back among the cards, so the deck is never a dead end. */
export const seeSkipped = mutation({
  args: { token: v.string() },
  returns: v.null(),
  handler: async (ctx, { token }) => {
    const found = await requireMe(ctx, token);
    const me = (await loadPerson(ctx, found._id)) ?? fail("NO_PROFILE");
    const mine = loadSide(me.profile, me.stay);
    const { skipped } = await peopleAround(ctx, me);
    for (const { profile } of skipped.filter((c) => canMeet(mine, c.side))) {
      const swipe = await mySwipe(ctx, me.profile._id, profile._id);
      if (swipe) await ctx.db.delete("swipes", swipe._id);
    }
    return null;
  },
});
