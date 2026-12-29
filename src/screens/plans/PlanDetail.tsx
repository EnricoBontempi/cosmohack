import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { ArrowLeft, CalendarDays, ChevronRight, MapPin, Wallet } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { mapsLink } from "../../../shared/geo";
import { meetingTime } from "../../../shared/meeting";
import { MADE_UP_PLAN, ORGANISER_GONE, seeProfileNotice, spotsLeft } from "../../../shared/plans/texts";
import { Button } from "../../components/Button";
import { TopBar } from "../../components/TopBar";
import { errorText } from "../../lib/errors";
import type { Me } from "../../lib/session";
import { useNow } from "../../lib/useNow";
import { AddPhotoSheet } from "./AddPhotoSheet";
import { Avatar } from "../../components/Avatar";
import styles from "./PlanDetail.module.css";
import { PlanPerson } from "./PlanPerson";

type Plan = NonNullable<FunctionReturnType<typeof api.plans.get>>;
type Person = Plan["going"][number];

export function PlanDetail({ token, me }: { token: string; me: Me }) {
  const planId = useParams().planId!;
  const plan = useQuery(api.plans.get, { token, planId });

  if (!plan) {
    return (
      <>
        <TopBar title="Plan" back="/plans" />
        <main className="screen" aria-busy={plan === undefined}>
          {plan === null ? <h2>This isn't here anymore.</h2> : <div className={`skeleton ${styles.loading}`} />}
        </main>
      </>
    );
  }
  return <Details token={token} me={me} plan={plan} />;
}

function Details({ token, me, plan }: { token: string; me: Me; plan: Plan }) {
  const now = useNow(15_000);
  const [person, setPerson] = useState<Person | null>(null);
  const city = cityById(plan.cityId)!;
  const started = plan.past || plan.startsAt <= now;
  const count = plan.organiser ? plan.going.length + 1 : plan.going.length;

  const row = (someone: Person) => (
    <li key={someone.profileId}>
      <button type="button" className={styles.person} onClick={() => setPerson(someone)}>
        <Avatar url={someone.photoUrl} size={48} />
        <span>{someone.profileId === me.profileId ? "You" : someone.nickname}</span>
        <ChevronRight size={18} aria-hidden />
      </button>
    </li>
  );

  return (
    <>
      <main className={styles.page}>
        <div className={styles.hero}>
          <img src={plan.photoUrl} alt="" />
          <Link to={`/plans#${plan.planId}`} className={styles.back} aria-label="Back">
            <ArrowLeft aria-hidden />
          </Link>
        </div>
        <div className={styles.body}>
          <h1>{plan.title}</h1>
          <p className={styles.fact}>
            <CalendarDays size={18} aria-hidden />
            {meetingTime(plan.startsAt, now, city.timeZone)}
          </p>
          {plan.place.name && (
            <p className={styles.fact}>
              <MapPin size={18} aria-hidden />
              {plan.place.point ? (
                <a href={mapsLink({ name: plan.place.name, address: plan.place.address ?? undefined }, city.name)} target="_blank" rel="noreferrer">
                  {plan.place.name}
                </a>
              ) : (
                <span>{plan.place.name}</span>
              )}
            </p>
          )}
          {plan.costNote && (
            <p className={styles.fact}>
              <Wallet size={18} aria-hidden />
              {`${plan.costNote} · indicative`}
            </p>
          )}
          {plan.description && <p className={styles.description}>{plan.description}</p>}
          {plan.simulated && <p className="small muted">{MADE_UP_PLAN}</p>}
          <p className={styles.count}>{`${count} of ${plan.capacity} going · ${spotsLeft(plan.capacity, plan.memberCount)}`}</p>
          <h2>Organised by</h2>
          {plan.organiser ? <ul>{row(plan.organiser)}</ul> : <p className="muted">{ORGANISER_GONE}</p>}
          {plan.going.length > 0 && (
            <>
              <h2>Going</h2>
              <ul>{plan.going.map(row)}</ul>
            </>
          )}
        </div>
      </main>
      <Actions token={token} me={me} plan={plan} started={started} />
      {person && (
        <PlanPerson
          key={person.profileId}
          token={token}
          planId={plan.planId}
          profileId={person.profileId}
          name={person.nickname}
          mine={person.profileId === me.profileId}
          removeFrom={plan.mine && !started && !plan.cancelled ? plan.planId : undefined}
          onClose={() => setPerson(null)}
        />
      )}
    </>
  );
}

/** The one button at the bottom, which says where I stand. */
function Actions({ token, me, plan, started }: { token: string; me: Me; plan: Plan; started: boolean }) {
  const navigate = useNavigate();
  const join = useMutation(api.plans.join);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const city = cityById(plan.cityId)!.name;
  const openChat = <Button onClick={() => navigate(`/plans/${plan.planId}/chat`)}>Open group chat</Button>;
  const note = (text: string) => <p className={styles.note}>{text}</p>;

  async function joinNow() {
    setError("");
    try {
      await join({ token, planId: plan.planId });
      navigate(`/plans/${plan.planId}/chat`);
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  function action() {
    if (plan.cancelled) return note("This plan was cancelled");
    if (started) {
      return (
        <>
          {note("This plan has started")}
          {plan.joined && openChat}
        </>
      );
    }
    if (plan.joined) return openChat;
    if (plan.removed) return note("You can't join this plan");
    if (plan.cityId !== me.stay.cityId) {
      const change = () => navigate(`/profile/city?to=${plan.cityId}`, { state: { back: `/plans/${plan.planId}` } });
      return <Button onClick={change}>{`Switch to ${city} to join`}</Button>;
    }
    if (plan.memberCount >= plan.capacity) return <Button disabled>This plan is full</Button>;
    if (me.photos.length === 0) return <Button onClick={() => setAdding(true)}>Add a photo to join</Button>;
    return (
      <>
        <Button onClick={joinNow}>Join</Button>
        <p className={styles.notice}>{seeProfileNotice}</p>
      </>
    );
  }

  return (
    <footer className={styles.footer}>
      {error && <p className="error" role="alert">{error}</p>}
      {action()}
      {adding && <AddPhotoSheet token={token} onClose={() => setAdding(false)} />}
    </footer>
  );
}
