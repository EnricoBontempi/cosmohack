import { useState } from "react";
import { useNavigate } from "react-router";
import { errorText } from "../lib/errors";
import { useSession } from "../lib/session";
import { Button } from "./Button";
import { CityQr } from "./CityQr";
import styles from "./DemoBanner.module.css";
import { Sheet } from "./Sheet";

export function DemoBanner() {
  const { me, exitDemo, resetDemo } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState("");

  function close() {
    setOpen(false);
    if (!inviting) return;
    setInviting(false);
    // A fresh visit deals the cards again, so whoever just joined is on top.
    navigate("/discover");
  }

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
      {open && !inviting && (
        <Sheet title="Demo" onClose={close}>
          <p>These people are made up. The app is real.</p>
          <Button onClick={() => setInviting(true)}>Bring a second phone</Button>
          <Button variant="light" onClick={reset}>
            Reset demo
          </Button>
          <Button variant="light" onClick={exit}>
            Exit demo
          </Button>
          {error && <p className="error" role="alert">{error}</p>}
        </Sheet>
      )}
      {open && inviting && me && (
        <Sheet key="qr" title="Bring a second phone" onClose={close}>
          <CityQr me={me} />
        </Sheet>
      )}
    </>
  );
}
