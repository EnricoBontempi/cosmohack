export type Point = { lat: number; lng: number };

const METRES_PER_DEGREE = 111_320;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Metres in a straight line. Flat maths is right to a few metres inside one city. */
export function distance(a: Point, b: Point): number {
  const north = (a.lat - b.lat) * METRES_PER_DEGREE;
  const east = (a.lng - b.lng) * METRES_PER_DEGREE * Math.cos(radians((a.lat + b.lat) / 2));
  return Math.hypot(north, east);
}

/** Streets are never straight: a third more than the straight line, at 80 metres a minute. */
export function walkMinutes(metres: number): number {
  return Math.max(1, Math.round((metres * 1.3) / 80));
}

export function isPoint({ lat, lng }: Point): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

/** About ten metres: enough to find each other, no more than that. */
export function roundPoint({ lat, lng }: Point): Point {
  return { lat: Math.round(lat * 1e4) / 1e4, lng: Math.round(lng * 1e4) / 1e4 };
}

/** Metres north and east of the place: two corners, so it looks like streets. */
const WALK = [
  { north: 520, east: -420 },
  { north: 180, east: -420 },
  { north: 180, east: -90 },
  { north: 0, east: 0 },
];

/** Where a demo character is after part of the way, from 0 to 1. Each stretch takes the same time. */
export function walkPoint(to: Point, part: number): Point {
  const progress = Math.min(Math.max(part, 0), 1) * (WALK.length - 1);
  const stretch = Math.min(Math.floor(progress), WALK.length - 2);
  const [from, next] = [WALK[stretch], WALK[stretch + 1]];
  const between = (a: number, b: number) => a + (b - a) * (progress - stretch);
  return {
    lat: to.lat + between(from.north, next.north) / METRES_PER_DEGREE,
    lng: to.lng + between(from.east, next.east) / (METRES_PER_DEGREE * Math.cos(radians(to.lat))),
  };
}

/** Google Maps opens these in its app, without any key. */
export function mapsLink(place: { name: string; address?: string }, city: string): string {
  const query = [place.name, place.address ?? city].join(", ");
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query })}`;
}
