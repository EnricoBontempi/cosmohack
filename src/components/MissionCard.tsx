import type { ReactNode } from "react";
import { missionByKey, topicLabel } from "../../shared/catalog";
import styles from "./MissionCard.module.css";
import { MissionIcon, TopicIcon } from "./TopicIcon";

/** A ticket, no photo. `children` is what gets stamped on it. */
export function MissionCard({ missionKey, children }: { missionKey: string; children?: ReactNode }) {
  const mission = missionByKey(missionKey);
  if (!mission) return null;
  return (
    <article className={styles.card} aria-label={mission.title}>
      <div className={styles.ticket}>
        <MissionIcon mission={mission.key} size={72} />
        <h2 className={styles.title}>{mission.title}</h2>
        <p className={styles.topic}>
          <TopicIcon topic={mission.topic} />
          {topicLabel(mission.topic)}
        </p>
      </div>
      {children}
    </article>
  );
}
