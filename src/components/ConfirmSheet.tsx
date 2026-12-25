import { useState } from "react";
import { errorText } from "../lib/errors";
import { Button } from "./Button";
import { Sheet } from "./Sheet";

type Props = { title: string; body: string; confirm: string; keep: string; onConfirm: () => Promise<unknown>; onClose: () => void };

export function ConfirmSheet({ title, body, confirm, keep, onConfirm, onClose }: Props) {
  const [error, setError] = useState("");

  async function run() {
    try {
      await onConfirm();
      onClose();
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <Sheet title={title} onClose={onClose}>
      <p>{body}</p>
      <Button variant="danger" onClick={run}>
        {confirm}
      </Button>
      <Button variant="light" onClick={onClose}>
        {keep}
      </Button>
      {error && <p className="error" role="alert">{error}</p>}
    </Sheet>
  );
}
