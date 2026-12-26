import { useState } from "react";
import { Link } from "react-router";
import { COMPARE_MAX, COMPARE_MIN, compareColumns, isChoiceOf } from "../../../shared/housing/compare";
import { offerKey } from "../../../shared/housing/types";
import { Button } from "../../components/Button";
import { TopBar } from "../../components/TopBar";
import { Distances } from "./Distances";
import styles from "./Housing.module.css";
import { HousingCard } from "./HousingCard";
import type { HousingStore } from "./store";
import { useSaves } from "./useSaves";

/** Every saved home, whatever the filters of the feed say. */
export function Saved({ token, store: [state, update] }: { token: string; store: HousingStore }) {
  const saves = useSaves(token);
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
          <p>No saved homes yet.</p>
          <Link to="/housing" className={styles.headerLink}>
            Browse housing
          </Link>
        </div>
      );
    }
    return items.map((item, index) => {
      const { groupKey, offers, gone } = item;
      return (
        <div key={groupKey} className={styles.item}>
          {offers[0] ? (
            <>
              <label className={styles.pick}>
                <input type="checkbox" checked={state.choices.some((choice) => isChoiceOf(choice, item))} onChange={(event) => choose(item, event.target.checked)} />
                Compare this home
              </label>
              <HousingCard offer={offers[0]} others={offers.slice(1)} eager={index === 0} saved onSave={() => remove(item)} error={saves.errorFor(groupKey)}>
                <Distances position={offers[0].position} destinations={state.destinations} />
              </HousingCard>
            </>
          ) : (
            <article className={styles.gone} aria-label={gone === "unknown" ? "Availability unknown" : "No longer available"}>
              <p>{gone === "unknown" ? "Availability unknown" : "No longer available"}</p>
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
      <TopBar title="Saved homes" back="/housing" />
      <main className={`screen ${styles.feed}`}>{content()}</main>
      {items && items.length > 0 && (
        <div className={styles.compareBar}>
          <p role="status">{full ? `You can compare up to ${COMPARE_MAX} homes.` : `${chosen} chosen. Pick ${COMPARE_MIN} or ${COMPARE_MAX}.`}</p>
          {chosen >= COMPARE_MIN ? (
            <Link to="/housing/compare" className={styles.compare}>
              Compare
            </Link>
          ) : (
            <Button disabled>Compare</Button>
          )}
        </div>
      )}
    </>
  );
}
