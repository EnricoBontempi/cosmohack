import { useMutation } from "convex/react";
import { FlaskConical, Heart, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import { APP_NAME } from "../../../shared/brand";
import { ConfirmSheet } from "../../components/ConfirmSheet";
import { DemoChoice } from "../../components/DemoChoice";
import { SectionBar } from "../../components/SectionBar";
import { TopBar } from "../../components/TopBar";
import { rememberSection } from "../../lib/section";
import { forgetToken, useSession } from "../../lib/session";
import styles from "./Profile.module.css";
import { Row } from "./Row";

/** Looking for a home needs no profile. This says what we hold about somebody without one, and lets them delete it. */
export function Guest() {
  const { token } = useSession();
  const navigate = useNavigate();
  const forgetSaved = useMutation(api.housing.forgetSaved);
  const [open, setOpen] = useState<"demo" | "forget" | null>(null);

  async function forget() {
    if (token) await forgetSaved({ token });
    forgetToken();
    navigate("/");
  }

  return (
    <>
      <SectionBar />
      <TopBar title="You're a guest" />
      <main className="screen">
        <p>
          {`Housing works without a profile. The homes you save belong to this browser: clear its data and they are gone. ${APP_NAME} asks for a profile, because other people see it. Make one here and your saved homes stay.`}
        </p>
        <ul className={styles.rows}>
          <Row Icon={UserPlus} label="Create my profile" onClick={() => {
            rememberSection("meet");
            navigate("/join");
          }} />
          <Row Icon={FlaskConical} label="Try the demo" onClick={() => setOpen("demo")} />
          <Row Icon={Heart} label="Saved homes" onClick={() => navigate("/housing/saved")} />
          <Row Icon={Trash2} label="Forget my saved homes" onClick={() => setOpen("forget")} />
        </ul>
      </main>
      {open === "demo" && <DemoChoice onClose={() => setOpen(null)} />}
      {open === "forget" && (
        <ConfirmSheet
          title="Forget my saved homes"
          body="This deletes the homes you saved. It is all we hold about you. No undo."
          confirm="Forget them"
          keep="Cancel"
          onConfirm={forget}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
