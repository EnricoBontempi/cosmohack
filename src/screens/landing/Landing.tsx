import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { APP_NAME } from "../../../shared/brand";
import { CITIES, ROLES } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { DemoChoice } from "../../components/DemoChoice";
import { Label } from "../../components/Label";
import { errorText } from "../../lib/errors";
import { setMode, useSession } from "../../lib/session";
import styles from "./Landing.module.css";

export function Landing() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [choosing, setChoosing] = useState(false);
  const { startDemo } = useSession();
  const [error, setError] = useState("");
  const worldId = params.get("demo");
  const role = ROLES.find((r) => r === params.get("role"));
  // Once an invitation fails, the normal way in comes back.
  const invited = worldId !== null && role !== undefined && !error;
  const city = CITIES.find((c) => c.key === params.get("city")) ?? CITIES[0];

  function start() {
    setMode("real");
    navigate({ pathname: "/join", search: params.toString() });
  }

  async function join() {
    try {
      await startDemo(role!, worldId!);
      navigate("/discover");
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <main className={styles.landing} style={{ backgroundImage: `url(/cities/${city.key}.svg)` }}>
      <h1 className={styles.name}>{APP_NAME}</h1>
      <Label className={styles.headline}>New city. Pick your people.</Label>
      <div className={styles.actions}>
        {error && <p className={styles.problem} role="alert">{error}</p>}
        {invited ? (
          <Button onClick={join}>{role === "local" ? "Join the demo as a Local" : "Join the demo as New here"}</Button>
        ) : (
          <>
            <Button onClick={start}>Start</Button>
            <Button variant="light" onClick={() => setChoosing(true)}>
              Try the demo
            </Button>
          </>
        )}
      </div>
      {choosing && <DemoChoice onClose={() => setChoosing(false)} />}
    </main>
  );
}
