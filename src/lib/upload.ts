import type { ConvexReactClient } from "convex/react";
import { useSyncExternalStore } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

/** A photo in the editor: already saved (storageId or path) or still only on the phone (blob). */
export type PhotoItem = { url: string; blob?: Blob; storageId?: Id<"_storage">; path?: string };

export function newPhoto(blob: Blob): PhotoItem {
  return { url: URL.createObjectURL(blob), blob };
}

export async function uploadFile(client: ConvexReactClient, token: string, blob: Blob): Promise<Id<"_storage">> {
  const url = await client.mutation(api.profiles.getUploadUrl, { token });
  const response = await fetch(url, { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
  if (!response.ok) throw new Error("upload failed");
  return ((await response.json()) as { storageId: Id<"_storage"> }).storageId;
}

export async function savePhotos(client: ConvexReactClient, token: string, items: PhotoItem[]) {
  const photos = await Promise.all(
    items.map(async (item) => {
      if (item.blob) return { storageId: await uploadFile(client, token, item.blob) };
      return item.storageId ? { storageId: item.storageId } : { path: item.path };
    }),
  );
  await client.mutation(api.profiles.setPhotos, { token, photos });
}

// The first upload carries on after the profile screens close, so its state lives outside them.
type Status = { uploading: boolean; retry: (() => void) | null };
let status: Status = { uploading: false, retry: null };
const listeners = new Set<() => void>();

function set(next: Status) {
  status = next;
  listeners.forEach((listener) => listener());
}

export async function uploadInBackground(client: ConvexReactClient, token: string, items: PhotoItem[]) {
  set({ uploading: true, retry: null });
  try {
    await savePhotos(client, token, items);
    set({ uploading: false, retry: null });
  } catch {
    set({ uploading: false, retry: () => void uploadInBackground(client, token, items) });
  }
}

export function useUpload() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => status,
  );
}
