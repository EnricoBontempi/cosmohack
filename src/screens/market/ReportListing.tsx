import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { LISTING_REPORT_REASONS } from "../../../shared/market/options";
import { Button } from "../../components/Button";
import { Choice } from "../../components/Choice";
import { Sheet } from "../../components/Sheet";
import { errorText } from "../../lib/errors";

type Props = { token: string; listingId: Id<"listings">; onDone: () => void; onClose: () => void };

export function ReportListing({ token, listingId, onDone, onClose }: Props) {
  const report = useMutation(api.market.report);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  async function send() {
    try {
      await report({ token, listingId, reason });
      onDone();
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  return (
    <Sheet title="Report this listing" onClose={onClose}>
      <Choice label="Reason" options={LISTING_REPORT_REASONS} value={reason} onChange={setReason} columns={1} />
      <p>You won't see this listing again.</p>
      <Button variant="danger" disabled={!reason} onClick={send}>
        Report
      </Button>
      {error && <p className="error" role="alert">{error}</p>}
    </Sheet>
  );
}
