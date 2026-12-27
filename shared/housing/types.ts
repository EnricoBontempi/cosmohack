/** One read model for the sample sources of the demo and for the real ones. Money is in euro cents. */
export const KINDS = ["room", "apartment"] as const;
export type Kind = (typeof KINDS)[number];

export const SAMPLE_IDS = ["sample-a", "sample-b"] as const;
export const REAL_IDS = ["milanhousing", "milanolocare"] as const;
export const SOURCE_IDS = [...SAMPLE_IDS, ...REAL_IDS] as const;
export type RealId = (typeof REAL_IDS)[number];
export type SourceId = (typeof SOURCE_IDS)[number];

/** A cost on top of the rent. Unknown is never zero. */
export type Charge =
  | { type: "included" }
  | { type: "fixed"; cents: number }
  | { type: "estimate"; cents: number }
  /** Paid apart, but the source gives no amount. */
  | { type: "excluded" }
  | { type: "unknown" };

export type Costs = { condo: Charge; utilities: Charge; depositCents?: number; feeCents?: number };

/** `precise` is the building; `approximate` only the area. */
export type Position = { lat: number; lng: number; precision?: "precise" | "approximate" };

/** `thumb` is the small copy the source itself serves: it fills the space while the real picture loads. */
export type Photo = { path: string; thumb?: string; alt: string; credit: string; expiresAt?: number };

export type Offer = {
  source: SourceId;
  externalId: string;
  cityId: "milan";
  kind: Kind;
  zone?: string;
  rentCents: number;
  costs: Costs;
  /** A local day, "2027-02-01", or "now" when the source says so. */
  availableFrom?: string;
  position?: Position;
  photos: Photo[];
  /** Conditions of the source that change who can take it or what it costs. */
  notes?: string[];
  url: string;
  /** When the source says it changed it, never when we read it. */
  sourceUpdatedAt?: number;
  expiresAt?: number;
  /** The very same room or home, verified across sources. */
  unitRef?: string;
};

export const offerKey = ({ source, externalId }: { source: string; externalId: string }) => `${source}:${externalId}`;
