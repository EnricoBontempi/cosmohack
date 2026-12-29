import { useMutation } from "convex/react";
import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { api } from "../../../convex/_generated/api";
import { cityById } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { TopBar } from "../../components/TopBar";
import { errorText } from "../../lib/errors";
import { lastSection, SECTION_HOME } from "../../lib/section";
import { useSession, type Me } from "../../lib/session";
import { cityError, emptyCity, missingText, stayData, type CityDraft } from "../join/draft";
import { cityTheme } from "../../lib/theme";
import { StepCity } from "../join/StepCity";
import { TopicPicker } from "../join/StepPrompts";
import styles from "./Profile.module.css";

/** What was saved last time for this city, if anything. */
function savedCity(me: Me, cityId: string) {
  const stay = me.stays.find((s) => s.cityId === cityId);
  const empty = emptyCity(cityById(cityId)?.key);
  if (!stay) return { city: empty, topics: [] };
  const { role, university, arriveMonth, leaveMonth, topics } = stay;
  return {
    city: { ...empty, role, university, arriveMonth: arriveMonth ?? empty.arriveMonth, leaveMonth: leaveMonth ?? empty.leaveMonth },
    topics,
  };
}

export function ChangeCity() {
  const { token, me } = useSession();
  return me ? <Editor token={token!} me={me} /> : null;
}

function Editor({ token, me }: { token: string; me: Me }) {
  const navigate = useNavigate();
  // A plan of another city asks to come back to it.
  const { state } = useLocation() as { state: { back?: string } | null };
  const setStay = useMutation(api.profiles.setStay);
  const [params] = useSearchParams();
  const asLocal = cityById(params.get("local") ?? "")?.key;
  const [draft, setDraft] = useState(() => {
    const saved = savedCity(me, asLocal ?? cityById(params.get("to") ?? "")?.key ?? me.stay.cityId);
    return asLocal ? { ...saved, city: { ...saved.city, role: "local" } } : saved;
  });
  const [error, setError] = useState("");

  function changeCity(city: CityDraft) {
    setDraft(city.cityId === draft.city.cityId ? { ...draft, city } : savedCity(me, city.cityId));
  }

  async function save() {
    setError("");
    try {
      await setStay({ token, ...stayData(draft.city, draft.topics) });
      navigate(state?.back ?? SECTION_HOME[lastSection()]);
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  const missing = cityError(draft.city) ?? (draft.topics.length > 0 ? null : "topics");

  return (
    <div className={styles.page} style={cityTheme(draft.city.cityId)}>
      <TopBar title="Change city" back="/profile" />
      <main className="screen">
        <StepCity value={draft.city} onChange={changeCity} />
        <TopicPicker role={draft.city.role} value={draft.topics} onChange={(topics) => setDraft({ ...draft, topics })} />
        {error && <p className="error" role="alert">{error}</p>}
      </main>
      <footer className={styles.footer}>
        {missing && <p className={styles.missing} role="status">{missingText(missing)}</p>}
        <Button disabled={missing !== null} onClick={save}>
          Save
        </Button>
      </footer>
    </div>
  );
}
