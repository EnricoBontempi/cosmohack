import { ExternalLink, Heart } from "lucide-react";
import type { ReactNode } from "react";
import { euros, KIND_LABELS } from "../../../shared/housing/labels";
import { Button } from "../../components/Button";
import { Costs } from "./Costs";
import styles from "./HousingCard.module.css";
import { Photos } from "./Photos";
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

type Props = {
  offer: OfferView;
  saved: boolean;
  onSave: () => Promise<void>;
  error: string;
  /** Only the first card of a list asks for its picture right away. */
  eager?: boolean;
  children?: ReactNode;
};

export function HousingCard({ offer, saved, onSave, error, eager = false, children }: Props) {
  return (
    <article className={styles.card} aria-label={cardName(offer)}>
      <Photos key={`${offer.source}:${offer.externalId}`} photos={offer.photos} eager={eager} />
      <div className={styles.body}>
        {offer.badge && <p className={styles.badge}>{offer.badge}</p>}
        <h2>
          {euros(offer.rentCents)} <span>/ month</span>
        </h2>
        <p>{`${KIND_LABELS[offer.kind]} · ${placeName(offer)}`}</p>
        <p className="muted small">{`From ${offer.sourceName}`}</p>
        <Costs offer={offer} />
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
