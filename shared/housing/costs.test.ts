import { describe, expect, it } from "vitest";
import { chargeText, dayText, hasOpenCosts, knownSubtotal, oneOffText } from "./costs.ts";
import type { Charge, Costs } from "./types.ts";

const costs = (condo: Charge, utilities: Charge): Costs => ({ condo, utilities, depositCents: 120_000, feeCents: 50_000 });

describe("monthly costs", () => {
  it("adds only certain monthly extras, never the deposit or the fee", () => {
    const partial = costs({ type: "fixed", cents: 8_000 }, { type: "unknown" });
    expect(knownSubtotal(60_000, partial)).toBe(68_000);
    expect(hasOpenCosts(partial)).toBe(true);
  });

  it("shows no subtotal for included, estimated, zero or unknown extras", () => {
    for (const charge of [{ type: "included" }, { type: "estimate", cents: 9_000 }, { type: "fixed", cents: 0 }, { type: "unknown" }, { type: "excluded" }] as Charge[]) {
      expect(knownSubtotal(60_000, costs(charge, charge)), charge.type).toBeNull();
    }
    expect(hasOpenCosts(costs({ type: "included" }, { type: "fixed", cents: 0 }))).toBe(false);
  });

  it("keeps unknown apart from zero", () => {
    expect([chargeText({ type: "unknown" }), chargeText({ type: "fixed", cents: 0 }), oneOffText(undefined), oneOffText(0)]).toEqual(["Not provided", "€0 / month", "Not provided", "€0 once"]);
    expect(chargeText({ type: "estimate", cents: 9_050 })).toBe("About €90.50 / month, an estimate");
  });

  it("writes a day without moving it across time zones", () => {
    expect([dayText("2027-02-01"), dayText(null)]).toEqual(["1 February 2027", "Not provided"]);
  });
});
