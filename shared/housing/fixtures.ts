import { fromSourceA, fromSourceB, type RawA, type RawB } from "./normalize.ts";
import { samplePath } from "./sources.ts";
import type { Offer, Photo } from "./types.ts";

// Every home here is made up: invented prices, and drawings instead of pictures.
const drawing = (name: string, alt: string): Photo => ({ path: `/housing/${name}.svg`, alt, credit: "Drawing, not a real home" });

const A = { city: "Milano", currency: "EUR", period: "month" } as const;
const B = { town: "Milan", currency: "EUR", billing: "monthly" } as const;

const room = drawing("room", "Drawing of a room with a bed and a desk");
const living = drawing("apartment", "Drawing of an apartment with a sofa and a table");
const kitchen = drawing("kitchen", "Drawing of a kitchen");
const bathroom = drawing("bathroom", "Drawing of a bathroom");

export const SAMPLE_A: RawA[] = [
  {
    ...A, id: "A1", type: "room", position: { lat: 45.4785, lng: 9.2329, precision: "precise" }, price_cents: 60_000, district: "Città Studi", link: samplePath("sample-a", "A1"), photos: [room, kitchen],
    condo: { type: "fixed", cents: 8_000 }, utilities: { type: "unknown" }, deposit_cents: 120_000, available_from: "2027-02-01", updated_at: Date.UTC(2026, 11, 20),
  },
  {
    ...A, id: "A2", type: "flat", position: { lat: 45.452, lng: 9.205, precision: "approximate" }, price_cents: 110_000, district: "Porta Romana", link: samplePath("sample-a", "A2"), photos: [living, kitchen, bathroom],
    condo: { type: "included" }, utilities: { type: "estimate", cents: 9_000 }, deposit_cents: 220_000, fee_cents: 0, available_from: "2027-03-01",
  },
  // No link to its own page: it must never be shown.
  { ...A, id: "A0", type: "room", price_cents: 40_000, district: "Lambrate" },
];

export const SAMPLE_B: RawB[] = [
  {
    ...B, reference: "B1", geo: { lat: 45.451, lng: 9.172, precision: "precise" }, category: "PRIVATE_ROOM", rent: "750.00", area: "Navigli", page: samplePath("sample-b", "B1"), images: [room, bathroom],
    condo_fees: { type: "included" }, bills: { type: "included" }, deposit: "1500.00",
  },
  {
    ...B, reference: "B2", category: "ENTIRE_HOME", rent: "950.00", area: "Bovisa", page: samplePath("sample-b", "B2"), images: [living],
    condo_fees: { type: "excluded" }, bills: { type: "fixed", cents: 6_000 }, agency_fee: "950.00",
  },
];

const present = (offers: (Offer | null)[]) => offers.filter((offer) => offer !== null);

/** The two sample snapshots, each through the adapter of its own format. */
export const sampleSnapshots = () => [
  { source: "sample-a" as const, offers: present(SAMPLE_A.map((raw) => fromSourceA(raw))) },
  { source: "sample-b" as const, offers: present(SAMPLE_B.map((raw) => fromSourceB(raw))) },
];
