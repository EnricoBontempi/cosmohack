import { CalendarDays, MapPin, Users } from "lucide-react";
import { useState } from "react";
import { cityById } from "../../../shared/catalog";
import { meetingTime } from "../../../shared/meeting";
import { spotsLeft } from "../../../shared/plans/texts";
import styles from "./PlanCard.module.css";

export type CardData = {
  title: string;
  photoUrl: string;
  cityId: string;
  placeName: string;
  startsAt: number;
  capacity: number;
  memberCount: number;
  joined: boolean;
};

/** One plan, one screen: the photo and only what helps to choose. The feed and the preview show the same. */
export function PlanCard({ plan, now, first = false }: { plan: CardData; now: number; first?: boolean }) {
  const [broken, setBroken] = useState("");
  const full = plan.memberCount >= plan.capacity;
  const badge = plan.joined ? "You're going" : full ? "Full" : null;
  return (
    <div className={styles.card}>
      {broken !== plan.photoUrl && (
        <img src={plan.photoUrl} alt="" fetchPriority={first ? "high" : "auto"} loading={first ? "eager" : "lazy"} onError={() => setBroken(plan.photoUrl)} />
      )}
      <div className={styles.text}>
        {badge && <p className={styles.badge}>{badge}</p>}
        <h2>{plan.title}</h2>
        <p className={styles.line}>
          <Users size={17} aria-hidden />
          {`${plan.capacity} people · ${spotsLeft(plan.capacity, plan.memberCount)}`}
        </p>
        <p className={styles.line}>
          <CalendarDays size={17} aria-hidden />
          {meetingTime(plan.startsAt, now, cityById(plan.cityId)!.timeZone)}
        </p>
        <p className={styles.line}>
          <MapPin size={17} aria-hidden />
          <span>{plan.placeName}</span>
        </p>
      </div>
    </div>
  );
}
