import type { Doc } from "../_generated/dataModel";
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
