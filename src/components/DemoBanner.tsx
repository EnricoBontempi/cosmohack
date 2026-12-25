import { useState } from "react";
import { useNavigate } from "react-router";
import { errorText } from "../lib/errors";
import { useSession } from "../lib/session";
import { Button } from "./Button";
import styles from "./DemoBanner.module.css";
import { Sheet } from "./Sheet";

export function DemoBanner() {
  const { exitDemo, resetDemo } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  async function reset() {
    try {
      await resetDemo();
      setOpen(false);
      navigate("/discover");
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  function exit() {
    exitDemo();
    navigate("/");
  }

  return (
    <>
      <button type="button" className={styles.banner} onClick={() => setOpen(true)}>
        Demo: simulated people
      </button>
      {open && (
        <Sheet title="Demo" onClose={() => setOpen(false)}>
          <p>These people are made up. The app is real.</p>
          <Button onClick={reset}>Reset demo</Button>
          <Button variant="light" onClick={exit}>
            Exit demo
          </Button>
          {error && <p className="error" role="alert">{error}</p>}
        </Sheet>
      )}
    </>
  );
}
