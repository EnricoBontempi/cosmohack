import { ArrowRight, MapPinned, PlaneLanding } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { cityById, type CityId, type Role } from "../../shared/catalog";
import { errorText } from "../lib/errors";
import { useSession } from "../lib/session";
import { cityTheme } from "../lib/theme";
import { CityPicker } from "./CityPicker";
import styles from "./DemoChoice.module.css";
import { Sheet } from "./Sheet";

/** "Try the demo" only asks where, and who you want to be. */
export function DemoChoice({ cityId = "milan", to = "/discover", onClose }: { cityId?: CityId; to?: string; onClose: () => void }) {
  const { me, startDemo } = useSession();
  const navigate = useNavigate();
  const [city, setCity] = useState<CityId>(cityId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const cityName = cityById(city)!.name;
  const roles = [
    { role: "new", name: "New here", what: "Meet Locals who know their way around.", Icon: PlaneLanding },
    { role: "local", name: "Local", what: `Show ${cityName} to someone who just landed.`, Icon: MapPinned },
  ] as const;

  async function start(role: Role) {
    setBusy(true);
    try {
      await startDemo(role, { cityId: city });
      onClose();
      navigate(to);
    } catch (failure) {
      setError(errorText(failure));
      setBusy(false);
    }
  }

  return (
    <Sheet title={me?.demo ? "Change city or role" : "Try the demo"} onClose={onClose}>
      <h3>Pick a city</h3>
      <CityPicker value={city} onChange={setCity} />
      <h3>{`In ${cityName}, you are…`}</h3>
      <div className={styles.roles} style={cityTheme(city)}>
        {roles.map(({ role, name, what, Icon }) => (
          <button key={role} type="button" className={styles.role} aria-label={name} aria-describedby={`role-${role}`} disabled={busy} onClick={() => start(role)}>
            <span className={styles.icon}>
              <Icon size={23} aria-hidden />
            </span>
            <ArrowRight className={styles.go} size={20} aria-hidden />
            <span className={styles.name}>{name}</span>
            <span id={`role-${role}`} className={styles.what}>{what}</span>
          </button>
        ))}
      </div>
      <p className="small muted">
        {me?.demo ? "This starts a new demo: your matches and stamps in this one go away." : "No sign-up. The people in the demo are made up, the app is real."}
      </p>
      {error && <p className="error" role="alert">{error}</p>}
    </Sheet>
  );
}
