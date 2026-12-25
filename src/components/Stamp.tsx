import type { CSSProperties } from "react";
import { cityById } from "../../shared/catalog";
import { missionByKey } from "../../shared/missions";
import styles from "./Stamp.module.css";
import { MissionIcon } from "./TopicIcon";

/** The same mission is always tilted the same way, between -8 and +8 degrees. */
export function stampTilt(missionKey: string): number {
  const sum = [...missionKey].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return (sum % 17) - 8;
}

type Props = { cityId: string; missionKey: string; at?: number; tilted?: boolean };

export function Stamp({ cityId, missionKey, at, tilted = true }: Props) {
  const city = cityById(cityId);
  const mission = missionByKey(missionKey);
  if (!city || !mission) return null;
  const date = at ? new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" }) : "";
  const look = { "--stamp": city.color, transform: tilted ? `rotate(${stampTilt(missionKey)}deg)` : undefined } as CSSProperties;

  return (
    <span className={`${styles.stamp} ${styles[city.key]}`} style={look}>
      <MissionIcon mission={missionKey} size={22} />
      <span className={styles.label}>{mission.stamp}</span>
      <span className={styles.place}>{city.stamp}</span>
      {date && <span className={styles.place}>{date}</span>}
    </span>
  );
}
