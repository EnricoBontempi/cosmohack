import { ExternalLink } from "lucide-react";
import styles from "./HousingCard.module.css";
import type { OfferView } from "./types";

/** The page of this very listing on its source. */
export function SourceLink({ offer }: { offer: OfferView }) {
  return (
    <a className={styles.open} href={offer.url} target="_blank" rel="noopener noreferrer">
      {offer.openLabel}
      <ExternalLink size={17} aria-hidden />
    </a>
  );
}
