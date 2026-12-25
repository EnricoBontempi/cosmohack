import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { APP_NAME } from "../../../shared/brand";
import { CITIES, type Role } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { Label } from "../../components/Label";
import { Sheet } from "../../components/Sheet";
import { errorText } from "../../lib/errors";
import { setMode, useSession } from "../../lib/session";
import styles from "./Landing.module.css";

export function Landing() {
  const { startDemo } = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState("");
  const city = CITIES.find((c) => c.key === params.get("city")) ?? CITIES[0];

  async function tryDemo(role: Role) {
    try {
      await startDemo(role);
      navigate("/discover");
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  function start() {
    setMode("real");
    navigate({ pathname: "/join", search: params.toString() });
  }

  return (
    <main className={styles.landing} style={{ backgroundImage: `url(/cities/${city.key}.svg)` }}>
      <h1 className={styles.name}>{APP_NAME}</h1>
      <Label className={styles.headline}>New city. Pick your people.</Label>
      <div className={styles.actions}>
        <Button onClick={start}>Start</Button>
        <Button variant="light" onClick={() => setChoosing(true)}>
          Try the demo
        </Button>
      </div>
      {choosing && (
        <Sheet title="Try the demo" onClose={() => setChoosing(false)}>
          <Button onClick={() => tryDemo("new")}>New here</Button>
          <Button variant="light" onClick={() => tryDemo("local")}>
            Local
          </Button>
          {error && <p className="error" role="alert">{error}</p>}
        </Sheet>
      )}
    </main>
  );
}
