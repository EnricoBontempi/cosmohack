import { Award, ChevronUp } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { PROMPTS, topicLabel } from "../../shared/catalog";
import { guideLine, headline } from "../../shared/format";
import type { FunctionReturnType } from "convex/server";
import type { api } from "../../convex/_generated/api";
import styles from "./PersonCard.module.css";
import { StudentBadge } from "./StudentBadge";
import { TopicIcon } from "./TopicIcon";

export type Card = NonNullable<FunctionReturnType<typeof api.discover.feed>>["cards"][number];

export const promptStart = (key: string) => PROMPTS.find((p) => p.key === key)?.text ?? "";

export function PersonCard({ card, onOpen }: { card: Card; onOpen?: () => void }) {
  const [photo, setPhoto] = useState(0);
  const count = card.photoUrls.length;
  const shown = Math.min(photo, Math.max(count - 1, 0));

  // Tapping the left or right third of the photo flips through the pictures.
  function flip(event: MouseEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const position = (event.clientX - box.left) / box.width;
    if (position < 1 / 3) setPhoto(Math.max(shown - 1, 0));
    else if (position > 2 / 3) setPhoto(Math.min(shown + 1, count - 1));
  }

  return (
    <article className={styles.card} aria-label={card.nickname}>
      <div className={styles.photoArea} onClick={flip}>
        {count > 0 && <img className={styles.photo} src={card.photoUrls[shown]} alt={`Photo ${shown + 1} of ${card.nickname}`} draggable={false} />}
        {count > 1 && (
          <div className={styles.dashes} aria-hidden>
            {card.photoUrls.map((url, index) => (
              <span key={url} className={index === shown ? styles.dashOn : styles.dash} />
            ))}
          </div>
        )}
      </div>
      <div className={styles.badges}>
        {card.guidedCount !== null && (
          <p className={styles.level}>
            <Award size={15} aria-hidden />
            {guideLine(card.guidedCount)}
          </p>
        )}
      </div>
      <div className={styles.info}>
        <button type="button" className={styles.label} onClick={onOpen} disabled={!onOpen}>
          <span>
            <span className={styles.name}>{card.nickname}</span>
            <span className={styles.from}>{headline(card)}</span>
            {card.studentBadge && <StudentBadge onPhoto />}
          </span>
          {onOpen && (
            <span className={styles.more}>
              <ChevronUp size={22} aria-hidden />
            </span>
          )}
        </button>
        <p className={styles.prompt}>
          <span className={styles.promptStart}>{promptStart(card.prompt.key)}</span>
          <span className={styles.answer}>{card.prompt.text}</span>
        </p>
        <ul className={styles.topics} aria-label={card.role === "local" ? "Offers" : "Looking for"}>
          {card.topics.map((topic) => (
            <li key={topic} className={styles.topic}>
              <TopicIcon topic={topic} />
              {topicLabel(topic)}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
