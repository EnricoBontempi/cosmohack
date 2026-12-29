import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Ellipsis, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { cityById } from "../../../shared/catalog";
import { MESSAGE_MAX } from "../../../shared/limits";
import { meetingTime } from "../../../shared/meeting";
import { CANCEL_PLAN, LEAVE_PLAN, NOBODY_JOINED, SIMULATED_PEOPLE, spotsLeft } from "../../../shared/plans/texts";
import { Button } from "../../components/Button";
import { ConfirmSheet } from "../../components/ConfirmSheet";
import { SafetyReminder } from "../../components/SafetyReminder";
import { Sheet } from "../../components/Sheet";
import { TopBar } from "../../components/TopBar";
import { errorText } from "../../lib/errors";
import type { Me } from "../../lib/session";
import { useNow } from "../../lib/useNow";
import { useVisibleHeight } from "../../lib/useVisibleHeight";
import chat from "../chat/Chat.module.css";
import { Avatar } from "../../components/Avatar";
import { PlanPerson } from "./PlanPerson";
import styles from "./PlanRoom.module.css";

type Plan = NonNullable<FunctionReturnType<typeof api.plans.get>>;
type Person = Plan["going"][number];
type Message = NonNullable<FunctionReturnType<typeof api.plans.messages>>[number];

const SYSTEM = {
  joined: (name: string) => `${name} joined`,
  left: (name: string) => `${name} left`,
  removed: (name: string) => `${name} was removed`,
  cancelled: () => "The plan was cancelled",
};

const BACK_TO_FEED_MS = 3000;

export function PlanRoom({ token, me }: { token: string; me: Me }) {
  const planId = useParams().planId!;
  const plan = useQuery(api.plans.get, { token, planId });
  const messages = useQuery(api.plans.messages, { token, planId });
  // Whether this screen ever showed the chat: to tell "never was in" from "no longer in".
  const [wasIn, setWasIn] = useState(false);
  const leaving = useRef(false);
  if (messages && !wasIn) setWasIn(true);

  if (plan && messages) return <Room token={token} me={me} plan={plan} messages={messages} leaving={leaving} />;
  if (plan === undefined || messages === undefined || leaving.current) return <TopBar title="Group chat" back="/plans" />;
  // Not in it: the page of the plan says what can be done. Nothing of the chat stays on screen.
  return wasIn ? <Gone /> : <Navigate to={`/plans/${planId}`} replace />;
}

function Gone() {
  const navigate = useNavigate();
  useEffect(() => {
    const timer = setTimeout(() => navigate("/plans", { replace: true }), BACK_TO_FEED_MS);
    return () => clearTimeout(timer);
  }, [navigate]);
  return (
    <>
      <TopBar title="Group chat" back="/plans" />
      <main className={`screen ${chat.closed}`}>
        <h2>You're no longer in this plan</h2>
        <Button onClick={() => navigate("/plans", { replace: true })}>Back to Plans</Button>
      </main>
    </>
  );
}

type RoomProps = { token: string; me: Me; plan: Plan; messages: Message[]; leaving: React.RefObject<boolean> };

