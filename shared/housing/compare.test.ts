import { describe, expect, it } from "vitest";
import { compareColumns, compareRows } from "./compare.ts";
import { sampleSnapshots } from "./fixtures.ts";

const [{ offers: fromA }, { offers: fromB }] = sampleSnapshots();
const [a1] = fromA;
const [b1] = fromB;

describe("comparing saved homes", () => {
  const item = (groupKey: string, ...offers: (typeof a1)[]) => ({ groupKey, offers });

  it("keeps the order of choosing, counts the lost ones and says when another source took over", () => {
    const choices = [
      { groupKey: "sample-b:B1", offer: "sample-b:B1" },
      { groupKey: "sample-a:A1", offer: "sample-a:A1" },
      { groupKey: "sample-a:A2", offer: "sample-a:A2" },
    ];
    const { columns, lost } = compareColumns(choices, [item("sample-a:A1", b1, a1), item("sample-a:A2")]);
    expect(columns.map((c) => [c.offer.externalId, c.replaces])).toEqual([["B1", null], ["B1", "sample-a:A1"]]);
    expect(lost).toBe(1);
  });

  it("lists facts, including unknown ones, for every destination", () => {
    const offers = [a1, b1].map((offer) => ({ ...offer, zone: offer.zone ?? null, availableFrom: offer.availableFrom ?? null, position: offer.position ?? null, sourceUpdatedAt: null, checkedAt: Date.UTC(2027, 0, 9), notes: offer === a1 ? ["For women only", "Minimum stay: 12 months"] : [] }));
    const rows = compareRows(offers, [{ id: "x", name: "Campus", lat: 45.4785, lng: 9.2329 }]);
    const cells = Object.fromEntries(rows.map((row) => [row.name, row.cells]));
    expect(cells["Known monthly subtotal"]).toEqual(["€680. Other costs unknown or may vary.", "No certain extras"]);
    expect(cells["Agency or admin fee"]).toEqual(["Not provided", "Not provided"]);
    expect(cells["Campus"][0]).toBe("Straight-line distance: 0.0 km");
    expect(cells["Conditions"]).toEqual(["For women only. Minimum stay: 12 months", "Not provided"]);
    expect(cells["Last checked"][0]).toBe("9 January 2027");
    expect(cells["Position"]).toEqual(["Exact", "Exact"]);
  });
});
