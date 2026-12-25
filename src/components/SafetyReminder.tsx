import { useEffect, useState } from "react";
import { markSeen, readSeen } from "../lib/seen";
import { Button } from "./Button";
import { SAFETY_DELAY_MS } from "./motion";
import { Sheet } from "./Sheet";

export const SAFETY_LINE = "Meet in public. Tell a friend.";

/** Shown the first time a mission locks for someone, on whichever screen they are. */
export function SafetyReminder({ token }: { token: string }) {
  const [open, setOpen] = useState(false);

  // First let them enjoy that they have a plan.
  useEffect(() => {
    if (readSeen("mylocal.safety", token).has("shown")) return;
    const timer = setTimeout(() => setOpen(true), SAFETY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [token]);

  if (!open) return null;

  function close() {
    markSeen("mylocal.safety", token, "shown");
    setOpen(false);
  }

  return (
    <Sheet title={SAFETY_LINE} onClose={close}>
      <p>Somewhere with people around, at least the first time. Your first mission is always in a public place.</p>
      <Button onClick={close}>Got it</Button>
    </Sheet>
  );
}
