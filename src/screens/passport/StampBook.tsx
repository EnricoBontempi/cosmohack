import { useState } from "react";
import { useNavigate } from "react-router";
import { MISSIONS, cityById, missionByKey, type CityId } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { Sheet } from "../../components/Sheet";
import { Stamp } from "../../components/Stamp";
import styles from "./StampBook.module.css";

export function StampBook({ cityId, stamps }: { cityId: CityId; stamps: { missionKey: string; at: number }[] }) {
  const navigate = useNavigate();
  const [openKey, setOpenKey] = useState("");
  const open = missionByKey(openKey);

  return (
    <>
      <h2>{`${cityById(cityId)?.name} passport`}</h2>
      <p className="small">{`${stamps.length} of ${MISSIONS.length}`}</p>
      <ul className={styles.grid}>
        {MISSIONS.map((mission) => {
          const stamp = stamps.find((s) => s.missionKey === mission.key);
          return (
            <li key={mission.key} className={styles.cell} aria-label={`${mission.title}: ${stamp ? "stamped" : "missing"}`}>
              {stamp ? (
                <Stamp cityId={cityId} missionKey={mission.key} at={stamp.at} />
              ) : (
                <button type="button" className={styles.missing} aria-label={`${mission.title}: missing`} onClick={() => setOpenKey(mission.key)}>
                  <Stamp cityId={cityId} missionKey={mission.key} missing />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {open && (
        <Sheet title={open.title} onClose={() => setOpenKey("")}>
          <Button onClick={() => navigate(`/discover?for=${open.topic}`)}>Find someone for this</Button>
        </Sheet>
      )}
    </>
  );
}
