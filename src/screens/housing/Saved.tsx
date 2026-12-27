import { useState } from "react";
import { Link } from "react-router";
import { COMPARE_MAX, COMPARE_MIN, compareColumns, isChoiceOf } from "../../../shared/housing/compare";
import { offerKey } from "../../../shared/housing/types";
import { Button } from "../../components/Button";
import { SectionBar } from "../../components/SectionBar";
import styles from "./Housing.module.css";
import { HousingCard } from "./HousingCard";
import cardStyles from "./HousingCard.module.css";
import { HousingTabs } from "./HousingTabs";
import type { Homes } from "./useHomes";

/** Every saved home, whatever the filters of the feed say. */
export function Saved({ homes }: { homes: Homes }) {
  const { saves, store: [state, update] } = homes;
  const items = saves.saved?.items;
  const [full, setFull] = useState(false);
  const chosen = compareColumns(state.choices, items ?? []).columns.length;

  function choose(item: NonNullable<typeof items>[number], on: boolean) {
    const rest = state.choices.filter((choice) => !isChoiceOf(choice, item));
    const tooMany = on && compareColumns(rest, items ?? []).columns.length >= COMPARE_MAX;
    setFull(tooMany);
    if (tooMany) return;
    update({ choices: on ? [...rest, { groupKey: item.groupKey, offer: offerKey(item.offers[0]) }] : rest });
  }

  async function remove(item: NonNullable<typeof items>[number]) {
    choose(item, false);
    await saves.set(item.groupKey, false);
  }

  function content() {
    if (!items) return <div className={`skeleton ${styles.loading}`} aria-busy="true" />;
    if (items.length === 0) {
      return (
        <div className={styles.empty}>
          <h2>No saved homes yet.</h2>
          <p>Tap the heart on a home to keep it here. Then compare two or three side by side.</p>
          <Link to="/housing" className={styles.compare}>
            Browse homes
          </Link>
        </div>
      );
    }
    return items.map((item, index) => {
      const { groupKey, offers, gone } = item;
      return (
        <div key={groupKey} className={styles.item}>
          {offers[0] ? (
            <HousingCard
              offer={offers[0]}
              others={offers.slice(1)}
              destinations={state.destinations}
              back="/housing/saved"
              eager={index === 0}
              saved
              onSave={() => remove(item)}
              error={saves.errorFor(groupKey)}
            >
              <label className={cardStyles.pick}>
                <input type="checkbox" checked={state.choices.some((choice) => isChoiceOf(choice, item))} onChange={(event) => choose(item, event.target.checked)} />
                Compare this home
              </label>
            </HousingCard>
          ) : (
            <article className={styles.gone} aria-label={gone === "unknown" ? "Availability unknown" : "No longer available"}>
              <p>
                {gone === "unknown" ? "Availability unknown" : "No longer available"}
                <span>{gone === "unknown" ? "Its source hasn't confirmed it for a day." : "It isn't listed here any more."}</span>
              </p>
              <Button variant="light" onClick={() => remove(item)}>
                Remove
              </Button>
            </article>
          )}
        </div>
      );
    });
  }

  return (
    <>
      <SectionBar />
      <main className={`screen ${styles.feed}`}>
        <header className={styles.summary}>
          <h1>Saved homes</h1>
        </header>
        {content()}
      </main>
      {items && items.length > 0 && (
        <div className={styles.compareBar}>
          <p role="status">{full ? `You can compare up to ${COMPARE_MAX} homes.` : chosen === 0 ? "Pick two or three to compare." : chosen < COMPARE_MIN ? "1 chosen. Pick one or two more." : `${chosen} homes chosen.`}</p>
          {chosen >= COMPARE_MIN ? (
            <Link to="/housing/compare" className={styles.compare}>
              Compare
            </Link>
          ) : (
            <Button disabled>Compare</Button>
          )}
        </div>
      )}
      <HousingTabs homes={homes} />
    </>
  );
}
