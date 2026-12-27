import { HOUSING_AHEAD_MS, HOUSING_PHOTOS_MAX } from "../../../../shared/housing/limits";
import { publish } from "../../../../shared/housing/normalize";
import type { Kind, Offer, Photo } from "../../../../shared/housing/types";
import { SourceError, type Get, type Provider } from "./reader";

// A letting agency. Its WordPress site answers in JSON to anybody, with the same fields its pages show.

const API = "https://www.milanolocare.it/wp-json/wp/v2";
const PAGE = 100;
const KINDS: Record<string, Kind> = { appartamenti: "apartment", stanze: "room" };

type Term = { id: number; slug: string; name: string };
type Media = { id: number; source_url: string; media_details?: { sizes?: { large?: { source_url: string }; medium?: { source_url: string } } } };
export type RawHome = {
  id: number;
  link: string;
  modified_gmt: string;
  "tipologia-immobile": number[];
  zona: number[];
  acf: {
    generali: { stato_immobile: string };
    disponibilita: { disponibile_subito: boolean; disponibile_dal: string | null };
    prezzo: { canone: number | null; spese_condominiali: number | null };
    ubicazione: { comune: string; indirizzo: string };
    coordinate: { latitudine: string; longitudine: string };
    galleria_immobile: number[] | null | false;
  };
};

async function getList<T>(get: Get, path: string): Promise<{ rows: T[]; total: number }> {
  const { body, headers } = await get(`${API}/${path}`);
  let rows: unknown;
  try {
    rows = JSON.parse(body);
  } catch {
    throw new SourceError("changed");
  }
  if (!Array.isArray(rows)) throw new SourceError("changed");
  return { rows: rows as T[], total: Number(headers.get("x-wp-total") ?? NaN) };
}

async function getHomes(get: Get): Promise<RawHome[]> {
  const homes: RawHome[] = [];
  for (let page = 1; ; page++) {
    const { rows, total } = await getList<RawHome>(get, `immobile?per_page=${PAGE}&page=${page}&_fields=id,link,modified_gmt,tipologia-immobile,zona,acf`);
    homes.push(...rows);
    if (homes.length === total) return homes;
    // Without a total we can't tell a short list from a whole one.
    if (rows.length < PAGE || Number.isNaN(total)) throw new SourceError("changed");
  }
}

/** "20270104" is 2027-01-04. "At once" wins over an old date. */
function availability({ disponibile_subito, disponibile_dal }: RawHome["acf"]["disponibilita"]): string | undefined {
  if (disponibile_subito) return "now";
  const match = /^(\d{4})(\d{2})(\d{2})$/.exec(disponibile_dal ?? "");
  return match ? match.slice(1).join("-") : undefined;
}

const cents = (euros: number | null) => Math.round((euros ?? 0) * 100);

/** With a street number the pin is the building; otherwise only the street or the area. */
function position({ coordinate, ubicazione }: RawHome["acf"]): Offer["position"] {
  const [lat, lng] = [Number(coordinate.latitudine), Number(coordinate.longitudine)];
  if (!lat || !lng) return undefined;
  return { lat, lng, precision: /[a-z.']\s*,?\s+\d+\s?[a-z]?\s*$/i.test(ubicazione.indirizzo) ? "precise" : "approximate" };
}

export function toOffer(raw: RawHome, kind: Kind, zone: string | undefined, photos: Photo[]): Offer | null {
  const { prezzo, disponibilita } = raw.acf;
  const condo = cents(prezzo.spese_condominiali);
  return publish({
    source: "milanolocare",
    externalId: String(raw.id),
    kind,
    zone,
    rentCents: cents(prezzo.canone),
    // Zero in their form means nobody filled it in.
    costs: { condo: condo > 0 ? { type: "fixed", cents: condo } : { type: "unknown" }, utilities: { type: "unknown" } },
    availableFrom: availability(disponibilita),
    position: position(raw.acf),
    photos,
    url: raw.link,
    sourceUpdatedAt: Date.parse(`${raw.modified_gmt}Z`),
  });
}

const gallery = (raw: RawHome) => (raw.acf.galleria_immobile || []).slice(0, HOUSING_PHOTOS_MAX);

async function getPhotos(get: Get, homes: RawHome[]): Promise<Map<number, Pick<Photo, "path" | "thumb">>> {
  const ids = [...new Set(homes.flatMap(gallery))];
  const urls = new Map<number, Pick<Photo, "path" | "thumb">>();
  for (let start = 0; start < ids.length; start += PAGE) {
    const { rows } = await getList<Media>(get, `media?per_page=${PAGE}&include=${ids.slice(start, start + PAGE).join(",")}&_fields=id,source_url,media_details`);
    for (const { id, source_url, media_details } of rows) {
      const thumb = media_details?.sizes?.medium?.source_url;
      urls.set(id, { path: media_details?.sizes?.large?.source_url ?? source_url, ...(thumb ? { thumb } : {}) });
    }
  }
  return urls;
}

const capital = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

export const readMilanolocare: Provider = async (get, now) => {
  const kinds = new Map((await getList<Term>(get, "tipologia-immobile?per_page=100&_fields=id,slug")).rows.map(({ id, slug }) => [id, KINDS[slug]]));
  const zones = new Map((await getList<Term>(get, "zona?per_page=100&_fields=id,name")).rows.map(({ id, name }) => [id, capital(name)]));
  if (![...kinds.values()].some(Boolean)) throw new SourceError("changed");
  const homes = await getHomes(get);
  const kindOf = (raw: RawHome) => raw["tipologia-immobile"].map((id) => kinds.get(id)).find(Boolean);

  let skipped = 0;
  let unreadable = 0;
  const wanted = homes.filter((raw) => {
    if (!raw.acf?.generali || !raw.acf.prezzo || !raw.acf.disponibilita || !raw.acf.ubicazione || !raw.acf.coordinate) {
      unreadable++;
      return false;
    }
    const from = Date.parse(availability(raw.acf.disponibilita) ?? "");
    const keep = raw.acf.generali.stato_immobile === "in_affitto" && raw.acf.ubicazione.comune.trim() === "Milano" && Boolean(kindOf(raw)) && !(from > now + HOUSING_AHEAD_MS);
    if (!keep) skipped++;
    return keep;
  });

  const urls = await getPhotos(get, wanted);
  const offers = wanted.flatMap((raw) => {
    const zone = raw.zona.map((id) => zones.get(id)).find((name) => name && /^\p{L}/u.test(name));
    const photos = gallery(raw).flatMap((id, index) => {
      const picture = urls.get(id);
      return picture ? [{ ...picture, alt: `Photo ${index + 1} of the home`, credit: "Photo: milanolocare" }] : [];
    });
    const offer = toOffer(raw, kindOf(raw)!, zone, photos);
    if (!offer) skipped++;
    return offer ?? [];
  });
  return { offers, complete: unreadable === 0, skipped };
};
