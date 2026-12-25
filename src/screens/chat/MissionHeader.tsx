import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { CalendarClock, MapPin } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { mapsLink } from "../../../shared/geo";
import { isLive, meetingTime } from "../../../shared/meeting";
import { missionByKey, missionPhoto } from "../../../shared/missions";
import { Button } from "../../components/Button";
import { ConfirmSheet } from "../../components/ConfirmSheet";
import { SAFETY_LINE, SafetyReminder } from "../../components/SafetyReminder";
import { errorText } from "../../lib/errors";
import { useNow } from "../../lib/useNow";
import styles from "./MissionHeader.module.css";

// The places, the camera and the map are heavy: they load when someone opens them.
const PlanSheet = lazy(() => import("../meet/PlanSheet").then((m) => ({ default: m.PlanSheet })));
const MeetSheet = lazy(() => import("../meet/MeetSheet").then((m) => ({ default: m.MeetSheet })));
const LiveSheet = lazy(() => import("../meet/LiveSheet").then((m) => ({ default: m.LiveSheet })));

type Match = NonNullable<FunctionReturnType<typeof api.matches.get>>;
type Mission = NonNullable<Match["mission"]>;
type Panel = "plan" | "meet" | "live" | "cancel" | null;

/** The mission stays pinned on top of the chat: the point is to do it. */
export function MissionHeader({ token, match }: { token: string; match: Match }) {
  const navigate = useNavigate();
  const cancel = useMutation(api.missions.cancel);
  const [panel, setPanel] = useState<Panel>(null);
  const { mission } = match;
  const { nickname: name, simulated } = match.other;

  if (!mission) {
    return (
      <section className={styles.header}>
        <p>{`${match.doneCount > 0 ? "Stamped. What's next?" : `Find something to do with ${name}.`} You both swipe, the first one you both like is your plan.`}</p>
        <Button onClick={() => navigate(`/matches/${match.matchId}/missions`)}>Pick a mission</Button>
      </section>
    );
  }

  const details = missionByKey(mission.missionKey);
  const { missionId, meeting } = mission;
  const { cityId, matchId } = match;
  const close = () => setPanel(null);

  return (
    <section className={styles.header} aria-label="Your mission">
      <div className={styles.mission}>
        <img className={styles.photo} src={missionPhoto(mission.missionKey)} alt="" />
        <div>
          <h2 className={styles.title}>{details?.title}</h2>
          <p className={styles.how}>{details?.how}</p>
        </div>
      </div>
      {meeting ? (
        <Meeting token={token} match={match} mission={mission} meeting={meeting} onOpen={setPanel} />
      ) : (
        <>
          <ol className={styles.steps}>
            <li>Pick a time</li>
            <li>Do it</li>
            <li>Scan the code</li>
          </ol>
          <div className={styles.actions}>
            <Button onClick={() => setPanel("plan")}>Pick a time</Button>
            <Button variant="light" onClick={() => setPanel("meet")}>
              We're together
            </Button>
          </div>
        </>
      )}
      <p className={`small muted ${styles.foot}`}>
        {match.doneCount === 0 && <span>{SAFETY_LINE}</span>}
        <button type="button" onClick={() => setPanel("cancel")}>
          Cancel mission
        </button>
      </p>
      <SafetyReminder token={token} />
      <Suspense>
        {panel === "plan" && <PlanSheet token={token} cityId={cityId} name={name} mission={mission} onClose={close} />}
        {panel === "meet" && <MeetSheet token={token} missionId={missionId} name={name} simulated={simulated} onClose={close} />}
        {panel === "live" && meeting && <LiveSheet {...{ token, matchId, missionId, cityId, name, simulated, meeting }} onClose={close} />}
      </Suspense>
      {panel === "cancel" && (
        <ConfirmSheet
          title="Cancel this mission?"
          body="Your chat stays open."
          confirm="Cancel mission"
          keep="Keep it"
          onConfirm={() => cancel({ token, missionId })}
          onClose={close}
        />
      )}
    </section>
  );
}

type MeetingProps = { token: string; match: Match; mission: Mission; meeting: NonNullable<Mission["meeting"]>; onOpen: (panel: Panel) => void };

/** The appointment: proposed, then agreed, then live. */
function Meeting({ token, match, mission, meeting, onOpen }: MeetingProps) {
  const accept = useMutation(api.missions.acceptMeeting);
  const jump = useMutation(api.demo.jumpToMeeting);
  const now = useNow(15_000);
  const [error, setError] = useState("");
  const { at, place, mine, accepted, version } = meeting;
  const { missionId } = mission;
  const { nickname: name, simulated } = match.other;
  const city = cityById(match.cityId)!;
  // The server moves the time, and this clock may be a few seconds behind.
  const live = accepted && isLive(at, Math.max(now, Date.now()));

  async function attempt(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  const toAnswer = !accepted && !mine;
  const canSkip = accepted && !live && simulated && place.point !== null;

  return (
    <>
      <div className={styles.meeting}>
        <div className={styles.what}>
          <p className={styles.when} role="status">
            <CalendarClock size={18} aria-hidden />
            <span>
              <strong>{meetingTime(at, now, city.timeZone)}</strong>
              {!accepted && ` · ${mine ? `waiting for ${name}` : `${name} suggests`}`}
            </span>
          </p>
          <a className={styles.when} href={mapsLink({ name: place.name, address: place.address ?? undefined }, city.name)} target="_blank" rel="noreferrer">
            <MapPin size={18} aria-hidden />
            <span>{place.name}</span>
          </a>
        </div>
        <Button variant="light" className={styles.change} onClick={() => onOpen("plan")}>
          Change
        </Button>
      </div>
      <div className={styles.actions}>
        {toAnswer && <Button onClick={() => attempt(() => accept({ token, missionId, version }))}>Works for me</Button>}
        {live && <Button onClick={() => onOpen("live")}>{`See ${name} arrive`}</Button>}
        {canSkip && (
          <Button variant="light" onClick={() => attempt(() => jump({ token, missionId }))}>
            Demo: skip to 10 min before
          </Button>
        )}
        <Button variant={toAnswer || live ? "light" : "primary"} onClick={() => onOpen("meet")}>
          We're together
        </Button>
      </div>
      {accepted && !live && at > now && !simulated && <p className="small muted">{`15 minutes before, you can see each other on the map.`}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}
