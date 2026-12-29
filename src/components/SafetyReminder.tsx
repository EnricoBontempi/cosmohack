import { useEffect, useState } from "react";
import { markSeen, readSeen, type SeenList } from "../lib/seen";
import { Button } from "./Button";
import { SAFETY_DELAY_MS } from "./motion";
import { Sheet } from "./Sheet";

export const SAFETY_LINE = "Meet in public. Tell a friend.";

const MISSION_ADVICE = "Somewhere with people around, at least the first time. Your first mission is always in a public place.";

type Props = { token: string; list?: SeenList; advice?: string };

/** Shown the first time a mission locks for someone, on whichever screen they are. */
export function SafetyReminder({ token, list = "mylocal.safety", advice = MISSION_ADVICE }: Props) {
  const [open, setOpen] = useState(false);

  // First let them enjoy that they have a plan.
  useEffect(() => {
    if (readSeen(list, token).has("shown")) return;
    const timer = setTimeout(() => setOpen(true), SAFETY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [token, list]);

  if (!open) return null;

  function close() {
    markSeen(list, token, "shown");
    setOpen(false);
  }

  return (
    <Sheet title={SAFETY_LINE} onClose={close}>
      <p>{advice}</p>
      <Button onClick={close}>Got it</Button>
    </Sheet>
  );
}
