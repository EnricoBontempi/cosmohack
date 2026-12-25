import { validateMessage } from "../../shared/validate";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { fail } from "./errors";
import { nudgeBot } from "./matching";

export async function sendMessage(ctx: MutationCtx, me: Id<"profiles">, match: Doc<"matches">, text: string) {
  if (match.status !== "active" || (match.newId !== me && match.localId !== me)) fail("NOT_FOUND");
  if (!match.chatOpen) fail("CHAT_LOCKED");
  if (validateMessage(text)) fail("INVALID_INPUT", "text");

  await ctx.db.insert("messages", { world: match.world, matchId: match._id, from: me, text: text.trim() });
  await ctx.db.patch("matches", match._id, { lastActivityAt: Date.now() });
  await nudgeBot(ctx, match, { type: "message", from: me, text: text.trim() });
}
