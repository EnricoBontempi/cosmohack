import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { SectionBar } from "../../components/SectionBar";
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

/**
 * The order is the one of the first reading: spots change in place, new plans join at the end,
 * so a card never jumps away from under a finger.
 */
function useSteadyOrder(plans: Feed["plans"]) {
  const [order, setOrder] = useState<string[]>([]);
  const byId = new Map(plans.map((plan) => [plan.planId as string, plan]));
  const next = [...order.filter((id) => byId.has(id)), ...plans.map((plan) => plan.planId as string).filter((id) => !order.includes(id))];
  if (next.join() !== order.join()) setOrder(next);
  return next.map((id) => byId.get(id)!);
}

/** Up and down move one card, Enter opens it, wherever the focus is. */
function useArrows(feed: React.RefObject<HTMLElement | null>) {
  const navigate = useNavigate();
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const box = feed.current;
      const onControl = event.target instanceof Element && event.target.closest("a, button, input, textarea, select, dialog");
      if (!box || event.altKey || event.ctrlKey || event.metaKey || document.querySelector("dialog[open]")) return;
      const cards = [...box.children] as HTMLElement[];
      const top = box.getBoundingClientRect().top;
      const current = cards.findIndex((card) => card.getBoundingClientRect().bottom > top + card.offsetHeight / 2);
      if (event.key === "Enter" && !onControl) {
        const link = cards[current]?.dataset.to;
        if (link) navigate(link);
        return;
      }
      const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      if (step === 0) return;
      event.preventDefault();
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      cards[Math.min(cards.length - 1, Math.max(0, current + step))]?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [feed, navigate]);
}

function Cards({ feed }: { feed: Feed }) {
  const now = useNow(15_000);
  const navigate = useNavigate();
  const box = useRef<HTMLElement>(null);
  const cameFrom = useLocation().hash.slice(1);
  const plans = useSteadyOrder(feed.plans.filter((plan) => plan.startsAt > now));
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
