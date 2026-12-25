import { useMutation, useQuery } from "convex/react";
import { Check, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { missionPhoto } from "../../../shared/missions";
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
  const { token, me } = useSession();
  const navigate = useNavigate();
  const matchId = useParams().matchId as Id<"matches">;
  const match = useQuery(api.matches.get, token ? { token, matchId } : "skip");
  const vote = useMutation(api.matches.vote);
  const answer = useMutation(api.matches.answerProposal);
  const stack = useRef<SwipeHandle>(null);
  const [saidYes, setSaidYes] = useState(false);
  const [error, setError] = useState("");
  const round = match?.round;
  // A new round starts after each mission, so the local deck must start over too.
  const deck = useDeck(round?.cards ?? [], (key) => key, `${matchId}:${match?.doneCount}:${match?.mission?.missionId ?? ""}`);

  // Preload the next two photos, so a swipe never shows an empty frame.
  const upcoming = deck.upcoming.join(" ");
  useEffect(() => {
    for (const key of upcoming.split(" ").filter(Boolean)) new Image().src = missionPhoto(key);
  }, [upcoming]);

  /** "Things moved" needs no message: the screen already shows the new state. */
  function report(failure: unknown) {
    if (errorCode(failure) !== "STALE") setError(errorText(failure));
  }

  async function decide(missionKey: string, yes: boolean) {
    setError("");
    setSaidYes(yes);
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

  const name = match?.other.nickname ?? "";
  const item = (key: string) => ({ id: key, node: <MissionCard missionKey={key} /> });
  const faces = <Faces mine={me?.photos[0]?.url} theirs={match?.other.photoUrl ?? undefined} />;

  function content() {
    if (match === undefined) return <div className={`skeleton ${styles.still}`} aria-busy="true" />;
    if (match === null) {
      return (
        <Note title="This isn't here anymore.">
          <Button onClick={() => navigate("/matches")}>Go to your matches</Button>
        </Note>
      );
    }
    if (match.mission) {
      return (
        <>
          <div className={styles.still}>
            <MissionCard missionKey={match.mission.missionKey}>
              <Locked />
            </MissionCard>
          </div>
          <div className={styles.next}>
            <h2>{`You and ${name} both said yes`}</h2>
            <p>Pick a time and place in the chat and go do it. When you meet, one scans the other's code and you both get the stamp.</p>
          </div>
          <Button onClick={() => navigate(`/matches/${matchId}`)}>Open chat</Button>
          <SafetyReminder token={token!} />
        </>
      );
    }
    if (!round) return null;
    if (round.phase === "empty") {
      return (
        <Note title="You did them all. Now you're just friends." faces={faces}>
          <Button onClick={() => navigate(`/matches/${matchId}`)}>Open chat</Button>
        </Note>
      );
    }
    if (round.phase === "yourLimit") {
      return (
        <Note title="You both said yes to this one." faces={faces}>
          <p>You already have three plans open. Finish or cancel one and this starts by itself.</p>
          <Button onClick={() => navigate("/matches")}>Go to your matches</Button>
        </Note>
      );
    }
    if (round.phase === "proposal" && round.key) {
      const key = round.key;
      return (
        <>
          <Explain faces={faces}>You didn't like the same one. How about this?</Explain>
          <div className={styles.still}>
            <MissionCard missionKey={key} />
          </div>
          {round.iAccepted && <p className={styles.waiting} role="status">{`You're in. Waiting for ${name}`}</p>}
          <div className={styles.actions}>
            <Button variant="light" onClick={() => answerProposal(key, false)}>
              Something else
            </Button>
            {!round.iAccepted && <Button onClick={() => answerProposal(key, true)}>I'm in</Button>}
          </div>
        </>
      );
    }
    if (!deck.top) {
      // Also covers the instant between my last swipe and the server's answer.
      return (
        <Note title={`Waiting for ${name}`} faces={faces}>
          <p>{`You've swiped them all. When ${name} likes one of yours, it becomes your plan and shows up in Matches.`}</p>
          <Button variant="light" onClick={() => navigate("/discover")}>
            Keep meeting people
          </Button>
        </Note>
      );
    }
    return (
      <>
        <Explain faces={faces}>
          {saidYes ? (
            <>
              <strong>Saved.</strong> {`If ${name} likes it too, it's your plan.`}
            </>
          ) : (
            <>
              {`You and ${name} swipe the same cards. `}
              <strong>The first one you both like is your plan.</strong>
            </>
          )}
        </Explain>
        <div className={styles.progress} role="img" aria-label={`${round.voted} of ${round.total}`}>
          {Array.from({ length: round.total }, (_, index) => (
            <span key={index} className={index < round.voted ? styles.past : index === round.voted ? styles.now : styles.todo} />
          ))}
        </div>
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
            <X size={20} aria-hidden />
            Nah
          </Button>
          <Button onClick={() => stack.current?.swipe("yes")}>
            <Check size={20} aria-hidden />
            I'm in
          </Button>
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

function Faces({ mine, theirs }: { mine?: string; theirs?: string }) {
  return (
    <span className={styles.faces} aria-hidden>
      {[mine, theirs].map((url, index) => (url ? <img key={index} src={url} alt="" /> : <span key={index} />))}
    </span>
  );
}

/** How it works, always in sight while you swipe. */
function Explain({ faces, children }: { faces: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.explain}>
      {faces}
      <p role="status">{children}</p>
    </div>
  );
}

function Note({ title, faces, children }: { title: string; faces?: ReactNode; children?: ReactNode }) {
  return (
    <div className={styles.note} role="status">
      {faces}
      <h2>{title}</h2>
      {children}
    </div>
  );
}

/** "It's a plan!" comes down on the card like a stamp. */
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
      It's a plan!
    </motion.p>
  );
}
