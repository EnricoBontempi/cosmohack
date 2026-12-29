import { Link } from "react-router";
import { formatPrice, type CurrencyCode } from "../../../shared/market/money";
import type { Category } from "../../../shared/market/options";
import { CATEGORY_ICONS } from "./categoryIcons";
import styles from "./Thumbs.module.css";

type Thumb = {
  listingId: string;
  title: string;
  category: Category;
  price: number | null;
  currency: CurrencyCode;
  status: string;
  photoUrl: string | null;
};

/** Other listings of the same person, small. */
export function Thumbs({ listings, label }: { listings: Thumb[]; label: string }) {
  return (
    <ul className={styles.grid} aria-label={label}>
      {listings.map((listing) => {
        const Icon = CATEGORY_ICONS[listing.category];
        return (
          <li key={listing.listingId}>
            <Link to={`/market/${listing.listingId}`} className={styles.thumb}>
              {listing.photoUrl ? <img src={listing.photoUrl} alt="" loading="lazy" /> : <Icon className={styles.fallback} aria-hidden />}
              <span className={styles.title}>{listing.title}</span>
              <strong>{formatPrice(listing.price, listing.currency)}</strong>
              {listing.status === "reserved" && <span className="small muted">Reserved</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
