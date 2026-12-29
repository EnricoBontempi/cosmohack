// Moderation by hand, from the Convex dashboard: nothing here can be called from the app.
import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { listingStatusValidator } from "./model/marketValidators";

const SHOWN = 200;

export const reported = internalQuery({
  args: {},
  returns: v.array(
    v.object({
      listingId: v.id("listings"),
      title: v.string(),
      status: listingStatusValidator,
      hidden: v.boolean(),
      reasons: v.array(v.string()),
    }),
  ),
  handler: async (ctx) => {
    const reports = await ctx.db.query("listingReports").order("desc").take(SHOWN);
    const rows = [];
    for (const listingId of new Set(reports.map((report) => report.listingId))) {
      const listing = await ctx.db.get("listings", listingId);
      if (!listing) continue;
      const reasons = reports.filter((report) => report.listingId === listingId).map((report) => report.reason);
      rows.push({ listingId, title: listing.title, status: listing.status, hidden: listing.hidden, reasons });
    }
    return rows;
  },
});

/** Hides a listing, or brings it back and forgets the reports against it. */
export const setHidden = internalMutation({
  args: { listingId: v.id("listings"), hidden: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { listingId, hidden }) => {
    if (!(await ctx.db.get("listings", listingId))) return null;
    await ctx.db.patch("listings", listingId, { hidden });
    if (hidden) return null;
    const reports = await ctx.db
      .query("listingReports")
      .withIndex("by_listing_from", (q) => q.eq("listingId", listingId))
      .take(SHOWN);
    for (const report of reports) await ctx.db.delete("listingReports", report._id);
    return null;
  },
});
