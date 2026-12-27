import type { ReactNode } from "react";
import { Link } from "react-router";
import { knownSubtotal } from "../../../shared/housing/costs";
import { euros } from "../../../shared/housing/labels";
import type { Destination } from "../../../shared/housing/points";
import { Distances } from "./Distances";
import { Conditions, homeName, homePath, homeTitle } from "./facts";
import styles from "./HousingCard.module.css";
import { Photos } from "./Photos";
import { SaveButton } from "./SaveButton";
import { SourceLink } from "./SourceLink";
import type { OfferView } from "./types";

type Props = {
  offer: OfferView;
  destinations: Destination[];
  saved: boolean;
  onSave: () => Promise<void>;
  error: string;
  /** Where Back leads from the page of this home. */
  back: string;
  /** Only the first cards of a list ask for their picture right away. */
  eager?: boolean;
  /** The same home on other sources. */
  others: OfferView[];
  children?: ReactNode;
};

/** What decides whether a home is worth a look. The rest is on its own page. */
export function HousingCard({ offer, destinations, saved, onSave, error, back, eager = false, others, children }: Props) {
  const subtotal = knownSubtotal(offer.rentCents, offer.costs);
  return (
    <article className={styles.card} aria-label={homeName(offer)}>
      <Photos key={`${offer.source}:${offer.externalId}`} photos={offer.photos} eager={eager}>
        {offer.badge && <p className={styles.badge}>{offer.badge}</p>}
        <SaveButton saved={saved} onSave={onSave} />
      </Photos>
      <div className={styles.body}>
        <p className={styles.price}>
          <strong>{euros(offer.rentCents)}</strong> rent / month
          {subtotal !== null && <span>{`${euros(subtotal)} with known costs`}</span>}
        </p>
        <h2>
          <Link to={homePath(offer)} state={{ back }}>
            {homeTitle(offer)}
          </Link>
        </h2>
        <Conditions offer={offer} />
        <Distances position={offer.position} destinations={destinations} />
        {error && <p className="error" role="alert">{error}</p>}
        {children}
        <div className={styles.foot}>
          <p>
            {`From ${offer.sourceName}`}
            {others.length > 0 && <span>{`Also listed by ${others.length === 1 ? others[0].sourceName : `${others.length} sources`}`}</span>}
          </p>
          <SourceLink offer={offer} />
        </div>
      </div>
    </article>
  );
}
