import { distance, isPoint, type Point } from "../geo.ts";
import type { Position } from "./types.ts";

/** A position we can talk about: real coordinates and a known precision. */
const usable = (position: Position | null | undefined): position is Position & { precision: "precise" | "approximate" } =>
  Boolean(position && position.precision && isPoint(position));

/** Straight line only: we know nothing about streets or travel times. */
export function distanceText(position: Position | null | undefined, to: Point): string {
  if (!usable(position)) return "Distance unavailable";
  const metres = distance(position, to);
  if (position.precision === "precise") return `Straight-line distance: ${(metres / 1000).toFixed(1)} km`;
  return `Approx. distance to area: ${metres < 1000 ? "<1" : Math.round(metres / 1000)} km`;
}

export type Radius = { from: Point; metres: number };

/** Only a precise position can be inside a radius. The limit itself is inside. */
export function withinRadius(position: Position | null | undefined, { from, metres }: Radius): boolean {
  return usable(position) && position.precision === "precise" && distance(position, from) <= metres;
}

export const hasPrecisePosition = (position: Position | null | undefined) => usable(position) && position.precision === "precise";
