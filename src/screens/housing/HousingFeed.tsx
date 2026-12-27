import { SlidersHorizontal } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { cityById, type CityId } from "../../../shared/catalog";
import { dayText } from "../../../shared/housing/costs";
import { filterGroups, leftOutByRadius } from "../../../shared/housing/filter";
import { euros } from "../../../shared/housing/labels";
import { Button } from "../../components/Button";
import { SectionBar } from "../../components/SectionBar";
import { errorText } from "../../lib/errors";
import { useSession } from "../../lib/session";
import { Filters } from "./Filters";
import styles from "./Housing.module.css";
import { HousingCard } from "./HousingCard";
import { HousingTabs } from "./HousingTabs";
import { filtersOf, keepPlace, keptPlace, NO_FILTERS, panelFilters, type HousingState } from "./store";
import type { Homes } from "./useHomes";

const KINDS = [
  { key: "all", label: "All" },
  { key: "room", label: "Rooms" },
  { key: "apartment", label: "Flats" },
] as const;

/** The panel's filters in words, so nobody wonders where the other homes went. */
function inWords({ maxRentCents, zone, radiusMetres, destinations, activeId }: HousingState): string {
  const from = destinations.find(({ id }) => id === activeId)?.name;
  return [maxRentCents === null ? "" : `up to ${euros(maxRentCents)}`, zone ?? "", radiusMetres === null ? "" : `within ${radiusMetres / 1000} km of ${from}`].filter(Boolean).join(" · ");
}

export function HousingFeed({ homes, cityId }: { homes: Homes; cityId?: CityId }) {
  const { list, saves, store } = homes;
  const [state, update] = store;
  const [filtering, setFiltering] = useState(false);
  const feed = useRef<HTMLElement>(null);
  const groups = list?.groups ?? [];
  const filters = filtersOf(state);
  const results = filterGroups(groups, filters);
  if (state.sort === "rent") results.sort((a, b) => a.offer.rentCents - b.offer.rentCents);
  const leftOut = leftOutByRadius(groups, filters);
  const zones = [...new Set(groups.flatMap((group) => group.offers.flatMap((offer) => offer.zone ?? [])))].sort();
  const ready = Boolean(list);
  const showing = JSON.stringify([filters, state.sort]);
  const shown = useRef(showing);

  // Back from somewhere else: the same card at the same height. A refresh of the list never moves the page.
  useLayoutEffect(() => {
    const place = ready && keptPlace();
    const card = place && feed.current!.querySelector(`[data-group="${CSS.escape(place.groupKey)}"]`);
    if (place && card) feed.current!.scrollTop += card.getBoundingClientRect().top - feed.current!.getBoundingClientRect().top - place.offset;
  }, [ready]);

  // Other homes: start from the first.
  useEffect(() => {
    if (shown.current === showing) return;
    shown.current = showing;
    feed.current?.scrollTo(0, 0);
  }, [showing]);

  function remember() {
    const top = feed.current!.getBoundingClientRect().top;
    const first = [...feed.current!.querySelectorAll<HTMLElement>("[data-group]")].find((card) => card.getBoundingClientRect().bottom > top + 40);
    const started = first && feed.current!.scrollTop > 0;
    keepPlace(started ? { groupKey: first.dataset.group!, offset: first.getBoundingClientRect().top - top } : null);
  }

  const words = inWords(state);
  const hasRealHomes = groups.some((group) => group.offers.some((offer) => offer.badge === null));

  function content() {
    if (!list) {
      return [1, 2, 3].map((card) => <div key={card} className={`skeleton ${styles.loading}`} aria-busy="true" />);
    }
    if (list.state === "off") return <NotOpen />;
    if (list.state === "unavailable") {
      return (
        <div className={styles.empty}>
          <h2>Listings unavailable</h2>
          <p>The sources aren't answering right now. This page fills up by itself when they are back.</p>
          <Button variant="light" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      );
    }
    if (list.groups.length === 0) {
      return (
        <div className={styles.empty}>
          <h2>No current listings</h2>
          <p>The sources have nothing free in Milan today. Come back tomorrow.</p>
        </div>
      );
    }
    if (results.length === 0) {
      return (
        <div className={styles.empty}>
          <h2>No homes match your filters.</h2>
          <Button variant="light" onClick={() => update(NO_FILTERS)}>
            Clear filters
          </Button>
        </div>
      );
    }
    return results.map(({ group, offer }, index) => (
      <div key={group.groupKey} data-group={group.groupKey} className={styles.item}>
        <HousingCard
          offer={offer}
          destinations={state.destinations}
          eager={index === 0}
          back="/housing"
          others={group.offers.filter((other) => other !== offer)}
          saved={saves.keys.has(group.groupKey)}
          onSave={() => saves.set(group.groupKey, !saves.keys.has(group.groupKey))}
          error={saves.errorFor(group.groupKey)}
        />
      </div>
    ));
  }

  const count = panelFilters(state);
  return (
    <>
      <SectionBar />
      {groups.length > 0 && (
        <div className={styles.bar} role="group" aria-label="Type of home">
          {KINDS.map(({ key, label }) => (
            <button key={key} type="button" className={styles.kind} aria-pressed={state.kind === key} onClick={() => update({ kind: key })}>
              {label}
            </button>
          ))}
          <button type="button" className={styles.filterButton} aria-label={count > 0 ? `Filters (${count})` : "Filters"} onClick={() => setFiltering(true)}>
            <SlidersHorizontal size={18} aria-hidden />
            Filters
            {count > 0 && <span>{count}</span>}
          </button>
        </div>
      )}
      <main ref={feed} className={`screen ${styles.feed}`} aria-label="Homes for rent in Milan" tabIndex={0} onScroll={remember}>
        {list?.notices.map(({ sourceName, lastSuccessAt }) => (
          <p key={sourceName} className={styles.notice} role="status">
            {`${sourceName} didn't update. ${lastSuccessAt === null ? "It never has." : `Last update: ${dayText(lastSuccessAt)}.`} Listings may be missing or old.`}
          </p>
        ))}
        {list?.state === "ok" && (
          <header className={styles.summary}>
            <h1>{`${results.length} ${results.length === 1 ? "home" : "homes"} in Milan`}</h1>
            {words && <p>{words}</p>}
            {leftOut > 0 && <p>{`${leftOut} without an exact position ${leftOut === 1 ? "is" : "are"} left out by the radius.`}</p>}
            {cityId && cityId !== "milan" && <p>{`Housing covers Milan only for now. You stay in ${cityById(cityId)!.name} for everything else.`}</p>}
          </header>
        )}
        {content()}
        {hasRealHomes && results.length > 0 && (
          <p className={`muted small ${styles.wide}`}>Listings and photos belong to their sources. Always check the original before you decide or pay.</p>
        )}
      </main>
      <HousingTabs homes={homes} />
      {filtering && <Filters store={store} zones={zones} found={results.length} onClose={() => setFiltering(false)} />}
    </>
  );
}

/** No source is switched on here: say so, and offer what does work. */
function NotOpen() {
  const { startDemo } = useSession();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function start() {
    try {
      await startDemo("new", { cityId: "milan" });
      navigate("/housing");
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <div className={styles.empty}>
      <img src="/door-homes.svg" width={150} alt="" />
      <h1>Real homes aren't open here yet</h1>
      <p>You can try all of Housing with sample homes. They are made up, and say so.</p>
      <Button onClick={start}>Try sample homes</Button>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
