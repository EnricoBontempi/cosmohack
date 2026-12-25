import { useMutation, useQuery } from "convex/react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "../../components/Button";
import { MissionCard } from "../../components/MissionCard";
import { SafetyReminder } from "../../components/SafetyReminder";
import { FADE_MS, STAMP } from "../../components/motion";
import { SwipeStack, type SwipeHandle } from "../../components/SwipeStack";
import { TabBar } from "../../components/TabBar";
import { TopBar } from "../../components/TopBar";
import { errorCode, errorText } from "../../lib/errors";
import { useSession } from "../../lib/session";
import { useDeck } from "../../lib/useDeck";
import styles from "./Missions.module.css";

export function Missions() {
  const { token } = useSession();
  const navigate = useNavigate();
  const matchId = useParams().matchId as Id<"matches">;
  const match = useQuery(api.matches.get, token ? { token, matchId } : "skip");
  const vote = useMutation(api.matches.vote);
  const answer = useMutation(api.matches.answerProposal);
  const stack = useRef<SwipeHandle>(null);
  const [error, setError] = useState("");
  const round = match?.round;
  // A new round starts after each mission, so the local deck must start over too.
  const deck = useDeck(round?.cards ?? [], (key) => key, `${matchId}:${match?.doneCount}:${match?.mission?.missionId ?? ""}`);

  /** "Things moved" needs no message: the screen already shows the new state. */
  function report(failure: unknown) {
    if (errorCode(failure) !== "STALE") setError(errorText(failure));
  }

  async function decide(missionKey: string, yes: boolean) {
    setError("");
    deck.decide(missionKey);
    try {
      await vote({ token: token!, matchId, missionKey, yes });
    } catch (failure) {
      if (errorCode(failure) !== "STALE") deck.putBack(missionKey);
      report(failure);
    }
  }

  async function answerProposal(missionKey: string, accept: boolean) {
    setError("");
    try {
      await answer({ token: token!, matchId, missionKey, accept });
    } catch (failure) {
      report(failure);
    }
  }

  const name = match?.other.nickname;
  const item = (key: string) => ({ id: key, node: <MissionCard missionKey={key} /> });

  function content() {
    if (match === undefined) return null;
    if (match === null) return <Note title="This isn't here anymore." />;
    if (match.mission) {
      return (
        <>
          <div className={styles.still}>
            <MissionCard missionKey={match.mission.missionKey}>
              <Locked />
            </MissionCard>
          </div>
          <Button onClick={() => navigate(`/matches/${matchId}`)}>Open chat</Button>
          <SafetyReminder token={token!} />
        </>
      );
    }
    if (!round) return null;
    if (round.phase === "empty") return <Note title="You did them all. Now you're just friends." />;
    if (round.phase === "yourLimit") {
      return (
        <Note title="You both said yes to this one.">
          <p>Finish or cancel a mission and it locks by itself.</p>
          <Link to="/matches">Go to Matches</Link>
        </Note>
      );
    }
    if (round.phase === "proposal" && round.key) {
      const key = round.key;
      return (
        <>
          <p>No match on missions. How about this?</p>
          <div className={styles.still}>
            <MissionCard missionKey={key} />
          </div>
          {round.iAccepted && <p role="status">{`Waiting for ${name}`}</p>}
          <div className={styles.actions}>
            <Button variant="light" onClick={() => answerProposal(key, false)}>
              Change
            </Button>
            {!round.iAccepted && <Button onClick={() => answerProposal(key, true)}>Accept</Button>}
          </div>
        </>
      );
    }
    if (!deck.top) {
      // Also covers the instant between my last swipe and the server's answer.
      return (
        <Note title={`Waiting for ${name}`}>
          <p>You'll see it here when you both like one.</p>
        </Note>
      );
    }
    return (
      <>
        <p className={styles.count}>{`${round.voted} of ${round.total}`}</p>
        <SwipeStack
          ref={stack}
          top={item(deck.top)}
          next={deck.next ? item(deck.next) : undefined}
          yesText="I'M IN"
          noText="NAH"
          onDecide={decide}
          onDragChange={deck.setFrozen}
        />
        <div className={styles.actions}>
          <Button variant="light" onClick={() => stack.current?.swipe("no")}>
            Nah
          </Button>
          <Button onClick={() => stack.current?.swipe("yes")}>I'm in</Button>
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar title={name ? `You and ${name}` : "Missions"} back="/matches" profile={false} />
      <main className={`screen ${styles.missions}`}>
        {content()}
        {error && <p className="error" role="alert">{error}</p>}
      </main>
      <TabBar />
    </>
  );
}

function Note({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={styles.note} role="status">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

/** "Mission locked." comes down on the card like a stamp. */
function Locked() {
  const reduced = useReducedMotion();
  return (
    <motion.p
      className={styles.locked}
      role="status"
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: STAMP.fromScale, rotate: -6 + STAMP.extraRotate }}
      animate={{ opacity: 1, scale: 1, rotate: -6 }}
      transition={{ duration: (reduced ? FADE_MS : STAMP.inMs) / 1000, ease: "easeIn" }}
    >
      Mission locked.
    </motion.p>
  );
}
