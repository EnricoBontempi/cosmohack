import { useMutation } from "convex/react";
import { ImageUp } from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { api } from "../../../convex/_generated/api";
import { Button } from "../../components/Button";
import { Sheet } from "../../components/Sheet";
import { StudentBadge } from "../../components/StudentBadge";
import { errorText } from "../../lib/errors";
import styles from "./StudentSheet.module.css";

type Props = { token: string; on: boolean; onClose: () => void };

/** The shape of a real student check, without the check. The picture is only shown: no code here reads or sends it. */
export function StudentSheet({ token, on, onClose }: Props) {
  const setBadge = useMutation(api.profiles.setStudentBadge);
  const [picture, setPicture] = useState("");
  const [error, setError] = useState("");

  useEffect(() => () => URL.revokeObjectURL(picture), [picture]);

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) setPicture(URL.createObjectURL(file));
  }

  async function change(next: boolean) {
    setError("");
    try {
      await setBadge({ token, on: next });
      setPicture("");
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <Sheet title="Student badge" onClose={onClose}>
      <p className={styles.notice}>
        <strong>Simulated in this trial version.</strong> Nobody checks the picture. It stays on your phone: we don't upload it and we don't save it.
      </p>
      {on ? (
        <>
          <StudentBadge />
          <p>It shows on your card, with the word "simulated".</p>
          <Button variant="light" onClick={() => change(false)}>
            Remove the badge
          </Button>
        </>
      ) : (
        <>
          <p>Add a screenshot of your university portal and get the badge.</p>
          <label className={styles.pick}>
            {picture ? <img src={picture} alt="Your screenshot" /> : <ImageUp size={26} aria-hidden />}
            {picture ? "Choose another one" : "Choose a screenshot"}
            <input className="visuallyHidden" type="file" accept="image/*" onChange={choose} />
          </label>
          <Button disabled={!picture} onClick={() => change(true)}>
            Get the badge
          </Button>
          {!picture && (
            <Button variant="link" onClick={() => setPicture("/sample-portal.svg")}>
              Use a sample screenshot
            </Button>
          )}
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </Sheet>
  );
}
