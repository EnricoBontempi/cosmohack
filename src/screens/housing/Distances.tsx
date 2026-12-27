import { MapPin } from "lucide-react";
import { distanceText } from "../../../shared/housing/distance";
import type { Destination } from "../../../shared/housing/points";
import styles from "./Distances.module.css";
import type { OfferView } from "./types";

export function Distances({ position, destinations }: { position: OfferView["position"]; destinations: Destination[] }) {
  if (destinations.length === 0) return null;
  return (
    <ul className={styles.list} aria-label="Distances">
      {destinations.map((destination) => (
        <li key={destination.id}>
          <MapPin size={15} aria-hidden />
          <span>
            <strong>{destination.name}</strong>
            {` · ${distanceText(position, destination)}`}
          </span>
        </li>
      ))}
    </ul>
  );
}
