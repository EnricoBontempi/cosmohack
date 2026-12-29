import { MapPin, CalendarDays } from "lucide-react";
import type { ReactNode } from "react";
import { cityById, type CityId } from "../../../shared/catalog";
import { cityClock } from "../../../shared/meeting";
import { formatPriceWithCode, type CurrencyCode } from "../../../shared/market/money";
import { categoryLabel, conditionLabel, type Category, type Condition } from "../../../shared/market/options";
import { pickupLine } from "../../../shared/market/pickup";
import { zonePhrase } from "../../../shared/market/zones";
import { useNow } from "../../lib/useNow";
import { Gallery } from "./Gallery";
import styles from "./ListingDetail.module.css";

export type ListingData = {
  cityId: CityId;
  title: string;
  description: string;
  category: Category;
  condition: Condition;
  items: string[];
  price: number | null;
  currency: CurrencyCode;
  zone: string;
  pickupFrom: string;
  pickupTo: string | null;
  photos: { photoId: string; url: string }[];
};

/** The words and photos of a listing: its page and the preview before publishing show the same. */
export function ListingBody({ listing, status, children }: { listing: ListingData; status?: string; children?: ReactNode }) {
  const now = useNow(60_000);
  const city = cityById(listing.cityId)!;
  const today = cityClock(now, city.timeZone).day;
  const place = zonePhrase(listing.zone, city.name);
  return (
    <>
      <Gallery photos={listing.photos} title={listing.title} />
      <div className={styles.body}>
        <h1>{listing.title}</h1>
        <p className={styles.price}>{formatPriceWithCode(listing.price, listing.currency)}</p>
        {status && <p className={styles.status}>{status}</p>}
        <p className={styles.kind}>{`${categoryLabel(listing.category)} · ${conditionLabel(listing.condition)}`}</p>
        {listing.items.length > 0 && (
          <>
            <h2>What's in the kit</h2>
            <ul className={styles.items}>
              {listing.items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </>
        )}
        <p className={styles.description}>{listing.description}</p>
        <p className={styles.fact}>
          <MapPin size={18} aria-hidden />
          {place.charAt(0).toUpperCase() + place.slice(1)}
        </p>
        <p className={styles.fact}>
          <CalendarDays size={18} aria-hidden />
          {pickupLine({ from: listing.pickupFrom, to: listing.pickupTo ?? undefined }, today)}
        </p>
        {children}
      </div>
    </>
  );
}
