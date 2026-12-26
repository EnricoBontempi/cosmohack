import { ExternalLink, Heart } from "lucide-react";
import type { ReactNode } from "react";
import { euros, KIND_LABELS } from "../../../shared/housing/labels";
import { Button } from "../../components/Button";
import styles from "./HousingCard.module.css";
import type { OfferView } from "./types";

export const placeName = (offer: OfferView) => offer.zone ?? "Milan";
export const cardName = (offer: OfferView) => `${KIND_LABELS[offer.kind]} in ${placeName(offer)}, ${euros(offer.rentCents)} per month`;

export function SourceLink({ offer }: { offer: OfferView }) {
  return (
    <a className={styles.open} href={offer.url} target="_blank" rel="noopener noreferrer">
      {offer.openLabel}
      <ExternalLink size={17} aria-hidden />
    </a>
  );
}

type Props = { offer: OfferView; saved: boolean; onSave: () => Promise<void>; error: string; children?: ReactNode };

export function HousingCard({ offer, saved, onSave, error, children }: Props) {
  const photo = offer.photos[0];
  return (
    <article className={styles.card} aria-label={cardName(offer)}>
      {photo && (
        <figure className={styles.photo}>
          <img src={photo.path} alt={photo.alt} loading="lazy" />
          <figcaption>{photo.credit}</figcaption>
        </figure>
      )}
      <div className={styles.body}>
        {offer.badge && <p className={styles.badge}>{offer.badge}</p>}
        <h2>
          {euros(offer.rentCents)} <span>/ month</span>
        </h2>
        <p>{`${KIND_LABELS[offer.kind]} · ${placeName(offer)}`}</p>
        <p className="muted small">{`From ${offer.sourceName}`}</p>
        {children}
        <div className={styles.actions}>
          <Button variant={saved ? "light" : "primary"} aria-pressed={saved} onClick={onSave}>
            <Heart size={18} aria-hidden fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save"}
          </Button>
          <SourceLink offer={offer} />
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </article>
  );
}
