import { chargeText, dayText, hasOpenCosts, knownSubtotal, oneOffText } from "./costs.ts";
import { distanceText } from "./distance.ts";
import { euros, KIND_LABELS } from "./labels.ts";
import type { Destination } from "./points.ts";
import { offerKey, type Costs, type Kind, type Position } from "./types.ts";

export const COMPARE_MIN = 2;
export const COMPARE_MAX = 3;

/** One chosen home: its group, and the offer that stood for it when it was chosen. */
export type Choice = { groupKey: string; offer: string };

type Listed = { source: string; externalId: string };
type Item<O extends Listed> = { groupKey: string; offers: O[] };

/** The saved home a choice is about, even if its group has changed since. */
export const isChoiceOf = (choice: Choice, item: Item<Listed>) => item.groupKey === choice.groupKey || item.offers.some((offer) => offerKey(offer) === choice.offer);

/**
 * Each choice against what is saved now. A home with no offer left is `lost`;
 * `replaces` names the offer that was there when another one has taken its place.
 */
export function compareColumns<O extends Listed>(choices: Choice[], saved: Item<O>[]) {
  const columns: { offer: O; replaces: string | null }[] = [];
  let lost = 0;
  for (const choice of choices) {
    const offer = saved.find((item) => isChoiceOf(choice, item))?.offers[0];
    if (offer) columns.push({ offer, replaces: offerKey(offer) === choice.offer ? null : choice.offer });
    else lost++;
  }
  return { columns, lost };
}

type Comparable = {
  kind: Kind;
  zone: string | null;
  rentCents: number;
  costs: Costs;
  availableFrom: string | null;
  position: Position | null;
  sourceUpdatedAt: number | null;
  checkedAt: number;
  notes: string[];
};

function subtotalText({ rentCents, costs }: Comparable): string {
  const subtotal = knownSubtotal(rentCents, costs);
  const text = subtotal === null ? "No certain extras" : euros(subtotal);
  return hasOpenCosts(costs) ? `${text}. Other costs unknown or may vary.` : text;
}

function precisionText({ position }: Comparable): string {
  if (position?.precision === "precise") return "Exact";
  return position?.precision === "approximate" ? "Area only" : "Not provided";
}

/** Facts side by side, in a fixed order. Nothing is ranked: incomplete amounts can't be. */
export function compareRows(offers: Comparable[], destinations: Destination[]) {
  const rows: [string, (offer: Comparable) => string][] = [
    ["Type", (offer) => KIND_LABELS[offer.kind]],
    ["Area", (offer) => offer.zone ?? "Milan"],
    ["Rent per month", (offer) => euros(offer.rentCents)],
    ["Condo fees", (offer) => chargeText(offer.costs.condo)],
    ["Utilities", (offer) => chargeText(offer.costs.utilities)],
    ["Known monthly subtotal", subtotalText],
    ["Deposit", (offer) => oneOffText(offer.costs.depositCents)],
    ["Agency or admin fee", (offer) => oneOffText(offer.costs.feeCents)],
    ["Conditions", (offer) => offer.notes.join(". ") || "Not provided"],
    ["Available from", (offer) => dayText(offer.availableFrom)],
    ...destinations.map((to): [string, (offer: Comparable) => string] => [to.name, (offer) => distanceText(offer.position, to)]),
    ["Position", precisionText],
    ["Source updated", (offer) => dayText(offer.sourceUpdatedAt)],
    ["Last checked", (offer) => dayText(offer.checkedAt)],
  ];
  return rows.map(([name, cell]) => ({ name, cells: offers.map(cell) }));
}
