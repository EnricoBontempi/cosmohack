import { useQuery } from "convex/react";
import { Heart } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { api } from "../../../convex/_generated/api";
import { filterGroups, leftOutByRadius } from "../../../shared/housing/filter";
import { dayText } from "../../../shared/housing/costs";
import { HOUSING_PAGE } from "../../../shared/housing/limits";
import { Button } from "../../components/Button";
import { TopBar } from "../../components/TopBar";
import { UniLifeSwitch } from "../../components/UniLifeSwitch";
import { Distances } from "./Distances";
import { Filters } from "./Filters";
import styles from "./Housing.module.css";
import { HousingCard } from "./HousingCard";
import { filtersOf, type HousingStore } from "./store";
import { useSaves } from "./useSaves";

export function HousingFeed({ token, store }: { token: string; store: HousingStore }) {
  const [state, update] = store;
  const list = useQuery(api.housing.list, { token });
  const saves = useSaves(token);
  const feed = useRef<HTMLElement>(null);
  const filters = filtersOf(state);
  const results = filterGroups(list?.groups ?? [], filters);
  const leftOut = leftOutByRadius(list?.groups ?? [], filters);
  const zones = [...new Set(list?.groups.flatMap((group) => group.offers.flatMap((offer) => offer.zone ?? [])))].sort();
  const ready = Boolean(list);

  // Back from somewhere else: the same card again, not the first one.
  useEffect(() => {
    if (ready && state.anchor) feed.current?.querySelector(`[data-group="${CSS.escape(state.anchor)}"]`)?.scrollIntoView();
    // Only when the list arrives: a refresh never moves the page.
  }, [ready]);

  function keepPlace() {
    const top = feed.current!.getBoundingClientRect().top;
    const cards = [...feed.current!.querySelectorAll<HTMLElement>("[data-group]")];
    const first = cards.find((card) => card.getBoundingClientRect().bottom > top + 40);
    const anchor = feed.current!.scrollTop > 0 ? (first?.dataset.group ?? null) : null;
    if (anchor !== state.anchor) update({ anchor });
  }

  function content() {
    if (!list) return <div className={`skeleton ${styles.loading}`} aria-busy="true" />;
    if (list.state === "unavailable") {
      return (
        <div className={styles.empty}>
          <p>Listings unavailable</p>
          <Button variant="light" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      );
    }
    if (list.groups.length === 0) return <p className={styles.empty}>No current listings</p>;
    return (
      <>
        <Filters store={store} zones={zones} />
        {leftOut > 0 && <p className="muted small">{`${leftOut} without an exact position ${leftOut === 1 ? "is" : "are"} left out by the radius.`}</p>}
        {results.length === 0 && (
          <div className={styles.empty}>
            <p>No homes match your filters.</p>
            <Button variant="light" onClick={() => update({ kind: "all", maxRentText: "", maxRentCents: null, zone: null, radiusText: "", radiusMetres: null })}>
              Clear filters
            </Button>
          </div>
        )}
        {results.slice(0, state.shown).map(({ group, offer }, index) => (
          <div key={group.groupKey} data-group={group.groupKey} className={styles.item}>
            <HousingCard
              offer={offer}
              eager={index === 0}
              others={group.offers.filter((other) => other !== offer)}
              saved={saves.keys.has(group.groupKey)}
              onSave={() => saves.set(group.groupKey, !saves.keys.has(group.groupKey))}
              error={saves.errorFor(group.groupKey)}
            >
              <Distances position={offer.position} destinations={state.destinations} />
            </HousingCard>
          </div>
        ))}
        {list.groups.some((group) => group.offers.some((offer) => offer.badge === null)) && (
          <p className="muted small">Listings and photos belong to their sources. Always check the original before you decide or pay.</p>
        )}
        {results.length > state.shown && (
          <Button variant="light" onClick={() => update({ shown: state.shown + HOUSING_PAGE })}>
            Show more
          </Button>
        )}
      </>
    );
  }

  return (
    <>
      <TopBar
        title="Housing"
        action={
          <Link to="/housing/saved" className={styles.headerLink}>
            <Heart size={18} aria-hidden />
            {`Saved (${saves.keys.size})`}
          </Link>
        }
      />
      <UniLifeSwitch />
      {list?.notices.map(({ sourceName, lastSuccessAt }) => (
        <p key={sourceName} className={styles.notice} role="status">
          {`${sourceName} didn't update. ${lastSuccessAt === null ? "It never has." : `Last update: ${dayText(lastSuccessAt)}.`} Listings may be missing or old.`}
        </p>
      ))}
      <main ref={feed} className={`screen ${styles.feed}`} aria-label="Homes for rent in Milan" tabIndex={0} onScroll={keepPlace}>
        {content()}
      </main>
    </>
  );
}
