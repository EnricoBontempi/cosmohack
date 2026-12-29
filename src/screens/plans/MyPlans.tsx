import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Link, useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { meetingTime } from "../../../shared/meeting";
import { spotsLeft } from "../../../shared/plans/texts";
import { Button } from "../../components/Button";
import { SectionBar } from "../../components/SectionBar";
import { useNow } from "../../lib/useNow";
import styles from "./MyPlans.module.css";
import { PlansTabs } from "./PlansTabs";

type Plan = NonNullable<FunctionReturnType<typeof api.plans.mine>>[number];

export function MyPlans({ token }: { token: string }) {
  const plans = useQuery(api.plans.mine, { token });
  const navigate = useNavigate();
  const now = useNow(15_000);
  const coming = plans?.filter((plan) => !plan.cancelled && !plan.past && plan.startsAt > now) ?? [];
  // The latest first.
  const earlier = plans?.filter((plan) => !coming.includes(plan)).reverse() ?? [];

  const group = (title: string, list: Plan[]) =>
    list.length > 0 && (
      <section aria-label={title} className={styles.group}>
        <h2>{title}</h2>
        <ul>
          {list.map((plan) => (
            <li key={plan.planId}>
              <Row plan={plan} now={now} />
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <>
      <SectionBar />
      <main className="screen" aria-busy={plans === undefined}>
        <h1>My plans</h1>
        {plans?.length === 0 && (
          <div className={styles.empty}>
            <p>Nothing planned yet.</p>
            <Button onClick={() => navigate("/plans")}>Explore plans</Button>
          </div>
        )}
        {group("Coming up", coming)}
        {group("Earlier", earlier)}
      </main>
      <PlansTabs />
    </>
  );
}

function Row({ plan, now }: { plan: Plan; now: number }) {
  return (
    <Link to={`/plans/${plan.planId}/chat`} className={styles.row}>
      <img src={plan.photoUrl} alt="" loading="lazy" />
      <span className={styles.text}>
        <strong>{plan.title}</strong>
        <span className="small muted">{meetingTime(plan.startsAt, now, cityById(plan.cityId)!.timeZone)}</span>
        <span className="small">{[`${plan.memberCount} of ${plan.capacity}`, spotsLeft(plan.capacity, plan.memberCount)].join(" · ")}</span>
        {plan.mine && <span className={styles.tag}>You organise</span>}
        {plan.cancelled && <span className={styles.tag}>Cancelled</span>}
      </span>
    </Link>
  );
}
