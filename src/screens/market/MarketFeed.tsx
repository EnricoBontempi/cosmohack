import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { Chip } from "../../components/Chip";
import { SectionBar } from "../../components/SectionBar";
import { useArrows, useSteadyOrder } from "../../lib/useCards";
import { useNow } from "../../lib/useNow";
import { ListingCard } from "./ListingCard";
import styles from "./MarketFeed.module.css";
import { MarketFilters } from "./MarketFilters";
import { MarketTabs } from "./MarketTabs";
import { matches, NO_FILTERS, readFeed, writeFeed, type Filters } from "./store";

type Feed = NonNullable<FunctionReturnType<typeof api.market.list>>;

export function MarketFeed({ token }: { token: string }) {
  const feed = useQuery(api.market.list, { token });
  return (
    <>
      <SectionBar />
      {feed ? (
        <Cards key={feed.cityId} owner={`${token}:${feed.cityId}`} feed={feed} />
      ) : (
        <main className={`screen ${styles.loading}`} aria-busy="true">
          <div className={`skeleton ${styles.skeleton}`} />
        </main>
      )}
      <MarketTabs token={token} />
    </>
  );
}

function Cards({ owner, feed }: { owner: string; feed: Feed }) {
  const now = useNow(15_000);
  const navigate = useNavigate();
  const box = useRef<HTMLElement>(null);
  const [saved] = useState(() => readFeed(owner));
  const [filters, setFilters] = useState(saved.filters);
  const [choosing, setChoosing] = useState(false);
  const cameFrom = useLocation().hash.slice(1) || saved.at;
  const city = cityById(feed.cityId)!.name;
  // The sweep comes every 15 minutes: the phone hides what is over in the meantime.
  const open = useSteadyOrder(
    feed.listings.filter((listing) => listing.expiresAt > now),
    (listing) => listing.listingId,
  );
  const shown = open.filter((listing) => matches(listing, filters));
  const any = shown.length > 0;
  useArrows(box);

  // Back from a listing: the same card again, not the first one.
  useEffect(() => {
    if (cameFrom && any) document.getElementById(cameFrom)?.scrollIntoView();
  }, [cameFrom, any]);

  function change(next: Filters) {
    setFilters(next);
    writeFeed({ owner, filters: next, at: "" });
    box.current?.scrollTo(0, 0);
  }

  const sell = <Button onClick={() => navigate("/market/new")}>Sell or give something</Button>;

  if (open.length === 0) {
    return (
      <main className={`screen ${styles.empty}`}>
        <h1>{`Nothing in ${city} yet. Got something to pass on?`}</h1>
        {sell}
      </main>
    );
  }

  const count = filters.categories.length + (filters.maxPrice === null ? 0 : 1);
  return (
    <>
      <div className={styles.bar}>
        <Chip selected={count > 0} onClick={() => setChoosing(true)}>
          <SlidersHorizontal size={16} aria-hidden />
          {count > 0 ? `Filters (${count})` : "Filters"}
        </Chip>
        <Chip selected={filters.maxPrice === "free"} onClick={() => change({ ...filters, maxPrice: filters.maxPrice === "free" ? null : "free" })}>
          Free
        </Chip>
      </div>
      {any ? (
        <main ref={box} className={styles.feed} tabIndex={0} aria-label={`Listings in ${city}`}>
          {shown.map((listing, index) => (
            <article
              key={listing.listingId}
              id={listing.listingId}
              data-to={`/market/${listing.listingId}`}
              className={styles.post}
              aria-label={listing.title}
            >
              <Link
                to={`/market/${listing.listingId}`}
                className={styles.link}
                aria-label={listing.title}
                onClick={() => writeFeed({ owner, filters, at: listing.listingId })}
              >
                <ListingCard listing={listing} now={now} eager={index < 2} />
              </Link>
            </article>
          ))}
          <div className={styles.end}>
            <p>That's everything for now.</p>
            {sell}
          </div>
        </main>
      ) : (
        <main className={`screen ${styles.empty}`}>
          <h1>Nothing matches these filters.</h1>
          <Button onClick={() => change(NO_FILTERS)}>Clear filters</Button>
        </main>
      )}
      {choosing && <MarketFilters cityId={feed.cityId} listings={open} value={filters} onChange={change} onClose={() => setChoosing(false)} />}
    </>
  );
}
