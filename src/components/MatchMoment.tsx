import { useQuery } from "convex/react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../convex/_generated/api";
import { markSeen, readSeen } from "../lib/seen";
import { useSession } from "../lib/session";
import { Button } from "./Button";
import { FullScreen } from "./FullScreen";
import styles from "./MatchMoment.module.css";
import { FADE_MS, MATCH } from "./motion";

/** Shows each new match once, on both phones: also to whoever said yes first. */
export function MatchMoment() {
  const { token, me } = useSession();
  const matches = useQuery(api.matches.list, token && me ? { token } : "skip");
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const [currentId, setCurrentId] = useState<string | null>(null);

  const current = matches?.find((m) => m.matchId === currentId);
  const fresh = token ? matches?.find((m) => !closed.has(m.matchId) && !readSeen("mylocal.seenMatches", token).has(m.matchId)) : undefined;
  if (!current && fresh) setCurrentId(fresh.matchId);

  useEffect(() => {
    if (token && currentId) markSeen("mylocal.seenMatches", token, currentId);
  }, [token, currentId]);

  if (!current || !me) return null;

  function close() {
    setClosed((old) => new Set(old).add(current!.matchId));
    setCurrentId(null);
  }

  return <Celebration key={current.matchId} matchId={current.matchId} mine={me.photos[0]?.url} theirs={current.other.photoUrl} name={current.other.nickname} onClose={close} />;
}

type Props = { matchId: string; mine?: string; theirs: string | null; name: string; onClose: () => void };

function Celebration({ matchId, mine, theirs, name, onClose }: Props) {
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const seconds = (ms: number) => ms / 1000;
  const fade = (delayMs: number) => ({
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { delay: seconds(reduced ? 0 : delayMs), duration: seconds(FADE_MS) },
  });

  useEffect(() => {
    const timer = setTimeout(() => navigator.vibrate?.([...MATCH.vibrate]), MATCH.inMs);
    return () => clearTimeout(timer);
  }, []);

  // The two halves rush in, crash, squash and bounce back.
  const total = MATCH.inMs + MATCH.squashMs + MATCH.settleMs;
  const half = (side: -1 | 1) =>
    reduced
      ? fade(0)
      : {
          initial: { x: `${side * 130}%`, rotate: side * MATCH.tilt, scale: 1 },
          animate: { x: [`${side * 130}%`, "0%", "0%", "0%"], rotate: side * MATCH.tilt, scale: [1, 1, MATCH.squash, 1] },
          transition: {
            duration: seconds(total),
            times: [0, MATCH.inMs / total, (MATCH.inMs + MATCH.squashMs) / total, 1],
            ease: ["easeIn", "linear", "backOut"] as ("easeIn" | "linear" | "backOut")[],
          },
        };

  return (
    <FullScreen label="You picked each other." onClose={onClose}>
      <div className={styles.moment}>
        {!reduced && (
          <motion.div
            className={styles.flash}
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ delay: seconds(MATCH.inMs), duration: seconds(MATCH.flashMs) }}
          />
        )}
        <div className={styles.ticket}>
          <motion.img className={styles.half} src={mine} alt="" {...half(-1)} />
          <motion.img className={styles.half} src={theirs ?? undefined} alt="" {...half(1)} />
        </div>
        <motion.h2
          aria-live="polite"
          className={styles.title}
          {...(reduced
            ? fade(0)
            : {
                initial: { opacity: 0, scale: MATCH.textScale, rotate: MATCH.textTilt },
                animate: { opacity: 1, scale: 1, rotate: MATCH.textTilt },
                transition: { delay: seconds(MATCH.textDelayMs), duration: seconds(MATCH.textMs) },
              })}
        >
          You picked each other.
        </motion.h2>
        <motion.div className={styles.next} {...fade(MATCH.buttonsDelayMs)}>
          <p className={styles.nextTitle}>Now find something to do together</p>
          <p>{`You and ${name} each swipe the same missions. The first one you both like is your plan.`}</p>
        </motion.div>
        <motion.div className={styles.buttons} {...fade(MATCH.buttonsDelayMs)}>
          <Button
            onClick={() => {
              onClose();
              navigate(`/matches/${matchId}/missions`);
            }}
          >
            Pick a mission
          </Button>
          <Button variant="light" onClick={onClose}>
            Keep swiping
          </Button>
        </motion.div>
      </div>
    </FullScreen>
  );
}
