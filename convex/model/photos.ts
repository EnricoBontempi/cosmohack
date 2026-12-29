import { PHOTO_MAX_BYTES } from "../../shared/limits";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";

export type Photo = Doc<"profiles">["photos"][number];

export async function photoUrl(ctx: QueryCtx, photo: Photo): Promise<string | null> {
  if (photo.path) return photo.path;
  return photo.storageId ? await ctx.storage.getUrl(photo.storageId) : null;
}

export async function photoUrls(ctx: QueryCtx, photos: Photo[]): Promise<string[]> {
  const urls = await Promise.all(photos.map((photo) => photoUrl(ctx, photo)));
  return urls.filter((url) => url !== null);
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Attaching someone else's file and then removing it would delete theirs. */
async function isFileTaken(ctx: QueryCtx, world: string, storageId: Id<"_storage">): Promise<boolean> {
  if (await ctx.db.query("listingPhotos").withIndex("by_storage", (q) => q.eq("storageId", storageId)).first()) return true;
  for (const space of new Set(["real", world])) {
    const profiles = await ctx.db.query("profiles").withIndex("by_world", (q) => q.eq("world", space)).collect();
    if (profiles.some((p) => p.photos.some((photo) => photo.storageId === storageId))) return true;
    const missions = await ctx.db.query("missions").withIndex("by_world", (q) => q.eq("world", space)).collect();
    if (missions.some((m) => m.photo?.storageId === storageId)) return true;
    const plans = await ctx.db.query("plans").withIndex("by_world", (q) => q.eq("world", space)).collect();
    if (plans.some((p) => p.photo?.storageId === storageId)) return true;
  }
  return false;
}

/** A newly uploaded file: it exists, is a small enough picture and belongs to nobody yet. */
export async function isNewImage(ctx: QueryCtx, world: string, storageId: Id<"_storage">): Promise<boolean> {
  const file = await ctx.db.system.get("_storage", storageId);
  if (!file || file.size > PHOTO_MAX_BYTES || !IMAGE_TYPES.includes(file.contentType ?? "")) return false;
  return !(await isFileTaken(ctx, world, storageId));
}
