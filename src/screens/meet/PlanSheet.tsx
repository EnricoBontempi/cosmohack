import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { cityById, type CityId } from "../../../shared/catalog";
import { placeByKey, placesFor } from "../../../shared/feed";
import { PLACE_NAME_MAX } from "../../../shared/limits";
import { cityClock, cityTime, isPlaceName } from "../../../shared/meeting";
import { Button } from "../../components/Button";
import { Field } from "../../components/Field";
import { Sheet } from "../../components/Sheet";
import { errorText } from "../../lib/errors";
import styles from "./Meet.module.css";

const DAY = 24 * 60 * 60 * 1000;
const ELSEWHERE = "elsewhere";

type Meeting = { at: number; place: { key: string | null; name: string } } | null;
type Props = { token: string; cityId: CityId; name: string; mission: { missionId: Id<"missions">; missionKey: string; endsAt: number; meeting: Meeting }; onClose: () => void };

/** Day, time and place, all in one go. The other person says yes or changes it. */
export function PlanSheet({ token, cityId, name, mission, onClose }: Props) {
  const { meeting, missionKey, missionId, endsAt } = mission;
  const propose = useMutation(api.missions.proposeMeeting);
  const { name: city, timeZone } = cityById(cityId)!;
  const places = placesFor(cityId, missionKey);
  const fitting = places.filter((place) => place.missions.includes(missionKey));
  const others = places.filter((place) => !place.missions.includes(missionKey));

  const [opened] = useState(() => Date.now());
  const [day, setDay] = useState(() => cityClock(meeting?.at ?? opened + DAY, timeZone).day);
  const [time, setTime] = useState(() => (meeting ? cityClock(meeting.at, timeZone).time : "18:00"));
  const [placeKey, setPlaceKey] = useState(meeting ? (meeting.place.key ?? ELSEWHERE) : (places[0]?.key ?? ELSEWHERE));
  const [elsewhere, setElsewhere] = useState(meeting && !meeting.place.key ? meeting.place.name : "");
  const [error, setError] = useState("");
  const place = placeByKey(cityId, placeKey);

  async function suggest() {
    setError("");
    const where = place ? { placeKey } : { placeName: elsewhere };
    try {
      await propose({ token, missionId, at: cityTime(day, time, timeZone), ...where });
      onClose();
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <Sheet title="When and where?" onClose={onClose}>
      <div className={styles.when}>
        <Field label="Day">
          <input type="date" value={day} min={cityClock(opened, timeZone).day} max={cityClock(endsAt, timeZone).day} onChange={(event) => setDay(event.target.value)} />
        </Field>
        <Field label="Time">
          <input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
        </Field>
      </div>
      <Field label="Place">
        <select value={placeKey} onChange={(event) => setPlaceKey(event.target.value)}>
          {fitting.length > 0 && <optgroup label="Good for this mission">{fitting.map(option)}</optgroup>}
          <optgroup label={`More in ${city}`}>{others.map(option)}</optgroup>
          <option value={ELSEWHERE}>Somewhere else</option>
        </select>
      </Field>
      {place ? (
        <p className={`small muted ${styles.address}`}>{place.address}</p>
      ) : (
        <Field label="Where, in a few words">
          <input value={elsewhere} maxLength={PLACE_NAME_MAX} placeholder="Main gate of the campus" onChange={(event) => setElsewhere(event.target.value)} />
        </Field>
      )}
      <p className="small muted">{`${city} time. Pick somewhere public, and check it's open that day.`}</p>
      <Button disabled={!day || !time || (!place && !isPlaceName(elsewhere))} onClick={suggest}>
        {`Suggest it to ${name}`}
      </Button>
      {error && <p className="error" role="alert">{error}</p>}
    </Sheet>
  );
}

const option = ({ key, name }: { key: string; name: string }) => (
  <option key={key} value={key}>
    {name}
  </option>
);
