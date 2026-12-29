import { useRef, useState, type KeyboardEvent } from "react";
import styles from "./Gallery.module.css";

/** The photos of a listing, one at a time, whole. A finger or the arrow keys move through them. */
export function Gallery({ photos, title }: { photos: { photoId: string; url: string }[]; title: string }) {
  const [shown, setShown] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const current = Math.min(shown, photos.length - 1);

  function onKey(event: KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = Math.min(photos.length - 1, Math.max(0, current + step));
    strip.current!.scrollTo({ left: next * strip.current!.clientWidth });
  }

  return (
    <div className={styles.gallery}>
      <div
        ref={strip}
        className={styles.strip}
        role="group"
        aria-label="Photos"
        tabIndex={0}
        onKeyDown={onKey}
        onScroll={(event) => setShown(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
      >
        {photos.map((photo, index) => (
          <img
            key={photo.photoId}
            src={photo.url}
            alt={`Photo ${index + 1} of ${photos.length}: ${title}`}
            loading={index === 0 ? "eager" : "lazy"}
          />
        ))}
      </div>
      {photos.length > 1 && <p className={styles.count} aria-live="polite">{`${current + 1} of ${photos.length}`}</p>}
    </div>
  );
}
