import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { missionByKey } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { ConfirmSheet } from "../../components/ConfirmSheet";
import { SAFETY_LINE, SafetyReminder } from "../../components/SafetyReminder";
import { MissionIcon } from "../../components/TopicIcon";
import { errorText } from "../../lib/errors";
import styles from "./MissionHeader.module.css";

type Match = NonNullable<FunctionReturnType<typeof api.matches.get>>;

/** The mission stays pinned on top of the chat: the point is to do it. */
export function MissionHeader({ token, match }: { token: string; match: Match }) {
  const navigate = useNavigate();
  const confirmDone = useMutation(api.missions.confirmDone);
  const cancel = useMutation(api.missions.cancel);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const { mission } = match;

  if (!mission) {
    return (
      <section className={styles.header}>
        <Button onClick={() => navigate(`/matches/${match.matchId}/missions`)}>Pick a mission</Button>
      </section>
    );
  }

  async function done() {
    setError("");
    try {
      await confirmDone({ token, missionId: mission!.missionId });
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <section className={styles.header} aria-label="Your mission">
      <h2 className={styles.title}>
        <MissionIcon mission={mission.missionKey} size={24} />
        {missionByKey(mission.missionKey)?.title}
      </h2>
      <div className={styles.actions}>
        <Button onClick={done} disabled={mission.iConfirmed}>
          Done!
        </Button>
        <Button variant="link" onClick={() => setCancelling(true)}>
          Cancel mission
        </Button>
      </div>
      {match.doneCount === 0 && <p className="small">{SAFETY_LINE}</p>}
      <SafetyReminder token={token} />
      {mission.iConfirmed && <p role="status">{`Waiting for ${match.other.nickname} to confirm`}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {cancelling && (
        <ConfirmSheet
          title="Cancel this mission?"
          body="Your chat stays open."
          confirm="Cancel mission"
          keep="Keep it"
          onConfirm={() => cancel({ token, missionId: mission.missionId })}
          onClose={() => setCancelling(false)}
        />
      )}
    </section>
  );
}
