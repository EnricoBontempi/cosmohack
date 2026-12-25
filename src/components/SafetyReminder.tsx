import { useState } from "react";
import { markSeen, readSeen } from "../lib/seen";
import { Button } from "./Button";
import { Sheet } from "./Sheet";

export const SAFETY_LINE = "Meet in public. Tell a friend.";

/** Shown the first time a mission locks for someone, on whichever screen they are. */
export function SafetyReminder({ token }: { token: string }) {
  const [open, setOpen] = useState(() => !readSeen("mylocal.safety", token).has("shown"));
  if (!open) return null;

  function close() {
    markSeen("mylocal.safety", token, "shown");
    setOpen(false);
  }

  return (
    <Sheet title={SAFETY_LINE} onClose={close}>
      <Button onClick={close}>Got it</Button>
    </Sheet>
  );
}
