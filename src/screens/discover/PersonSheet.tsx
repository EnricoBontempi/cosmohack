import { useQuery } from "convex/react";
import { useState } from "react";
import type { Id } from "../../../convex/_generated/dataModel";
import { api } from "../../../convex/_generated/api";
import { COMPLIMENTS, cityById, topicLabel } from "../../../shared/catalog";
import { guideLine, headline, monthName } from "../../../shared/format";
import { Button } from "../../components/Button";
import { promptStart } from "../../components/PersonCard";
import { SafetySheet } from "../../components/SafetySheet";
import { Sheet } from "../../components/Sheet";
import { StudentBadge } from "../../components/StudentBadge";
import { TopicIcon } from "../../components/TopicIcon";
import { countryName, languageName } from "../../lib/names";
import styles from "./PersonSheet.module.css";

type Props = { token: string; profileId: Id<"profiles">; name: string; onClose: () => void };

export function PersonSheet({ token, profileId, name, onClose }: Props) {
  const person = useQuery(api.discover.profile, { token, profileId });

  const [safety, setSafety] = useState(false);

  if (safety) return <SafetySheet token={token} profileId={profileId} name={name} onDone={onClose} onClose={onClose} />;

  return (
    <Sheet title={name} onClose={onClose}>
      {person === undefined && <div className={`skeleton ${styles.photo}`} aria-busy="true" />}
      {person === null && <p>This isn't here anymore.</p>}
      {person && (
        <>
          <p className={styles.from}>{headline(person)}</p>
          <div className={styles.tags}>
            {person.guidedCount !== null && <p className={styles.level}>{guideLine(person.guidedCount)}</p>}
            {person.studentBadge && <StudentBadge />}
          </div>
          {person.photoUrls.map((url, index) => (
            <img key={url} className={styles.photo} src={url} alt={`Photo ${index + 1} of ${person.nickname}`} />
          ))}
          {person.topCompliments.length > 0 && (
            <ul className={styles.tags} aria-label="Compliments">
              {person.topCompliments.map((kind) => (
                <li key={kind} className={styles.tag}>{COMPLIMENTS.find((c) => c.key === kind)?.label}</li>
              ))}
            </ul>
          )}
          {[person.prompt, person.secondPrompt].map((prompt) => (
            <p key={prompt.key} className={styles.prompt}>
              <span className="small">{promptStart(prompt.key)}</span>
              <br />
              {prompt.text}
            </p>
          ))}
          <h3>{person.role === "local" ? "Can help with" : "Looking for"}</h3>
          <ul className={styles.tags} aria-label={person.role === "local" ? "Offers" : "Looking for"}>
            {person.topics.map((topic) => (
              <li key={topic} className={styles.tag}>
                <TopicIcon topic={topic} />
                {topicLabel(topic)}
              </li>
            ))}
          </ul>
          <dl className={styles.facts}>
            <dt>From</dt>
            <dd>{`${person.homeCity}, ${countryName(person.homeCountry)}`}</dd>
            {person.homeUniversity && (
              <>
                <dt>Home university</dt>
                <dd>{person.homeUniversity}</dd>
              </>
            )}
            <dt>{`In ${cityById(person.cityId)?.name}`}</dt>
            <dd>{person.university}</dd>
            {person.arriveMonth && (
              <>
                <dt>Dates</dt>
                <dd>{person.leaveMonth ? `${monthName(person.arriveMonth)} to ${monthName(person.leaveMonth)}` : `From ${monthName(person.arriveMonth)}`}</dd>
              </>
            )}
            <dt>Speaks</dt>
            <dd>{person.languages.map(languageName).join(", ")}</dd>
          </dl>
          <Button variant="link" onClick={() => setSafety(true)}>
            Block or report
          </Button>
        </>
      )}
    </Sheet>
  );
}
