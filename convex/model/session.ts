import { cityById } from "../../shared/catalog";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { TOKEN_LENGTH } from "../../shared/limits";
import { fail } from "./errors";

export const isToken = (token: string) => token.length === TOKEN_LENGTH && /^[0-9a-f]+$/.test(token);

/** Only this hash is stored; the key itself never leaves the phone's requests. */
export async function hashToken(token: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function getMe(ctx: QueryCtx, token: string): Promise<Doc<"profiles"> | null> {
  const tokenHash = await hashToken(token);
  return await ctx.db
    .query("profiles")
    .withIndex("by_tokenHash", (q) => q.eq("tokenHash", tokenHash))
    .unique();
}

export async function requireMe(ctx: QueryCtx, token: string): Promise<Doc<"profiles">> {
  return (await getMe(ctx, token)) ?? fail("NO_PROFILE");
}

export type Person = { profile: Doc<"profiles">; stay: Doc<"stays">; usage: Doc<"usage"> };

/** A profile with its active city and counters, or null if it no longer exists. */
export async function loadPerson(ctx: QueryCtx, profileId: Id<"profiles">): Promise<Person | null> {
  const profile = await ctx.db.get("profiles", profileId);
  if (!profile?.activeStayId) return null;
  const stay = await ctx.db.get("stays", profile.activeStayId);
  const usage = await ctx.db
    .query("usage")
    .withIndex("by_profile", (q) => q.eq("profileId", profileId))
    .unique();
  return stay && usage ? { profile, stay, usage } : null;
}

/** The city the person is in now: listings are read and published there, and written to from there. */
export async function activeCity(ctx: QueryCtx, me: Doc<"profiles">) {
  const stay = me.activeStayId && (await ctx.db.get("stays", me.activeStayId));
  return stay ? cityById(stay.cityId)!.key : null;
}
