import { Link } from "react-router";
import { Button } from "../../components/Button";
import { TopBar } from "../../components/TopBar";
import { Distances } from "./Distances";
import styles from "./Housing.module.css";
import { HousingCard } from "./HousingCard";
import type { HousingStore } from "./store";
import { useSaves } from "./useSaves";

/** Every saved home, whatever the filters of the feed say. */
export function Saved({ token, store: [state] }: { token: string; store: HousingStore }) {
  const saves = useSaves(token);
  const items = saves.saved?.items;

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
    return items.map(({ groupKey, offers, gone }, index) => (
      <div key={groupKey} className={styles.item}>
        {offers[0] ? (
          <HousingCard offer={offers[0]} others={offers.slice(1)} eager={index === 0} saved onSave={() => saves.set(groupKey, false)} error={saves.errorFor(groupKey)}>
            <Distances position={offers[0].position} destinations={state.destinations} />
          </HousingCard>
        ) : (
          <article className={styles.gone} aria-label={gone === "unknown" ? "Availability unknown" : "No longer available"}>
            <p>{gone === "unknown" ? "Availability unknown" : "No longer available"}</p>
            <Button variant="light" onClick={() => saves.set(groupKey, false)}>
              Remove
            </Button>
          </article>
        )}
      </div>
    ));
  }

  return (
    <>
      <TopBar title="Saved homes" back="/housing" />
      <main className={`screen ${styles.feed}`}>{content()}</main>
    </>
  );
}
