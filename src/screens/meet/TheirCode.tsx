import { useCallback, useState, type FormEvent } from "react";
import { CODE_LENGTH } from "../../../shared/limits";
import { cleanCode, readStampLink } from "../../../shared/stampCode";
import { Button } from "../../components/Button";
import { Field } from "../../components/Field";
import styles from "./Meet.module.css";
import { Scanner } from "./Scanner";

type Props = { missionId: string; name: string; onCode: (code: string) => Promise<void> };

export function TheirCode({ missionId, name, onCode }: Props) {
  const [typed, setTyped] = useState("");
  const [note, setNote] = useState("");
  const ready = cleanCode(typed).length === CODE_LENGTH;

  const read = useCallback(
    (text: string) => {
      const link = readStampLink(text);
      if (link?.missionId === missionId) void onCode(link.code);
      else setNote("That's a different QR code.");
    },
    [missionId, onCode],
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    if (ready) void onCode(typed);
  }

  return (
    <>
      <p>{`Point the camera at the code on ${name}'s phone.`}</p>
      <Scanner onRead={read} />
      {note && <p role="status">{note}</p>}
      <form className={styles.form} onSubmit={submit}>
        <Field label="Or type the 6 characters">
          <input
            className={styles.typed}
            value={typed}
            maxLength={CODE_LENGTH + 2}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => setTyped(event.target.value.toUpperCase())}
          />
        </Field>
        <Button type="submit" disabled={!ready}>
          Stamp it
        </Button>
      </form>
    </>
  );
}
