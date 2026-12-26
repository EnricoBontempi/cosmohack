import { ExternalLink, Heart } from "lucide-react";
import type { ReactNode } from "react";
import { dayText } from "../../../shared/housing/costs";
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

function availability({ availableFrom }: OfferView): string {
  if (availableFrom === null) return "Availability not provided";
  return availableFrom === "now" ? "Available now" : `Available from ${dayText(availableFrom)}`;
}

/** Conditions of the source that can rule a home out, so they stay in sight. */
function Notes({ offer }: { offer: OfferView }) {
  if (offer.notes.length === 0) return null;
  return (
    <ul className={styles.notes} aria-label="Conditions">
      {offer.notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  );
}

function OtherSources({ offers }: { offers: OfferView[] }) {
  return (
    <details className={styles.others}>
      <summary>{`Also listed by ${offers.length === 1 ? offers[0].sourceName : `${offers.length} sources`}`}</summary>
      {offers.map((offer) => (
        <section key={`${offer.source}:${offer.externalId}`} aria-label={offer.sourceName}>
          <Photos photos={offer.photos} eager={false} />
          <p>
            <strong>{`${euros(offer.rentCents)} rent / month`}</strong>
            {` · ${offer.sourceName}`}
          </p>
          <Notes offer={offer} />
          <Costs offer={offer} />
          <SourceLink offer={offer} />
        </section>
      ))}
    </details>
  );
}

type Props = {
  offer: OfferView;
  saved: boolean;
  onSave: () => Promise<void>;
  error: string;
  /** Only the first card of a list asks for its picture right away. */
  eager?: boolean;
  /** The same home on other sources, each with its own price, pictures and link. */
  others?: OfferView[];
  children?: ReactNode;
};

export function HousingCard({ offer, saved, onSave, error, eager = false, others = [], children }: Props) {
  return (
    <article className={styles.card} aria-label={cardName(offer)}>
      <Photos key={`${offer.source}:${offer.externalId}`} photos={offer.photos} eager={eager} />
      <div className={styles.body}>
        {offer.badge && <p className={styles.badge}>{offer.badge}</p>}
        <h2>
          {euros(offer.rentCents)} <span>rent / month</span>
        </h2>
        <p>{`${KIND_LABELS[offer.kind]} · ${placeName(offer)}`}</p>
        <p className="small">{availability(offer)}</p>
        <Notes offer={offer} />
        <p className="muted small">{`From ${offer.sourceName}`}</p>
        <Costs offer={offer} />
        {children}
        {others.length > 0 && <OtherSources offers={others} />}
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
