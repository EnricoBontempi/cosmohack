import { LISTING_CHAT_AFTER_MS } from "../../../shared/limits";

export type Status = "available" | "reserved" | "sold" | "expired" | "removed";

const LABELS: Record<Status, string> = {
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
  expired: "Expired",
  removed: "Removed",
};

/** A listing past its last day is over even before the server has swept it. */
export const statusNow = (status: Status, expiresAt: number, now: number): Status =>
  (status === "available" || status === "reserved") && expiresAt <= now ? "expired" : status;

export const statusLabel = (status: Status) => LABELS[status];

/** A sale can be undone for a week. */
export const canUndoSale = (closedAt: number | null, now: number) => closedAt !== null && closedAt + LISTING_CHAT_AFTER_MS > now;
