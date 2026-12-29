import { useMutation } from "convex/react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { HIDDEN_NOTE } from "../../../shared/market/texts";
import { Button } from "../../components/Button";
import { errorText } from "../../lib/errors";
import { useNow } from "../../lib/useNow";
import styles from "./OwnerActions.module.css";
import { canUndoSale, statusNow, type Status } from "./status";

type Props = {
  token: string;
  listing: {
    listingId: Id<"listings">;
    status: Status;
    version: number;
    closedAt: number | null;
    expiresAt: number;
    hidden: boolean;
  };
  onRemove: () => void;
};

/** What whoever sells can do now, on the page of the listing and in My items. */
export function OwnerActions({ token, listing, onRemove }: Props) {
  const navigate = useNavigate();
  const setStatus = useMutation(api.market.setStatus);
  const now = useNow(15_000);
  const [error, setError] = useState("");
  const status = statusNow(listing.status, listing.expiresAt, now);
  const edit = `/market/${listing.listingId}/edit`;

  async function move(to: "available" | "reserved" | "sold") {
    setError("");
    try {
      await setStatus({ token, listingId: listing.listingId, status: to, version: listing.version });
    } catch (failure) {
      setError(errorText(failure));
    }
  }

  const button = (label: string, to: "available" | "reserved" | "sold", variant: "primary" | "light" = "light") => (
    <Button variant={variant} onClick={() => move(to)}>
      {label}
    </Button>
  );

  function actions() {
    if (listing.hidden) {
      return (
        <>
          <p className={styles.note}>{HIDDEN_NOTE}</p>
          <Button variant="danger" onClick={onRemove}>
            Remove
          </Button>
        </>
      );
    }
    if (status === "expired") return <Button onClick={() => navigate(edit)}>Renew</Button>;
    if (status === "sold") return canUndoSale(listing.closedAt, now) ? button("Make available again", "available") : null;
    return (
      <>
        <Button onClick={() => navigate(edit)}>Edit</Button>
        <div className={styles.pair}>
          {status === "available" ? button("Mark as reserved", "reserved") : button("Make available again", "available")}
          {button("Mark as sold", "sold")}
        </div>
      </>
    );
  }

  return (
    <div className={styles.actions}>
      {error && <p className="error" role="alert">{error}</p>}
      {actions()}
    </div>
  );
}
