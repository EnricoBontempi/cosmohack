import { useMutation } from "convex/react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { DemoChoice } from "../../components/DemoChoice";
import { InviteQr } from "../../components/InviteQr";
import { LocalSuggestion } from "../../components/LocalSuggestion";
import { errorText } from "../../lib/errors";
import type { Me } from "../../lib/session";
import styles from "./NoMoreCards.module.css";

type Props = { token: string; me: Me; hidden: number; skipped: number; onShowEveryone: () => Promise<unknown>; onFilters: () => void; onLookAgain: () => void };

const people = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;

/** The end of the cards always offers a next step. The most useful one is the coloured button. */
export function NoMoreCards({ token, me, hidden, skipped, onShowEveryone, onFilters, onLookAgain }: Props) {
  const seeSkipped = useMutation(api.discover.seeSkipped);
  const navigate = useNavigate();
  const [panel, setPanel] = useState<"demo" | "invite" | null>(null);
  const [error, setError] = useState("");
  const city = cityById(me.stay.cityId)!.name;
  // When only "who can see me" is left, it has to be changed on purpose.
  const { showMe, languages, topics } = me.filters;
  const canWiden = showMe !== "everyone" || languages.length > 0 || topics.length > 0;
  const nobody = !me.demo && hidden === 0 && skipped === 0;

  async function lookAgain() {
    await seeSkipped({ token });
    onLookAgain();
  }

  async function attempt(action: () => Promise<unknown>) {
    try {
      await action();
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  const title = hidden > 0 ? "No one else with these filters" : nobody ? `You're early in ${city}` : `You've seen everyone in ${city}`;

  return (
    <div className={styles.box}>
      <img className={styles.photo} src={`/cities/${me.stay.cityId}.webp`} alt="" />
      <h2>{title}</h2>
      {nobody && <p>Nobody new here yet. See how it works with simulated people, or bring your friends in.</p>}
      {hidden > 0 && (
        <>
          <p>{`${people(hidden)} hidden by your filters.`}</p>
          {canWiden ? <Button onClick={() => attempt(onShowEveryone)}>Show everyone</Button> : <Button onClick={onFilters}>Open filters</Button>}
        </>
      )}
      {skipped > 0 && (
        <Button variant={hidden > 0 ? "light" : "primary"} onClick={() => attempt(lookAgain)}>
          {`Look again at ${people(skipped)} you skipped`}
        </Button>
      )}
      {me.demo ? (
        <Button variant={hidden + skipped > 0 ? "light" : "primary"} onClick={() => setPanel("demo")}>
          Try another city
        </Button>
      ) : (
        <>
          <Button variant={nobody ? "primary" : "light"} onClick={() => setPanel("demo")}>
            Try the demo
          </Button>
          <Button variant="light" onClick={() => setPanel("invite")}>
            Invite a friend
          </Button>
        </>
      )}
      {!nobody && (
        <Button variant="link" onClick={() => navigate("/matches")}>
          Go to your matches
        </Button>
      )}
      {!me.demo && me.suggestLocalCity && <LocalSuggestion cityId={me.suggestLocalCity} />}
      {error && <p className="error" role="alert">{error}</p>}
      {panel === "demo" && <DemoChoice cityId={me.demo ? undefined : me.stay.cityId} onClose={() => setPanel(null)} />}
      {panel === "invite" && <InviteQr me={me} onClose={() => setPanel(null)} />}
    </div>
  );
}
