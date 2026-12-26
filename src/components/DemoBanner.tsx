import { ChevronDown, FlaskConical } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { errorText } from "../lib/errors";
import { useSession } from "../lib/session";
import { Button } from "./Button";
import styles from "./DemoBanner.module.css";
import { DemoChoice } from "./DemoChoice";
import { InviteQr } from "./InviteQr";
import { Sheet } from "./Sheet";

export function DemoBanner() {
  const { me, exitDemo, resetDemo } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState<"menu" | "invite" | "city" | null>(null);
  const [error, setError] = useState("");
  const onHousing = useLocation().pathname.startsWith("/housing");

  function close() {
    // A fresh visit deals the cards again, so whoever just joined is on top.
    if (open === "invite") navigate("/discover");
    setOpen(null);
  }

  async function reset() {
    try {
      await resetDemo();
      setOpen(null);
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
      <button type="button" className={styles.banner} onClick={() => setOpen("menu")}>
        <FlaskConical size={15} aria-hidden />
        {onHousing ? "Demo: simulated listings" : "Demo: simulated people"}
        <ChevronDown size={16} aria-hidden />
      </button>
      {open === "menu" && (
        <Sheet title="Demo" onClose={close}>
          <p>These people and housing listings are made up. The app is real.</p>
          <Button onClick={() => setOpen("city")}>Change city or role</Button>
          <Button variant="light" onClick={() => setOpen("invite")}>
            Bring a second phone
          </Button>
          <Button variant="light" onClick={reset}>
            Reset demo
          </Button>
          <Button variant="link" onClick={exit}>
            Exit demo
          </Button>
          {error && <p className="error" role="alert">{error}</p>}
        </Sheet>
      )}
      {open === "city" && <DemoChoice key="city" cityId={me?.stay.cityId} onClose={close} />}
      {open === "invite" && me && <InviteQr key="qr" me={me} onClose={close} />}
    </>
  );
}
