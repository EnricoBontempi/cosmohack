import { CalendarDays, UserRound } from "lucide-react";
import { dayText } from "../../../shared/housing/costs";
import { euros, KIND_LABELS } from "../../../shared/housing/labels";
import styles from "./HousingCard.module.css";
import type { OfferView } from "./types";

export const placeName = (offer: OfferView) => offer.zone ?? "Milan";
export const homeTitle = (offer: OfferView) => `${KIND_LABELS[offer.kind]} in ${placeName(offer)}`;
export const homeName = (offer: OfferView) => `${homeTitle(offer)}, ${euros(offer.rentCents)} per month`;
export const homePath = ({ source, externalId }: OfferView) => `/housing/home/${source}/${encodeURIComponent(externalId)}`;

export function availability({ availableFrom }: OfferView): string {
  if (availableFrom === null) return "Availability not provided";
  return availableFrom === "now" ? "Available now" : `Available from ${dayText(availableFrom)}`;
}

/** When you can have it, and what can rule you out: always in sight. */
export function Conditions({ offer }: { offer: OfferView }) {
  return (
    <ul className={styles.conditions} aria-label="Conditions">
      <li>
        <CalendarDays size={15} aria-hidden />
        {availability(offer)}
      </li>
      {offer.notes.map((note) => (
        <li key={note} className={note.endsWith(" only") ? styles.strict : undefined}>
          {note.endsWith(" only") && <UserRound size={15} aria-hidden />}
          {note}
        </li>
      ))}
    </ul>
  );
}
