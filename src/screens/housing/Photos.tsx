import { ChevronRight, ImageOff } from "lucide-react";
import { useState } from "react";
import styles from "./Photos.module.css";
import type { OfferView } from "./types";

/** One picture at a time; the next one is asked for only when somebody wants it. The space is reserved, so nothing moves. */
export function Photos({ photos, eager }: { photos: OfferView["photos"]; eager: boolean }) {
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState("");
  const photo = photos[index % Math.max(photos.length, 1)];
  const shown = photo && photo.path !== broken && !(photo.expiresAt !== undefined && photo.expiresAt <= Date.now());

  return (
    <figure className={styles.photos}>
      {shown ? (
        <>
          <img key={photo.path} src={photo.path} alt={photo.alt} loading={eager ? "eager" : "lazy"} referrerPolicy="no-referrer" onError={() => setBroken(photo.path)} />
          <figcaption>{photo.credit}</figcaption>
        </>
      ) : (
        <p className={styles.none}>
          <ImageOff size={24} aria-hidden />
          Photo unavailable
        </p>
      )}
      {photos.length > 1 && (
        <button type="button" className={styles.next} aria-label="Next photo" onClick={() => setIndex((index + 1) % photos.length)}>
          {`${(index % photos.length) + 1} / ${photos.length}`}
          <ChevronRight size={18} aria-hidden />
        </button>
      )}
    </figure>
  );
}
