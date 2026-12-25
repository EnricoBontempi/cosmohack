import { useState } from "react";
import { useNavigate } from "react-router";
import { cityById, type CityId } from "../../../shared/catalog";
import { missionByKey, missionPhoto, missionsIn, type Mission } from "../../../shared/missions";
import { Button } from "../../components/Button";
import { MissionFacts } from "../../components/MissionCard";
import { Sheet } from "../../components/Sheet";
import { Stamp } from "../../components/Stamp";
import styles from "./StampBook.module.css";

type Props = { cityId: CityId; stamps: { missionKey: string; at: number }[] };

/** The stamps you have, then what is still to do: first what only exists in this city. */
export function StampBook({ cityId, stamps }: Props) {
  const navigate = useNavigate();
  const [openKey, setOpenKey] = useState("");
  const open = missionByKey(openKey);
  const city = cityById(cityId)!.name;
  const missing = missionsIn(cityId).filter((mission) => !stamps.some((stamp) => stamp.missionKey === mission.key));

  return (
    <>
      {stamps.length > 0 ? (
        <ul className={styles.stamps}>
          {stamps.map(({ missionKey, at }) => (
            <li key={missionKey} aria-label={`${missionByKey(missionKey)?.title}: stamped`}>
              <Stamp cityId={cityId} missionKey={missionKey} at={at} />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.first}>Your first stamp goes here. Do a mission with someone to get it.</p>
      )}
      <ToDo title={`Only in ${city}`} missions={missing.filter((m) => m.city)} onOpen={setOpenKey} />
      <ToDo title="Still to do" missions={missing.filter((m) => !m.city)} onOpen={setOpenKey} />
      {open && (
        <Sheet title={open.title} onClose={() => setOpenKey("")}>
          <img className={styles.big} src={missionPhoto(open.key)} alt="" />
          <p>{open.how}</p>
          <MissionFacts time={open.time} cost={open.cost} />
          <Button onClick={() => navigate(`/discover?for=${open.topic}`)}>Find someone for this</Button>
        </Sheet>
      )}
    </>
  );
}

function ToDo({ title, missions, onOpen }: { title: string; missions: Mission[]; onOpen: (key: string) => void }) {
  if (missions.length === 0) return null;
  return (
    <>
      <h2>{title}</h2>
      <ul className={styles.grid}>
        {missions.map((mission) => (
          <li key={mission.key}>
            <button type="button" className={styles.tile} aria-label={`${mission.title}: missing`} onClick={() => onOpen(mission.key)}>
              <img src={missionPhoto(mission.key)} alt="" loading="lazy" />
              <span className={styles.name}>{mission.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
