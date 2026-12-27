import { Heart, MapPinned } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { dayText } from "../../../shared/housing/costs";
import { euros } from "../../../shared/housing/labels";
import { Button } from "../../components/Button";
import { Sheet, SheetEnd } from "../../components/Sheet";
import { TopBar } from "../../components/TopBar";
import { Costs } from "./Costs";
import { Destinations } from "./Destinations";
import { Distances } from "./Distances";
import { Conditions, homeTitle, placeName } from "./facts";
import styles from "./HomePage.module.css";
import shared from "./Housing.module.css";
import { Photos } from "./Photos";
import { SourceLink } from "./SourceLink";
import type { OfferView } from "./types";
import type { Homes } from "./useHomes";

/** Everything one listing says. The address names the listing, so it can be shared and opened again. */
export function HomePage({ homes }: { homes: Homes }) {
  const { source, externalId } = useParams();
  const { list, saves } = homes;
  const { state } = useLocation() as { state: { back?: string } | null };
  const back = state?.back ?? "/housing";
  const isThis = (offer: OfferView) => offer.source === source && offer.externalId === externalId;
  const group = list?.groups.find(({ offers }) => offers.some(isThis));

  if (!list) {
    return (
      <>
        <TopBar title="" back={back} />
        <main className="screen" aria-busy="true">
          <div className={`skeleton ${shared.loading}`} />
        </main>
      </>
    );
  }
  if (!group) {
    return (
      <>
        <TopBar title="Home" back={back} />
        <main className={`screen ${shared.message}`}>
          <h2>This home isn't listed any more.</h2>
          <p>It may be taken, or its source may not be answering.</p>
          <Link to="/housing" className={shared.headerLink}>
            Browse homes
          </Link>
        </main>
      </>
    );
  }

  const offer = group.offers.find(isThis)!;
  const saved = saves.keys.has(group.groupKey);
  return (
    <>
      <TopBar title={placeName(offer)} back={back} />
      <main className={`screen ${styles.page}`}>
        <div className={styles.photos}>
          <Photos photos={offer.photos} eager />
        </div>
        <div className={styles.facts}>
          <Facts offer={offer} homes={homes} others={group.offers.filter((other) => other !== offer)} back={back} />
        </div>
      </main>
      <footer className={styles.actions}>
        {saves.errorFor(group.groupKey) && <p className="error" role="alert">{saves.errorFor(group.groupKey)}</p>}
        <Button variant={saved ? "light" : "primary"} aria-pressed={saved} onClick={() => saves.set(group.groupKey, !saved)}>
          <Heart size={19} aria-hidden fill={saved ? "currentColor" : "none"} />
          {saved ? "Saved" : "Save"}
        </Button>
        <SourceLink offer={offer} />
      </footer>
    </>
  );
}

function Facts({ offer, homes, others, back }: { offer: OfferView; homes: Homes; others: OfferView[]; back: string }) {
  const [choosing, setChoosing] = useState(false);
  const { position } = offer;
  const [{ destinations }] = homes.store;
  return (
    <>
      <header className={styles.head}>
        {offer.badge && <p className={styles.badge}>{offer.badge}</p>}
        <p className={styles.price}>
          <strong>{euros(offer.rentCents)}</strong> rent / month
        </p>
        <h2>{homeTitle(offer)}</h2>
        <Conditions offer={offer} />
      </header>
      <Costs offer={offer} />
      <section className={styles.block} aria-label="Location">
        <h3>How far it is</h3>
        <Distances position={position} destinations={destinations} />
        {destinations.length === 0 && <p className="small muted">Pick your university or another place to see the distance.</p>}
        <Button variant="light" onClick={() => setChoosing(true)}>
          <MapPinned size={18} aria-hidden />
          {destinations.length === 0 ? "Choose a place" : "Change places"}
        </Button>
        {position && !offer.badge && (
          <a className={styles.map} href={`https://www.google.com/maps/search/?api=1&query=${position.lat},${position.lng}`} target="_blank" rel="noopener noreferrer">
            {position.precision === "precise" ? "Open in Google Maps" : "Open the area in Google Maps"}
          </a>
        )}
        {position?.precision === "approximate" && <p className="small muted">The source gives the area, not the exact address.</p>}
      </section>
      {others.length > 0 && <Others offers={others} back={back} />}
      <section className={styles.block} aria-label="About this listing">
        <h3>{`From ${offer.sourceName}`}</h3>
        <p className="small muted">
          {`Last checked ${dayText(offer.checkedAt)}. ${offer.sourceUpdatedAt === null ? "The source doesn't say when it changed it." : `Source updated ${dayText(offer.sourceUpdatedAt)}.`}`}
        </p>
        <p className="small muted">
          {offer.badge ? "This home is made up, and so are its price and position." : "The listing and its photos belong to the source. Always check the original before you decide or pay."}
        </p>
      </section>
      {choosing && (
        <Sheet title="Your places" onClose={() => setChoosing(false)}>
          <Destinations store={homes.store} />
          <SheetEnd>
            <Button onClick={() => setChoosing(false)}>Done</Button>
          </SheetEnd>
        </Sheet>
      )}
    </>
  );
}

/** The same home on other sources, each with its own price, conditions and link. */
function Others({ offers, back }: { offers: OfferView[]; back: string }) {
  return (
    <section className={styles.block} aria-label="Also listed by">
      <h3>Also listed by</h3>
      <ul className={styles.others}>
        {offers.map((offer) => (
          <li key={`${offer.source}:${offer.externalId}`}>
            <Link to={`/housing/home/${offer.source}/${encodeURIComponent(offer.externalId)}`} state={{ back }} replace>
              {`${offer.sourceName}: ${euros(offer.rentCents)} rent / month`}
            </Link>
            <SourceLink offer={offer} />
          </li>
        ))}
      </ul>
    </section>
  );
}
