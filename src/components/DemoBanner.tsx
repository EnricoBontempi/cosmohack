import { ChevronDown, FlaskConical } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { errorText } from "../lib/errors";
import { SECTION_HOME, sectionOf, type Section } from "../lib/section";
import { useSession } from "../lib/session";
import { Button } from "./Button";
import styles from "./DemoBanner.module.css";
import { DemoChoice } from "./DemoChoice";
import { InviteQr } from "./InviteQr";
import { Sheet } from "./Sheet";

const MADE_UP: Record<Section, string> = {
  meet: "These people and homes are made up.",
  housing: "These people and homes are made up.",
  plans: "These people and plans are made up.",
  market: "These people and listings are made up.",
};

const BANNER: Record<Section, string> = {
  meet: "Demo: simulated people",
  housing: "Demo: simulated listings",
  plans: "Demo: simulated people and plans",
  market: "Demo: simulated people and listings",
};

export function DemoBanner() {
  const { me, exitDemo, resetDemo } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState<"menu" | "invite" | "city" | null>(null);
  const [error, setError] = useState("");
  const section = sectionOf(useLocation().pathname);

  function close() {
    // A fresh visit deals the cards again, so whoever just joined is on top.
    if (open === "invite") navigate(section === "plans" || section === "market" ? SECTION_HOME[section] : "/discover");
    setOpen(null);
  }

  async function reset() {
    try {
      await resetDemo();
      setOpen(null);
      navigate(SECTION_HOME[section]);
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
        {BANNER[section]}
        <ChevronDown size={16} aria-hidden />
      </button>
      {open === "menu" && (
        <Sheet title="Demo" onClose={close}>
          <p>
            {MADE_UP[section]} The app is real. Your own profile and saved homes are kept apart.
          </p>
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
      {open === "city" && <DemoChoice key="city" cityId={me?.stay.cityId} to={SECTION_HOME[section]} onClose={close} />}
      {open === "invite" && me && <InviteQr key="qr" me={me} onClose={close} />}
    </>
  );
}
