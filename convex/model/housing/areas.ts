import type { Point } from "../../../shared/geo";
import { MILAN_AREAS } from "./milanAreas";

/** Counts how many sides a line going east crosses: odd means inside. */
function contains(corners: readonly number[], { lat, lng }: Point): boolean {
  let inside = false;
  for (let i = 0, j = corners.length - 2; i < corners.length; j = i, i += 2) {
    const [x, y, px, py] = [corners[i], corners[i + 1], corners[j], corners[j + 1]];
    if (y > lat !== py > lat && lng < ((px - x) * (lat - y)) / (py - y) + x) inside = !inside;
  }
  return inside;
}

/** The smallest neighbourhood around a position, for sources that give a map pin and no area. */
export const areaAt = (point: Point): string | undefined => MILAN_AREAS.find(([, corners]) => contains(corners, point))?.[0];
