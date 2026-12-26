import { fromSourceA, fromSourceB, type RawA, type RawB } from "./normalize.ts";
import { samplePath } from "./sources.ts";
import type { Offer, Photo } from "./types.ts";

// Every home here is made up: invented prices, and drawings instead of pictures.
const drawing = (name: string, alt: string): Photo => ({ path: `/housing/${name}.svg`, alt, credit: "Drawing, not a real home" });

const A = { city: "Milano", currency: "EUR", period: "month" } as const;
const B = { town: "Milan", currency: "EUR", billing: "monthly" } as const;

export const SAMPLE_A: RawA[] = [
  { ...A, id: "A1", type: "room", price_cents: 60_000, district: "Città Studi", link: samplePath("sample-a", "A1"), photos: [drawing("room", "Drawing of a room with a bed and a desk")] },
  { ...A, id: "A2", type: "flat", price_cents: 110_000, district: "Porta Romana", link: samplePath("sample-a", "A2"), photos: [drawing("apartment", "Drawing of an apartment with a sofa and a kitchen")] },
  // No link to its own page: it must never be shown.
  { ...A, id: "A0", type: "room", price_cents: 40_000, district: "Lambrate" },
];

export const SAMPLE_B: RawB[] = [
  { ...B, reference: "B1", category: "PRIVATE_ROOM", rent: "750.00", area: "Navigli", page: samplePath("sample-b", "B1"), images: [drawing("room", "Drawing of a room with a bed and a desk")] },
  { ...B, reference: "B2", category: "ENTIRE_HOME", rent: "950.00", area: "Bovisa", page: samplePath("sample-b", "B2"), images: [drawing("apartment", "Drawing of an apartment with a sofa and a kitchen")] },
];

const present = (offers: (Offer | null)[]) => offers.filter((offer) => offer !== null);

/** The two sample snapshots, each through the adapter of its own format. */
export const sampleSnapshots = () => [
  { source: "sample-a" as const, offers: present(SAMPLE_A.map((raw) => fromSourceA(raw))) },
  { source: "sample-b" as const, offers: present(SAMPLE_B.map((raw) => fromSourceB(raw))) },
];
