import { euros } from "./labels.ts";
import type { Charge, Costs } from "./types.ts";

/**
 * Rent plus the extras that are certain and monthly, or null when there are none.
 * Estimates, unknowns, deposits and fees are never added.
 */
export function knownSubtotal(rentCents: number, { condo, utilities }: Costs): number | null {
  const extras = [condo, utilities].reduce((sum, charge) => sum + (charge.type === "fixed" ? charge.cents : 0), 0);
  return extras > 0 ? rentCents + extras : null;
}

/** Whether something monthly could still come on top of what we can add up. */
export const hasOpenCosts = ({ condo, utilities }: Costs) => [condo, utilities].some(({ type }) => type === "unknown" || type === "excluded" || type === "estimate");

export function chargeText(charge: Charge): string {
  switch (charge.type) {
    case "included":
      return "Included in the rent";
    case "fixed":
      return `${euros(charge.cents)} / month`;
    case "estimate":
      return `About ${euros(charge.cents)} / month, an estimate`;
    case "excluded":
      return "Not included, no amount given";
    case "unknown":
      return "Not provided";
  }
}

export const oneOffText = (cents: number | undefined) => (cents === undefined ? "Not provided" : `${euros(cents)} once`);

export function dayText(day: string | number | null): string {
  if (day === null) return "Not provided";
  if (day === "now") return "Now";
  return new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
