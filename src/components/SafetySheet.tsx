import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { REPORT_REASONS } from "../../shared/catalog";
import { BLOCK_IN_MARKET } from "../../shared/market/texts";
import { BLOCK_IN_PLAN } from "../../shared/plans/texts";
import { errorText } from "../lib/errors";
import { Button } from "./Button";
import { Choice } from "./Choice";
import { ConfirmSheet } from "./ConfirmSheet";
import { Sheet } from "./Sheet";

type Props = {
  token: string;
  profileId: Id<"profiles">;
  name: string;
  /** Set where there is a match to close. */
  matchId?: Id<"matches">;
  onDone: () => void;
  onClose: () => void;
};

const PROMISE = "They won't know. We'll also hide you from each other.";

export function SafetySheet({ token, profileId, name, matchId, onDone, onClose }: Props) {
  const unmatch = useMutation(api.matches.unmatch);
  const block = useMutation(api.safety.block);
  const report = useMutation(api.safety.report);
  const [step, setStep] = useState<"menu" | "unmatch" | "block" | "report">("menu");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  async function act(action: () => Promise<unknown>) {
    await action();
    onDone();
  }

  async function sendReport() {
    try {
      await act(() => report({ token, profileId, reason }));
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  if (step === "unmatch" && matchId) {
    return (
      <ConfirmSheet
        key="unmatch"
        title={`Unmatch ${name}?`}
        body="The chat closes for both of you."
        confirm="Unmatch"
        keep="Stay"
        onConfirm={() => act(() => unmatch({ token, matchId }))}
        onClose={onClose}
      />
    );
  }
  if (step === "block") {
    return (
      <ConfirmSheet
        key="block"
        title={`Block ${name}?`}
        body={`${PROMISE} ${BLOCK_IN_PLAN} ${BLOCK_IN_MARKET}`}
        confirm="Block"
        keep="Cancel"
        onConfirm={() => act(() => block({ token, profileId }))}
        onClose={onClose}
      />
    );
  }
  if (step === "report") {
    return (
      <Sheet key="report" title={`Report ${name}`} onClose={onClose}>
        <Choice label="Reason" options={REPORT_REASONS} value={reason} onChange={setReason} columns={1} />
        <p>{`${PROMISE} ${BLOCK_IN_PLAN} ${BLOCK_IN_MARKET}`}</p>
        <Button variant="danger" disabled={!reason} onClick={sendReport}>
          Report
        </Button>
        {error && <p className="error" role="alert">{error}</p>}
      </Sheet>
    );
  }
  return (
    <Sheet key="menu" title={name} onClose={onClose}>
      {matchId && (
        <Button variant="danger" onClick={() => setStep("unmatch")}>
          Unmatch
        </Button>
      )}
      <Button variant="light" onClick={() => setStep("block")}>
        Block
      </Button>
      <Button variant="light" onClick={() => setStep("report")}>
        Report
      </Button>
    </Sheet>
  );
}
