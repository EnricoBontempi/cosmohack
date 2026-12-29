import { MapPin } from "lucide-react";
import { useState, type SyntheticEvent } from "react";
import { cityById, type CityId } from "../../../shared/catalog";
import { cityClock } from "../../../shared/meeting";
import { formatPrice, type CurrencyCode } from "../../../shared/market/money";
import { categoryLabel, type Category } from "../../../shared/market/options";
import { pickupLine, shortPickupLine } from "../../../shared/market/pickup";
import { Avatar } from "../../components/Avatar";
import { CATEGORY_ICONS } from "./categoryIcons";
import styles from "./ListingCard.module.css";

export type CardData = {
  cityId: CityId;
  title: string;
  category: Category;
  pieces: number;
  price: number | null;
  currency: CurrencyCode;
  zone: string;
  pickupFrom: string;
  pickupTo: string | null;
  status: string;
  photoUrl: string | null;
  seller: { nickname: string; photoUrl: string | null };
  mine: boolean;
};

/** A photo at least this much taller than wide fills the card; any other is shown whole. */
const TALL = 1.2;
/** Past this, "Pick up" is left out so the line stays on one row. */
const PLACE_LINE_MAX = 36;

function placeLine({ zone, pickupFrom, pickupTo, cityId }: CardData, now: number) {
  const today = cityClock(now, cityById(cityId)!.timeZone).day;
  const pickup = { from: pickupFrom, to: pickupTo ?? undefined };
  const full = `${zone} · ${pickupLine(pickup, today)}`;
  return full.length > PLACE_LINE_MAX ? `${zone} · ${shortPickupLine(pickup, today)}` : full;
}

/** One listing, one screen: the photo and only what helps to choose. The feed and the preview show the same. */
export function ListingCard({ listing, now, eager = false }: { listing: CardData; now: number; eager?: boolean }) {
  const [broken, setBroken] = useState<string | null>(null);
  const [tall, setTall] = useState(true);
  const Icon = CATEGORY_ICONS[listing.category];
  const url = listing.photoUrl !== broken ? listing.photoUrl : null;
  const badge = listing.mine ? "Your listing" : listing.status === "reserved" ? "Reserved" : null;
  const shape = (event: SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget;
    setTall(image.naturalHeight >= image.naturalWidth * TALL);
  };

  return (
    <div className={styles.card}>
      {url ? (
        <>
          {!tall && <img className={styles.blur} src={url} alt="" />}
          <img
            className={tall ? styles.cover : styles.whole}
            src={url}
            alt=""
            fetchPriority={eager ? "high" : "auto"}
            loading={eager ? "eager" : "lazy"}
            onLoad={shape}
            onError={() => setBroken(url)}
          />
        </>
      ) : (
        <Icon className={styles.fallback} size={88} aria-hidden />
      )}
      <div className={styles.text}>
        {badge && <p className={styles.badge}>{badge}</p>}
        <p className={styles.kind}>{[categoryLabel(listing.category), listing.pieces > 0 && `Kit · ${listing.pieces} items`].filter(Boolean).join(" · ")}</p>
        <h2>{listing.title}</h2>
        <p className={styles.price}>{formatPrice(listing.price, listing.currency)}</p>
        <p className={styles.line}>
          <MapPin size={17} aria-hidden />
          <span>{placeLine(listing, now)}</span>
        </p>
        <p className={styles.line}>
          <Avatar url={listing.seller.photoUrl} size={28} />
          <span>{`By ${listing.seller.nickname}`}</span>
        </p>
      </div>
    </div>
  );
}