function Room({ token, me, plan, messages, leaving }: RoomProps) {
  const navigate = useNavigate();
  const { state } = useLocation() as { state: { live?: boolean } | null };
  const now = useNow(15_000);
  const send = useMutation(api.plans.send);
  const leave = useMutation(api.plans.leave);
  const cancel = useMutation(api.plans.cancel);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [menu, setMenu] = useState<"menu" | "leave" | "cancel" | null>(null);
  const [person, setPerson] = useState<Person | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const newest = messages.at(-1)?.id;
  useVisibleHeight();

  // The newest message stays in sight: when it arrives, and when the keyboard takes room.
  useEffect(() => {
    const box = log.current!;
    const toBottom = () => (box.scrollTop = box.scrollHeight);
    toBottom();
    const watcher = new ResizeObserver(toBottom);
    watcher.observe(box);
    return () => watcher.disconnect();
  }, [newest]);

  const started = plan.past || plan.startsAt <= now;
  const open = now <= plan.chatClosesAt;
  const changeable = !started && !plan.cancelled;
  const people = plan.organiser ? [plan.organiser, ...plan.going] : plan.going;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const message = text.trim();
    if (!message) return;
    setText("");
    setError("");
    try {
      await send({ token, planId: plan.planId, text: message });
    } catch (failure) {
      setError(errorText(failure));
      setText(message);
    }
  }

  async function leaveNow() {
    leaving.current = true;
    try {
      await leave({ token, planId: plan.planId });
    } catch (failure) {
      leaving.current = false;
      throw failure;
    }
    navigate(`/plans/${plan.planId}`, { replace: true });
  }

  const more = changeable && (
    <button type="button" className={chat.more} aria-label="More options" onClick={() => setMenu("menu")}>
      <Ellipsis aria-hidden />
    </button>
  );

  return (
    <>
      <TopBar title="Group chat" back="/plans/mine" action={more} />
      <main className={chat.chat}>
        <header className={styles.header}>
          <Link to={`/plans/${plan.planId}`} className={styles.plan}>
            <img src={plan.photoUrl} alt="" />
            <span>
              <strong>{plan.title}</strong>
              <span className="small muted">{[meetingTime(plan.startsAt, now, cityById(plan.cityId)!.timeZone), plan.place.name].filter(Boolean).join(" · ")}</span>
            </span>
          </Link>
          <div className={styles.group}>
            <ul className={styles.people} aria-label="Who is going">
              {people.map((someone) => (
                <li key={someone.profileId}>
                  <button type="button" aria-label={someone.profileId === me.profileId ? "You" : someone.nickname} onClick={() => setPerson(someone)}>
                    <Avatar url={someone.photoUrl} size={36} />
                  </button>
                </li>
              ))}
            </ul>
            <p className={styles.count}>{plan.cancelled ? "Cancelled" : `${plan.memberCount} of ${plan.capacity} · ${spotsLeft(plan.capacity, plan.memberCount)}`}</p>
          </div>
        </header>
        <div ref={log} className={chat.messages} role="log" aria-label="Messages">
          <span className={chat.air} />
          {people.some((someone) => someone.simulated) && <p className={styles.system}>{SIMULATED_PEOPLE}</p>}
          {state?.live && !plan.cancelled && <p className={styles.system}>Your plan is live. People can join now.</p>}
          {messages.map((message) => (
            <Line key={message.id} message={message} />
          ))}
          {started && plan.memberCount === 1 && <p className={styles.system}>{NOBODY_JOINED}</p>}
        </div>
        {error && <p className={`error ${chat.error}`} role="alert">{error}</p>}
        {open ? (
          <form className={chat.form} onSubmit={submit}>
            <input
              className={chat.input}
              aria-label="Message"
              value={text}
              maxLength={MESSAGE_MAX}
              enterKeyHint="send"
              placeholder="Message the group"
              onChange={(event) => setText(event.target.value)}
            />
            <button type="submit" className={chat.send} aria-label="Send" disabled={!text.trim()}>
              <SendHorizontal size={21} aria-hidden />
            </button>
          </form>
        ) : (
          <p className={styles.closed}>This chat is closed. You can still read it.</p>
        )}
      </main>
      {menu === "menu" && (
        <Sheet title="This plan" onClose={() => setMenu(null)}>
          {plan.mine ? (
            <Button variant="danger" onClick={() => setMenu("cancel")}>
              Cancel plan
            </Button>
          ) : (
            <Button variant="danger" onClick={() => setMenu("leave")}>
              Leave plan
            </Button>
          )}
        </Sheet>
      )}
      {menu === "leave" && <ConfirmSheet key="leave" title="Leave plan" body={LEAVE_PLAN} confirm="Leave" keep="Stay" onConfirm={leaveNow} onClose={() => setMenu(null)} />}
      {menu === "cancel" && (
        <ConfirmSheet
          key="cancel"
          title="Cancel plan"
          body={CANCEL_PLAN}
          confirm="Cancel the plan"
          keep="Keep it"
          onConfirm={() => cancel({ token, planId: plan.planId })}
          onClose={() => setMenu(null)}
        />
      )}
      {person && (
        <PlanPerson
          key={person.profileId}
          token={token}
          planId={plan.planId}
          profileId={person.profileId}
          name={person.nickname}
          mine={person.profileId === me.profileId}
          removeFrom={plan.mine && changeable ? (plan.planId as Id<"plans">) : undefined}
          onClose={() => setPerson(null)}
        />
      )}
      <SafetyReminder token={token} list="mylocal.planSafety" advice="Somewhere with people around, at least the first time." />
    </>
  );
}

/** A group is many people: every message of somebody else carries their face and name. */
function Line({ message }: { message: Message }) {
  if (message.kind !== "text") return <p className={styles.system}>{SYSTEM[message.kind](message.nickname)}</p>;
  if (message.mine) {
    return (
      <p className={chat.mine}>
        <span className="visuallyHidden">You: </span>
        {message.text}
      </p>
    );
  }
  return (
    <div className={styles.theirs}>
      <Avatar url={message.photoUrl} size={30} />
      <div>
        <p className={styles.name}>{message.nickname}</p>
        <p className={chat.theirs}>{message.text}</p>
      </div>
    </div>
  );
}
