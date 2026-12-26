import { useQuery } from "convex/react";
import { Link, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import { euros, KIND_LABELS } from "../../../shared/housing/labels";
import styles from "./Housing.module.css";
import { placeName } from "./HousingCard";

/** Stands in for the page of the listing on the source's own site. Not part of the feed. */
export function Sample({ token }: { token: string }) {
  const { source = "", externalId = "" } = useParams();
  const offer = useQuery(api.housing.sample, { token, source, externalId });

  if (offer === undefined) return <main className="screen" aria-busy="true" />;
  if (!offer) {
    return (
      <main className={`screen ${styles.message}`}>
        <p>This sample listing isn't available.</p>
        <Link to="/housing">Back to Housing</Link>
      </main>
    );
  }
  return (
    <main className={`screen ${styles.sample}`}>
      <p className={styles.sampleNote}>{`${offer.sourceName} · a made-up website. No home here is real.`}</p>
      <h1>{`${KIND_LABELS[offer.kind]} in ${placeName(offer)}`}</h1>
      {offer.photos[0] && <img src={offer.photos[0].path} alt={offer.photos[0].alt} />}
      <dl>
        <dt>Reference</dt>
        <dd>{offer.externalId}</dd>
        <dt>Rent per month</dt>
        <dd>{euros(offer.rentCents)}</dd>
      </dl>
      <Link to="/housing">Back to Housing</Link>
    </main>
  );
}
