import { ImageOff } from "lucide-react";
import { useState } from "react";
import styles from "./Photos.module.css";
import type { OfferView } from "./types";

type ListingPhoto = OfferView["photos"][number];
type Props = { photo: ListingPhoto; eager: boolean; whole?: boolean };

/** Shapes the frame can crop without hiding the room. Anything else is shown whole. */
const CROPS = { from: 1.1, to: 1.6 };

/**
 * One picture in a space that is reserved from the start. The source's small copy fills it, blurred, until the real one
 * arrives, and stays behind a picture whose shape doesn't match.
 */
export function Photo({ photo, eager, whole = false }: Props) {
  const [state, setState] = useState<"loading" | "crop" | "whole" | "broken">("loading");
  const broken = state === "broken" || (photo.expiresAt !== undefined && photo.expiresAt <= Date.now());
  if (broken) {
    return (
      <span className={styles.none}>
        <ImageOff size={26} aria-hidden />
        Photo unavailable
      </span>
    );
  }
  const behind = photo.thumb ?? (state === "whole" ? photo.path : undefined);
  return (
    <span className={styles.frame} data-state={whole && state === "crop" ? "whole" : state}>
      {behind && !whole && <img className={styles.behind} src={behind} alt="" fetchPriority="high" loading={eager ? "eager" : "lazy"} referrerPolicy="no-referrer" />}
      <img
        className={styles.photo}
        src={photo.path}
        alt={photo.alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        referrerPolicy="no-referrer"
        onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) => {
          const shape = naturalWidth / naturalHeight;
          setState(shape >= CROPS.from && shape <= CROPS.to ? "crop" : "whole");
        }}
        onError={() => setState("broken")}
      />
    </span>
  );
}
