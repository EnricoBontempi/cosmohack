// The photos of the form: each is made smaller and sent as soon as it is chosen.
import { useMutation } from "convex/react";
import { useRef, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { LISTING_PHOTOS_MAX } from "../../../shared/limits";
import { errorCode, errorText } from "../../lib/errors";
import { prepareImage, UNREADABLE } from "../../lib/image";
import { newRequestId } from "../../lib/requestId";

export type FormPhoto = {
  key: string;
  url: string;
  state: "sending" | "ready" | "failed";
  photoId?: Id<"listingPhotos">;
  blob?: Blob;
  /** Already on the listing: the server drops it when the edit is saved. */
  saved?: boolean;
};

export const savedPhotos = (photos: { photoId: Id<"listingPhotos">; url: string }[]): FormPhoto[] =>
  photos.map((photo) => ({ key: photo.photoId, photoId: photo.photoId, url: photo.url, state: "ready", saved: true }));

export function usePhotos(token: string, initial: FormPhoto[]) {
  const addPhoto = useMutation(api.market.addPhoto);
  const dropPhoto = useMutation(api.market.dropPhoto);
  const [photos, setPhotos] = useState(initial);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);
  const removed = useRef(new Set<string>());

  const update = (key: string, changes: Partial<FormPhoto>) =>
    setPhotos((list) => list.map((photo) => (photo.key === key ? { ...photo, ...changes } : photo)));

  async function send(key: string, blob: Blob) {
    update(key, { state: "sending" });
    try {
      // The key names this photo: trying again never stores it twice.
      const { photoId } = await addPhoto({ token, bytes: await blob.arrayBuffer(), requestId: key });
      if (removed.current.has(key)) await dropPhoto({ token, photoId });
      else update(key, { state: "ready", photoId });
    } catch (failure) {
      update(key, { state: "failed" });
      if (errorCode(failure)) setError(errorText(failure));
    }
  }

  async function add(files: File[]) {
    setError("");
    setTouched(true);
    for (const file of files.slice(0, LISTING_PHOTOS_MAX - photos.length)) {
      let blob: Blob;
      try {
        blob = await prepareImage(file);
      } catch {
        setError(UNREADABLE);
        continue;
      }
      const key = newRequestId();
      setPhotos((list) => [...list, { key, blob, url: URL.createObjectURL(blob), state: "sending" }]);
      await send(key, blob);
    }
  }

  function remove(photo: FormPhoto) {
    setTouched(true);
    removed.current.add(photo.key);
    setPhotos((list) => list.filter((other) => other.key !== photo.key));
    if (photo.photoId && !photo.saved) void dropPhoto({ token, photoId: photo.photoId }).catch(() => undefined);
  }

  function move(index: number, step: -1 | 1) {
    setTouched(true);
    setPhotos((list) => {
      const next = [...list];
      [next[index], next[index + step]] = [next[index + step], next[index]];
      return next;
    });
  }

  function reset(list: FormPhoto[]) {
    setPhotos(list);
    setTouched(false);
    setError("");
  }

  return {
    photos,
    error,
    touched,
    add,
    remove,
    move,
    reset,
    retry: (photo: FormPhoto) => send(photo.key, photo.blob!),
    ready: photos.every((photo) => photo.state === "ready"),
    ids: photos.flatMap((photo) => (photo.photoId ? [photo.photoId] : [])),
  };
}
