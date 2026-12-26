import { describe, expect, it } from "vitest";
import { filterGroups, NO_FILTERS } from "./filter.ts";
import { SAMPLE_A, SAMPLE_B, sampleSnapshots } from "./fixtures.ts";
import { fromSourceA, fromSourceB, parseEuros } from "./normalize.ts";
import { isListingUrl } from "./sources.ts";

describe("two formats, one model", () => {
  it("reads cents from one source and decimal euros from the other", () => {
    expect(fromSourceA(SAMPLE_A[0])).toMatchObject({ source: "sample-a", externalId: "A1", kind: "room", rentCents: 60_000, cityId: "milan" });
    expect(fromSourceB(SAMPLE_B[0])).toMatchObject({ source: "sample-b", externalId: "B1", kind: "room", rentCents: 75_000 });
    expect(sampleSnapshots().flatMap(({ offers }) => offers.map((o) => o.externalId))).toEqual(["A1", "A2", "B1", "B2"]);
  });

  it("parses only unambiguous amounts", () => {
    expect([parseEuros("750"), parseEuros("750.5"), parseEuros("750.05")]).toEqual([75_000, 75_050, 75_005]);
    for (const bad of ["1.100,00", "from 750", "750-800", "", "-5"]) expect(parseEuros(bad)).toBeUndefined();
  });

  it("drops a record without its own link, or out of scope", () => {
    const good = SAMPLE_A[0];
    for (const bad of [
      { link: undefined },
      { link: "https://example.com/elsewhere" },
      { link: "javascript:alert(1)" },
      { type: "shared_bed" },
      { currency: "CHF" },
      { period: "night" },
      { price_from: true },
      { price_cents: 0 },
      { city: "Torino" },
    ]) {
      expect(fromSourceA({ ...good, ...bad }), JSON.stringify(bad)).toBeNull();
    }
    expect(fromSourceB({ ...SAMPLE_B[0], rent: "750,00" })).toBeNull();
  });

  it("keeps a missing zone missing", () => {
    expect(fromSourceA({ ...SAMPLE_A[0], district: "" })).not.toHaveProperty("zone");
  });

  it("accepts real links only on approved hosts over HTTPS", () => {
    const real = { name: "Real", sample: false, hosts: ["homes.example"] };
    const ok = (url: string) => isListingUrl(url, real, "sample-a", "1");
    expect(ok("https://homes.example/listing/1")).toBe(true);
    for (const url of ["http://homes.example/listing/1", "https://evil.example/listing/1", "https://u:p@homes.example/listing/1", "https://homes.example/", "nonsense"]) {
      expect(ok(url), url).toBe(false);
    }
  });
});

describe("filters", () => {
  const groups = sampleSnapshots().flatMap(({ offers }) => offers.map((offer) => ({ groupKey: offer.externalId, offers: [offer] })));
  const ids = (filters: Parameters<typeof filterGroups>[1]) => filterGroups(groups, filters).map(({ offer }) => (offer as { externalId?: string }).externalId);

  it("combines the kind with an inclusive maximum rent", () => {
    expect(ids(NO_FILTERS)).toEqual(["A1", "A2", "B1", "B2"]);
    expect(ids({ kind: "room", maxRentCents: 60_000 })).toEqual(["A1"]);
    expect(ids({ kind: "room", maxRentCents: 59_999 })).toEqual([]);
    expect(ids({ kind: "apartment", maxRentCents: null })).toEqual(["A2", "B2"]);
  });
});
