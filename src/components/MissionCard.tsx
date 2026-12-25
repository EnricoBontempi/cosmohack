import { Clock, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { cityById, topicLabel } from "../../shared/catalog";
import { costLabel } from "../../shared/format";
import { missionByKey, missionPhoto } from "../../shared/missions";
import styles from "./MissionCard.module.css";
import { TopicIcon } from "./TopicIcon";

/** One thing to do together: what, how, how long, how much. `children` is what gets stamped on it. */
export function MissionCard({ missionKey, children }: { missionKey: string; children?: ReactNode }) {
  const mission = missionByKey(missionKey);
  if (!mission) return null;
  return (
    <article className={styles.card} aria-label={mission.title}>
      <img className={styles.photo} src={missionPhoto(mission.key)} alt="" draggable={false} />
      <p className={styles.tags}>
        <span className={styles.topic}>
          <TopicIcon topic={mission.topic} />
          {topicLabel(mission.topic)}
        </span>
        {mission.city && <span className={styles.only}>{`Only in ${cityById(mission.city)?.name}`}</span>}
      </p>
      <div className={styles.info}>
        <h2 className={styles.title}>{mission.title}</h2>
        <p>{mission.how}</p>
        <MissionFacts time={mission.time} cost={mission.cost} />
      </div>
      {children}
    </article>
  );
}

export function MissionFacts({ time, cost }: { time: string; cost: string }) {
  return (
    <p className={styles.facts}>
      <Clock size={16} aria-hidden />
      <span>{`About ${time}`}</span>
      <Wallet size={16} aria-hidden />
      <span>{costLabel(cost)}</span>
    </p>
  );
}
