import { HOUSING_PHOTOS_MAX } from "./limits.ts";
import { isListingUrl, isPhotoUrl, SOURCES, type Source } from "./sources.ts";
import type { Charge, Costs, Offer, Photo, Position, SourceId } from "./types.ts";

/** What source A sends: its own ids and amounts in cents. */
export type RawA = {
  id: string;
  type: string;
  city: string;
  currency: string;
  period: string;
  price_cents: number;
  price_from?: boolean;
  district?: string;
  condo?: Charge;
  utilities?: Charge;
  deposit_cents?: number;
  fee_cents?: number;
  available_from?: string;
  position?: Position;
  photos?: Photo[];
  link?: string;
  updated_at?: number;
  expires_at?: number;
  unit_ref?: string;
};

/** What source B sends: a reference and amounts as decimal euro strings. */
export type RawB = {
  reference: string;
  category: string;
  town: string;
  currency: string;
  billing: string;
  rent: string;
  rent_from?: boolean;
  area?: string;
  condo_fees?: Charge;
  bills?: Charge;
  deposit?: string;
  agency_fee?: string;
  free_on?: string;
  geo?: Position;
  images?: Photo[];
  page?: string;
  modified?: number;
  valid_until?: number;
  unit?: string;
};

// Sales, shared beds and nightly stays are not in the lists, so they are dropped.
const KINDS_A: Record<string, Offer["kind"]> = { room: "room", flat: "apartment", studio: "apartment" };
const KINDS_B: Record<string, Offer["kind"]> = { PRIVATE_ROOM: "room", ENTIRE_HOME: "apartment" };

/** "750.50" is 75050; anything ambiguous is not a price. */
export function parseEuros(text: string): number | undefined {
  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) return undefined;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

const isAmount = (cents: unknown): cents is number => Number.isSafeInteger(cents) && (cents as number) >= 0;
const isDay = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day));

function charge(value: Charge | undefined): Charge {
  if (!value) return { type: "unknown" };
  return "cents" in value && !isAmount(value.cents) ? { type: "unknown" } : value;
}

function costs(condo?: Charge, utilities?: Charge, depositCents?: number, feeCents?: number): Costs {
  return {
    condo: charge(condo),
    utilities: charge(utilities),
    ...(isAmount(depositCents) ? { depositCents } : {}),
    ...(isAmount(feeCents) ? { feeCents } : {}),
  };
}

export type Draft = Omit<Offer, "cityId" | "url"> & { url?: string };

const checkedPhotos = (photos: Photo[], source: Source) =>
  photos
    .filter((photo) => isPhotoUrl(photo.path, source))
    .slice(0, HOUSING_PHOTOS_MAX)
    .map(({ thumb, ...photo }) => (thumb && isPhotoUrl(thumb, source) ? { ...photo, thumb } : photo));

/** The same rules for every source: without a price, a kind and a working link there is no listing. */
export function publish(draft: Draft): Offer | null {
  const { url, externalId, source, zone, availableFrom, rentCents } = draft;
  if (!externalId || !isAmount(rentCents) || rentCents === 0) return null;
  if (!url || !isListingUrl(url, SOURCES[source], source, externalId)) return null;
  const offer: Offer = { ...draft, cityId: "milan", url, photos: checkedPhotos(draft.photos, SOURCES[source]) };
  if (!zone) delete offer.zone;
  if (availableFrom !== undefined && availableFrom !== "now" && !isDay(availableFrom)) delete offer.availableFrom;
  if (offer.notes?.length === 0) delete offer.notes;
  // Missing details stay missing: an undefined field would not be stored.
  for (const key of Object.keys(offer) as (keyof Offer)[]) if (offer[key] === undefined) delete offer[key];
  return offer;
}

export function fromSourceA(raw: RawA, source: SourceId = "sample-a"): Offer | null {
  const kind = KINDS_A[raw.type];
  if (!kind || raw.city !== "Milano" || raw.currency !== "EUR" || raw.period !== "month" || raw.price_from) return null;
  return publish({
    source,
    externalId: raw.id,
    kind,
    zone: raw.district,
    rentCents: raw.price_cents,
    costs: costs(raw.condo, raw.utilities, raw.deposit_cents, raw.fee_cents),
    availableFrom: raw.available_from,
    position: raw.position,
    photos: raw.photos ?? [],
    url: raw.link,
    sourceUpdatedAt: raw.updated_at,
    expiresAt: raw.expires_at,
    unitRef: raw.unit_ref,
  });
}

export function fromSourceB(raw: RawB, source: SourceId = "sample-b"): Offer | null {
  const kind = KINDS_B[raw.category];
  const rentCents = parseEuros(raw.rent);
  if (!kind || rentCents === undefined || raw.town !== "Milan" || raw.currency !== "EUR" || raw.billing !== "monthly" || raw.rent_from) return null;
  return publish({
    source,
    externalId: raw.reference,
    kind,
    zone: raw.area,
    rentCents,
    costs: costs(raw.condo_fees, raw.bills, parseEuros(raw.deposit ?? ""), parseEuros(raw.agency_fee ?? "")),
    availableFrom: raw.free_on,
    position: raw.geo,
    photos: raw.images ?? [],
    url: raw.page,
    sourceUpdatedAt: raw.modified,
    expiresAt: raw.valid_until,
    unitRef: raw.unit,
  });
}
