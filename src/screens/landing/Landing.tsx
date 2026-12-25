import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { APP_NAME } from "../../../shared/brand";
import { CITIES } from "../../../shared/catalog";
import { Button } from "../../components/Button";
import { DemoChoice } from "../../components/DemoChoice";
import { Label } from "../../components/Label";
import { setMode } from "../../lib/session";
import styles from "./Landing.module.css";

export function Landing() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [choosing, setChoosing] = useState(false);
  const city = CITIES.find((c) => c.key === params.get("city")) ?? CITIES[0];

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
      {choosing && <DemoChoice onClose={() => setChoosing(false)} />}
    </main>
  );
}
