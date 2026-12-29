import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { SectionBar } from "../../components/SectionBar";
import { useArrows, useSteadyOrder } from "../../lib/useCards";
import { useNow } from "../../lib/useNow";
import { PlanCard } from "./PlanCard";
import { PlansTabs } from "./PlansTabs";
import styles from "./PlansFeed.module.css";

type Feed = NonNullable<FunctionReturnType<typeof api.plans.list>>;

export function PlansFeed({ token }: { token: string }) {
  const feed = useQuery(api.plans.list, { token });
  return (
    <>
      <SectionBar />
      {feed ? <Cards key={feed.cityId} feed={feed} /> : <main className={`screen ${styles.loading}`} aria-busy="true"><div className={`skeleton ${styles.skeleton}`} /></main>}
      <PlansTabs />
    </>
  );
}

function Cards({ feed }: { feed: Feed }) {
  const now = useNow(15_000);
  const navigate = useNavigate();
  const box = useRef<HTMLElement>(null);
  const cameFrom = useLocation().hash.slice(1);
  const plans = useSteadyOrder(feed.plans.filter((plan) => plan.startsAt > now), (plan) => plan.planId);
  const city = cityById(feed.cityId)!.name;
  const shown = plans.length > 0;
  useArrows(box);

  // Back from a plan: the same card again, not the first one.
  useEffect(() => {
    if (cameFrom && shown) document.getElementById(cameFrom)?.scrollIntoView();
  }, [cameFrom, shown]);

  const create = <Button onClick={() => navigate("/plans/new")}>Create a plan</Button>;

  if (!shown) {
    return (
      <main className={`screen ${styles.empty}`}>
        <h1>{`No plans in ${city} yet. Start the first one.`}</h1>
        {create}
      </main>
    );
  }
  return (
    <main ref={box} className={styles.feed} tabIndex={0} aria-label={`Plans in ${city}`}>
      {plans.map((plan, index) => (
        <article key={plan.planId} id={plan.planId} data-to={`/plans/${plan.planId}`} className={styles.post} aria-label={plan.title}>
          <Link to={`/plans/${plan.planId}`} className={styles.link}>
            <PlanCard plan={plan} now={now} first={index === 0} />
          </Link>
        </article>
      ))}
      <div className={styles.end}>
        <p>That's everything for now.</p>
        {create}
      </div>
    </main>
  );
}
