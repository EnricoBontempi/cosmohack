import { useMutation, useQuery } from "convex/react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { COMPLIMENTS } from "../../shared/catalog";
import { passportLine } from "../../shared/format";
import { errorText } from "../lib/errors";
import { markSeen, readSeen } from "../lib/seen";
import { useSession } from "../lib/session";
import { Button } from "./Button";
import { Chip } from "./Chip";
import { MissionPhoto } from "./MissionPhoto";
import { FullScreen } from "./FullScreen";
import { FADE_MS, STAMP } from "./motion";
import { Stamp, stampTilt } from "./Stamp";
import styles from "./StampMoment.module.css";

type Current = { matchId: Id<"matches">; missionId: string };

/** Shows each finished mission once, on both phones. */
export function StampMoment() {
  const { token, me } = useSession();
  const matches = useQuery(api.matches.list, token && me ? { token } : "skip");
  const [current, setCurrent] = useState<Current | null>(null);

  const fresh = token ? matches?.find((m) => m.lastDone && !readSeen("mylocal.seenStamps", token).has(m.lastDone.missionId)) : undefined;
  if (!current && fresh?.lastDone) setCurrent({ matchId: fresh.matchId, missionId: fresh.lastDone.missionId });

  useEffect(() => {
    if (token && current) markSeen("mylocal.seenStamps", token, current.missionId);
  }, [token, current]);

  if (!current || !token) return null;
  return <Celebration key={current.missionId} token={token} matchId={current.matchId} onClose={() => setCurrent(null)} />;
}

function Celebration({ token, matchId, onClose }: { token: string; matchId: Id<"matches">; onClose: () => void }) {
  const match = useQuery(api.matches.get, { token, matchId });
  const passport = useQuery(api.passport.get, match ? { token, cityId: match.cityId } : "skip");
  if (!match?.lastDone) return null;
  const { missionKey } = match.lastDone;

  return (
    <FullScreen label="Stamped!" onClose={onClose}>
      <Stamped cityId={match.cityId} missionKey={missionKey} at={match.lastDone.at} matchId={matchId} onClose={onClose}>
        {match.myRole === "new" && !match.lastDone.compliment && <Compliment token={token} missionId={match.lastDone.missionId} />}
        <MissionPhoto token={token} missionId={match.lastDone.missionId} photo={match.lastDone.photo} />
        {passport?.role === "local" && (
          <p className={styles.line}>
            {passportLine(passport.guidedCount)}
            <br />
            <strong>{passport.level}</strong>
          </p>
        )}
      </Stamped>
    </FullScreen>
  );
}

/** Words, not scores: one ready-made thank you, or none. */
function Compliment({ token, missionId }: { token: string; missionId: Id<"missions"> }) {
  const give = useMutation(api.missions.compliment);
  const [skipped, setSkipped] = useState(false);
  const [error, setError] = useState("");
  if (skipped) return null;

  async function choose(kind: string) {
    try {
      await give({ token, missionId, kind });
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <div className={styles.compliment} role="group" aria-label="Leave one compliment?">
      <p className={styles.question}>
        Leave one compliment?
        <Button variant="link" onClick={() => setSkipped(true)}>
          Skip
        </Button>
      </p>
      <div className={styles.kinds}>
        {COMPLIMENTS.map((compliment) => (
          <Chip key={compliment.key} selected={false} onClick={() => choose(compliment.key)}>
            {compliment.label}
          </Chip>
        ))}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

type StampedProps = { cityId: string; missionKey: string; at: number; matchId: string; onClose: () => void; children: ReactNode };

function Stamped({ cityId, missionKey, at, matchId, onClose, children }: StampedProps) {
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const [page, animate] = useAnimate<HTMLDivElement>();
  const tilt = stampTilt(missionKey);
  const hit = STAMP.inMs + STAMP.settleMs;

  // The blow: the page shakes and the phone buzzes when the stamp lands.
  useEffect(() => {
    const timer = setTimeout(() => {
      navigator.vibrate?.(STAMP.vibrate);
      if (!reduced) void animate(page.current, { x: [...STAMP.shake] }, { duration: STAMP.shakeMs / 1000 });
    }, STAMP.inMs);
    return () => clearTimeout(timer);
  }, [animate, page, reduced]);

  const go = (path: string) => () => {
    onClose();
    navigate(path);
  };

  return (
    <div ref={page} className={styles.moment}>
      <motion.div
        className={styles.stamp}
        initial={reduced ? { opacity: 0, rotate: tilt } : { opacity: 0, scale: STAMP.fromScale, rotate: tilt + STAMP.extraRotate }}
        animate={reduced ? { opacity: 1, rotate: tilt } : { opacity: 1, scale: [STAMP.fromScale, 1, STAMP.settleScale, 1], rotate: tilt }}
        transition={
          reduced
            ? { duration: FADE_MS / 1000 }
            : { duration: hit / 1000, ease: "easeIn", scale: { duration: hit / 1000, times: [0, STAMP.inMs / hit, 0.6, 1] } }
        }
      >
        <Stamp cityId={cityId} missionKey={missionKey} at={at} tilted={false} />
      </motion.div>
      <motion.div
        className={styles.after}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : STAMP.textDelayMs / 1000, duration: FADE_MS / 1000 }}
      >
        <h2 className={styles.title} aria-live="polite">Stamped!</h2>
        {children}
        <Button onClick={go(`/matches/${matchId}/missions`)}>Another one?</Button>
        <Button variant="light" onClick={go("/passport")}>
          See passport
        </Button>
      </motion.div>
    </div>
  );
}
