import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Choice } from "../../components/Choice";
import { Sheet } from "../../components/Sheet";
import { errorText } from "../../lib/errors";
import { MyCode } from "./MyCode";
import { TheirCode } from "./TheirCode";

const SIDES = [
  { key: "show", label: "Show my code" },
  { key: "scan", label: "Scan theirs" },
];

const ANSWERS = {
  stamped: "",
  wrong: "That's not the code. Check it and try again.",
  expired: "That code isn't valid any more. Ask for a new one.",
};

type Props = { token: string; missionId: Id<"missions">; name: string; simulated: boolean; onClose: () => void };

/** The proof that two people are in the same place: one screen, one camera. */
export function MeetSheet({ token, missionId, name, simulated, onClose }: Props) {
  const redeem = useMutation(api.missions.redeemCode);
  const [side, setSide] = useState("show");
  const [error, setError] = useState("");

  function turn(next: string) {
    setSide(next);
    setError("");
  }

  async function enter(code: string) {
    setError("");
    try {
      const { result } = await redeem({ token, missionId, code });
      setError(ANSWERS[result]);
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <Sheet title={`You and ${name}, together`} onClose={onClose}>
      {!simulated && <Choice label="Who scans" options={SIDES} value={side} onChange={turn} />}
      {side === "show" ? <MyCode token={token} missionId={missionId} name={name} simulated={simulated} /> : <TheirCode missionId={missionId} name={name} onCode={enter} />}
      {error && <p className="error" role="alert">{error}</p>}
    </Sheet>
  );
}
