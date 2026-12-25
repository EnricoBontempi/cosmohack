import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { cityById, type CityId } from "../../../shared/catalog";
import { distance, walkMinutes, type Point } from "../../../shared/geo";
import { cityClock, liveWindow, meetingTime } from "../../../shared/meeting";
import { Button } from "../../components/Button";
import { CityMap, type Pin } from "../../components/CityMap";
import { Sheet } from "../../components/Sheet";
import { useNow } from "../../lib/useNow";
import styles from "./Meet.module.css";
import { useShareLocation } from "./useShareLocation";

const HERE_METRES = 60;
const STALE_MS = 60_000;

type Props = {
  token: string;
  matchId: Id<"matches">;
  missionId: Id<"missions">;
  cityId: CityId;
  name: string;
  simulated: boolean;
  meeting: { at: number; place: { name: string; point: Point | null } };
  onClose: () => void;
};

/** Like waiting for a taxi, but it's a person, and both choose whether to be on the map. */
export function LiveSheet({ token, matchId, missionId, cityId, name, simulated, meeting, onClose }: Props) {
  const live = useQuery(api.live.get, { token, matchId });
  const share = useMutation(api.live.share);
  const stop = useMutation(api.live.stop);
  const [sharing, setSharing] = useState(false);
  const problem = useShareLocation(sharing, (point) => share({ token, missionId, ...point }), () => stop({ token, missionId }));
  const now = useNow(5000);
  const { timeZone } = cityById(cityId)!;
  const { point, name: placeName } = meeting.place;
  const theirs = live?.theirs ?? null;
  const mine = live?.mine ?? null;
  const target = point ?? mine;

  const pins: Pin[] = [];
  if (point) pins.push({ key: "place", kind: "place", point, label: placeName });
  if (mine) pins.push({ key: "me", kind: "me", point: mine, label: "You" });
  if (theirs) pins.push({ key: "them", kind: "them", point: theirs, label: name });

  function status(): string {
    if (!theirs) return `${name} isn't on the map yet`;
    if (now - theirs.at > STALE_MS) return `${name} was here ${Math.round((now - theirs.at) / 60_000)} min ago`;
    if (!target) return `${name} is on the way`;
    const metres = distance(theirs, target);
    return metres < HERE_METRES ? `${name} is here` : `${name} is ${walkMinutes(metres)} min away`;
  }

  return (
    <Sheet title={meetingTime(meeting.at, now, timeZone)} onClose={onClose}>
      <p className={styles.eta} role="status">{status()}</p>
      <div className={styles.map}>
        <CityMap cityId={cityId} pins={pins} />
      </div>
      {simulated ? (
        <p className={styles.simulated}>{`Simulated: ${name} is a demo character and this walk is made up. Your own location is not used.`}</p>
      ) : (
        <>
          <Button variant={sharing ? "light" : "primary"} onClick={() => setSharing(!sharing)}>
            {sharing ? "Stop sharing" : "Share where I am"}
          </Button>
          <p className="small muted">
            {`Only ${name} sees it, only while this map is open, and never after ${cityClock(liveWindow(meeting.at).to, timeZone).time}. We keep your last position and then delete it.`}
          </p>
          {problem && <p className="error" role="alert">{problem}</p>}
        </>
      )}
    </Sheet>
  );
}
