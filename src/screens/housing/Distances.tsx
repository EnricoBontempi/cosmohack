import { distanceText } from "../../../shared/housing/distance";
import type { Destination } from "../../../shared/housing/points";
import type { OfferView } from "./types";

export function Distances({ position, destinations }: { position: OfferView["position"]; destinations: Destination[] }) {
  if (destinations.length === 0) return <p className="muted small">Choose a destination to see distances.</p>;
  return (
    <ul className="small" aria-label="Distances">
      {destinations.map((destination) => (
        <li key={destination.id}>
          <strong>{destination.name}</strong>
          {` · ${distanceText(position, destination)}`}
        </li>
      ))}
    </ul>
  );
}
