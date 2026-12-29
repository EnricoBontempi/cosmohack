import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { Link } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { cityById, topicLabel } from "../../../shared/catalog";
import { flag } from "../../../shared/format";
import { removePerson } from "../../../shared/plans/texts";
import { Button } from "../../components/Button";
import { ConfirmSheet } from "../../components/ConfirmSheet";
import { SafetySheet } from "../../components/SafetySheet";
import { Sheet } from "../../components/Sheet";
import { StudentBadge } from "../../components/StudentBadge";
import { TopicIcon } from "../../components/TopicIcon";
import { countryName, languageName } from "../../lib/names";
import styles from "../discover/PersonSheet.module.css";

type Props = {
  token: string;
  planId: string;
  profileId: Id<"profiles">;
  name: string;
  mine: boolean;
  /** Set for the organiser, while the plan can still change. */
  removeFrom?: Id<"plans">;
  onClose: () => void;
};

/** Who somebody of the group is. Nothing of the matching: no prompts, compliments or yes and no. */
export function PlanPerson({ token, planId, profileId, name, mine, removeFrom, onClose }: Props) {
  const person = useQuery(api.plans.person, { token, planId, profileId });
  const remove = useMutation(api.plans.remove);
  const [step, setStep] = useState<"profile" | "safety" | "remove">("profile");

  if (step === "safety") return <SafetySheet key="safety" token={token} profileId={profileId} name={name} onDone={onClose} onClose={onClose} />;
  if (step === "remove" && removeFrom) {
    return (
      <ConfirmSheet
        key="remove"
        title={`Remove ${name}`}
        body={removePerson(name)}
        confirm="Remove"
        keep="Cancel"
        onConfirm={() => remove({ token, planId: removeFrom, profileId })}
        onClose={onClose}
      />
    );
  }

  const city = person && cityById(person.cityId)!.name;
  return (
    <Sheet key="profile" title={name} onClose={onClose}>
      {person === undefined && <div className={`skeleton ${styles.photo}`} aria-busy="true" />}
      {person === null && <p>This isn't here anymore.</p>}
      {person && (
        <>
          <p className={styles.from}>{`From ${person.homeCity}, ${countryName(person.homeCountry)} ${flag(person.homeCountry)}`}</p>
          <div className={styles.tags}>
            <p className={styles.level}>{person.role === "local" ? "Local" : `New in ${city}`}</p>
            {person.studentBadge && <StudentBadge />}
            {person.simulated && <p className={styles.tag}>Simulated person</p>}
          </div>
          {person.photoUrls.map((url, index) => (
            <img key={url} className={styles.photo} src={url} alt={`Photo ${index + 1} of ${person.nickname}`} />
          ))}
          <dl className={styles.facts}>
            {person.homeUniversity && (
              <>
                <dt>Home university</dt>
                <dd>{person.homeUniversity}</dd>
              </>
            )}
            <dt>{`In ${city}`}</dt>
            <dd>{person.university}</dd>
            <dt>Speaks</dt>
            <dd>{person.languages.map(languageName).join(", ")}</dd>
          </dl>
          <h3>Interests</h3>
          <ul className={styles.tags} aria-label="Interests">
            {person.topics.map((topic) => (
              <li key={topic} className={styles.tag}>
                <TopicIcon topic={topic} />
                {topicLabel(topic)}
              </li>
            ))}
          </ul>
          {mine ? (
            <Link to="/profile">Edit your profile</Link>
          ) : (
            <>
              {removeFrom && (
                <Button variant="light" onClick={() => setStep("remove")}>
                  Remove from plan
                </Button>
              )}
              <Button variant="link" onClick={() => setStep("safety")}>
                Block or report
              </Button>
            </>
          )}
        </>
      )}
    </Sheet>
  );
}
