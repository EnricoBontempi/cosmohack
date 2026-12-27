import { MILAN_PLACES } from "../feed/milan.ts";
import type { Point } from "../geo.ts";

export type Destination = Point & { id: string; name: string };

/**
 * The main seat of each university of Milan in shared/catalog.ts: its civic number, an access on the street and not a
 * surveyed door. Italian address registry ("it/countrywide" of OpenAddresses) in Overture Maps 2026-12-16.0, CC BY 4.0,
 * checked on 26 and 27 December 2026. The record of each address is in docs/CREDITS.md.
 */
export const CAMPUSES: (Destination & { university: string })[] = [
  { id: "campus-leonardo", name: "Politecnico di Milano, Leonardo", university: "Politecnico di Milano", lat: 45.47786, lng: 9.22708 },
  { id: "campus-statale", name: "Università Statale, Festa del Perdono", university: "Università degli Studi di Milano", lat: 45.46035, lng: 9.19397 },
  { id: "campus-bocconi", name: "Università Bocconi, Sarfatti", university: "Università Bocconi", lat: 45.4485, lng: 9.19001 },
  { id: "campus-bicocca", name: "Milano-Bicocca, Ateneo Nuovo", university: "Università di Milano-Bicocca", lat: 45.51827, lng: 9.21381 },
  { id: "campus-cattolica", name: "Università Cattolica, Gemelli", university: "Università Cattolica", lat: 45.46286, lng: 9.17674 },
  { id: "campus-iulm", name: "IULM, Carlo Bo", university: "IULM", lat: 45.44265, lng: 9.16375 },
];

/** The university of a profile is the first place worth measuring from. */
export const campusOf = (university: string | undefined): Destination | undefined => CAMPUSES.find((campus) => campus.university === university);

export const CAMPUS_CREDIT = "Campus positions: Italian civic address registry via OpenAddresses and Overture Maps, CC BY 4.0. One main seat each: check where your classes are.";

/** For the sources that give a map pin and no area: see convex/model/housing/milanAreas.ts. */
export const AREA_CREDIT = "Some area names come from the listing's map position. © OpenStreetMap contributors, ODbL.";

export const DESTINATIONS: Destination[] = [...CAMPUSES.map(({ id, name, lat, lng }) => ({ id, name, lat, lng })), ...MILAN_PLACES.map(({ key, name, lat, lng }) => ({ id: key, name, lat, lng }))];

export const DESTINATIONS_MAX = 3;
