import { ChevronLeft, ChevronRight, ImageOff, X } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Photo } from "./Photo";
import styles from "./Photos.module.css";
import type { OfferView } from "./types";

type StripProps = {
  photos: OfferView["photos"];
  eager: boolean;
  start?: number;
  whole?: boolean;
  onOpen?: (index: number) => void;
  children?: ReactNode;
};

/** Pictures side by side, moved with a finger, the arrows or the keyboard. The next one is asked for once somebody shows interest. */
function Strip({ photos, eager, start = 0, whole, onOpen, children }: StripProps) {
  const strip = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(start);
  const [wanted, setWanted] = useState(start + (whole ? 1 : 0));

  useLayoutEffect(() => {
    strip.current!.scrollLeft = start * strip.current!.clientWidth;
  }, [start]);

  const want = (last: number) => setWanted((old) => Math.max(old, last));

  function show(next: number) {
    if (next < 0 || next >= photos.length) return;
    want(next + 1);
    strip.current!.scrollTo({ left: next * strip.current!.clientWidth, behavior: reduced ? "auto" : "smooth" });
  }

  function follow() {
    const { scrollLeft, clientWidth } = strip.current!;
    const now = Math.round(scrollLeft / clientWidth);
    if (now === index || now < 0 || now >= photos.length) return;
    setIndex(now);
    want(now + 1);
  }

  function keys(event: KeyboardEvent) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    show(index + (event.key === "ArrowRight" ? 1 : -1));
  }

  return (
    <div className={styles.gallery} onKeyDown={keys} onPointerEnter={() => want(index + 1)} onTouchStart={() => want(index + 1)}>
      <div ref={strip} className={styles.strip} onScroll={follow}>
        {photos.map((photo, position) => {
          const picture = position <= wanted && <Photo photo={photo} eager={eager} whole={whole} />;
          // Only the picture on show can be reached: the others are off to the side.
          return onOpen ? (
            <button key={photo.path} type="button" className={styles.slide} aria-label={`Open photo ${position + 1} of ${photos.length}`} inert={position !== index} onClick={() => onOpen(position)}>
              {picture}
            </button>
          ) : (
            <div key={photo.path} className={styles.slide} aria-hidden={position !== index}>
              {picture}
            </div>
          );
        })}
      </div>
      <p className={styles.credit}>{photos[index].credit}</p>
      {photos.length > 1 && (
        <>
          <span className={styles.count} aria-live="polite">{`${index + 1} / ${photos.length}`}</span>
          <button type="button" className={`${styles.arrow} ${styles.previous}`} aria-label="Previous photo" aria-disabled={index === 0} onClick={() => show(index - 1)}>
            <ChevronLeft size={21} aria-hidden />
          </button>
          <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label="Next photo" aria-disabled={index === photos.length - 1} onClick={() => show(index + 1)}>
            <ChevronRight size={21} aria-hidden />
          </button>
        </>
      )}
      {children}
    </div>
  );
}

/** The gallery of one home. A tap shows the picture whole, on the full screen. */
export function Photos({ photos, eager, children }: { photos: OfferView["photos"]; eager: boolean; children?: ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className={styles.photos}>
      {photos.length > 0 ? (
        <Strip photos={photos} eager={eager} onOpen={setOpen} />
      ) : (
        <p className={styles.none}>
          <ImageOff size={26} aria-hidden />
          Photo unavailable
        </p>
      )}
      {children}
      {open !== null && <Viewer photos={photos} start={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Viewer({ photos, start, onClose }: { photos: OfferView["photos"]; start: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  // The strip goes to its first picture when it appears, and a closed dialog has no width to measure.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    setReady(true);
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.viewer}
      aria-label="Photos"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {ready && (
        <Strip photos={photos} eager start={start} whole>
          <button type="button" className={styles.close} aria-label="Close" autoFocus onClick={onClose}>
            <X aria-hidden />
          </button>
        </Strip>
      )}
    </dialog>
  );
}
