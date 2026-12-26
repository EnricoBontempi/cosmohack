import { MILAN_PLACES } from "../feed/milan.ts";
import type { Point } from "../geo.ts";

export type Destination = Point & { id: string; name: string };

/**
 * The civic number of the main seat, an access on the street and not a surveyed door.
 * Italian address registry ("it/countrywide" of OpenAddresses) in Overture Maps 2026-12-16.0,
 * record de/ff7680fe-e128-4ead-856f-be05b2266ae7, CC BY 4.0, checked on 26 December 2026.
 * The campus itself: https://www.polimi.it/il-politecnico/governance/strutture/sedi/milano-leonardo
 */
export const CAMPUS: Destination = { id: "campus-leonardo", name: "Politecnico di Milano, Leonardo", lat: 45.47786, lng: 9.22708 };

export const CAMPUS_CREDIT = "Campus position: Italian civic address registry via OpenAddresses and Overture Maps, CC BY 4.0.";

/** For the sources that give a map pin and no area: see convex/model/housing/milanAreas.ts. */
export const AREA_CREDIT = "Some area names come from the listing's map position. © OpenStreetMap contributors, ODbL.";

export const DESTINATIONS: Destination[] = [CAMPUS, ...MILAN_PLACES.map(({ key, name, lat, lng }) => ({ id: key, name, lat, lng }))];

export const DESTINATIONS_MAX = 3;
