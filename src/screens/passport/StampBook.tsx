import { MISSIONS, cityById, type CityId } from "../../../shared/catalog";
import { Stamp } from "../../components/Stamp";
import styles from "./StampBook.module.css";

export function StampBook({ cityId, stamps }: { cityId: CityId; stamps: { missionKey: string; at: number }[] }) {
  return (
    <>
      <h2>{`${cityById(cityId)?.name} passport`}</h2>
      <p className="small">{`${stamps.length} of ${MISSIONS.length}`}</p>
      <ul className={styles.grid}>
        {MISSIONS.map((mission) => {
          const stamp = stamps.find((s) => s.missionKey === mission.key);
          return (
            <li key={mission.key} className={styles.cell} aria-label={`${mission.title}: ${stamp ? "stamped" : "missing"}`}>
              <Stamp cityId={cityId} missionKey={mission.key} at={stamp?.at} missing={!stamp} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
