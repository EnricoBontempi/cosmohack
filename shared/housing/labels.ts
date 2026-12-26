import type { Kind } from "./types.ts";

export const KIND_LABELS: Record<Kind, string> = { room: "Private room", apartment: "Entire apartment" };

export function euros(cents: number): string {
  return `€${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 === 0 ? 0 : 2 })}`;
}
