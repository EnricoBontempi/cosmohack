import { describe, expect, it } from "vitest";
import { distance } from "../geo.ts";
import { distanceText, withinRadius } from "./distance.ts";
import { leftOutByRadius, NO_FILTERS } from "./filter.ts";
import { CITIES } from "../catalog.ts";
import { campusOf, CAMPUSES } from "./points.ts";
import type { Position } from "./types.ts";

const from = { lat: 45, lng: 9 };
const north: Position = { lat: 45.01, lng: 9, precision: "precise" };

describe("straight-line distances", () => {
  it("are zero on the point and about 1.1 km for a hundredth of a degree north", () => {
    expect(distanceText({ ...from, precision: "precise" }, from)).toBe("Straight-line distance: 0.0 km");
    expect(Math.round(distance(north, from))).toBe(1113);
    expect(distanceText(north, from)).toBe("Straight-line distance: 1.1 km");
  });

  it("are rounded to the kilometre for an area", () => {
    expect(distanceText({ ...north, precision: "approximate" }, from)).toBe("Approx. distance to area: 1 km");
    expect(distanceText({ lat: 45.005, lng: 9, precision: "approximate" }, from)).toBe("Approx. distance to area: <1 km");
  });

  it("are missing without coordinates or a precision", () => {
    for (const bad of [null, { lat: 45, lng: 9 }, { lat: 200, lng: 9, precision: "precise" as const }]) {
      expect(distanceText(bad, from)).toBe("Distance unavailable");
    }
  });

  it("include the exact edge of a radius, for precise positions only", () => {
    const edge = distance(north, from);
    expect(withinRadius(north, { from, metres: edge })).toBe(true);
    expect(withinRadius(north, { from, metres: edge - 0.001 })).toBe(false);
    expect(withinRadius({ ...north, precision: "approximate" }, { from, metres: 5000 })).toBe(false);
  });

  it("count the homes a radius leaves out for lack of a position", () => {
    const home = (position?: Position) => ({ groupKey: String(Math.random()), offers: [{ kind: "room" as const, rentCents: 1, position }] });
    const groups = [home(north), home({ ...north, precision: "approximate" }), home()];
    expect(leftOutByRadius(groups, { ...NO_FILTERS, radius: { from, metres: 10 } })).toBe(2);
    expect(leftOutByRadius(groups, NO_FILTERS)).toBe(0);
  });

  it("has the campus where the city is", () => {
    expect(distance(campusOf("Politecnico di Milano")!, { lat: 45.478, lng: 9.227 })).toBeLessThan(50);
  });

  it("has one main seat inside Milan for every university of the catalogue", () => {
    const universities = CITIES.find((city) => city.key === "milan")!.universities.filter((name) => name !== "Other");
    expect(CAMPUSES.map((campus) => campus.university).sort()).toEqual([...universities].sort());
    for (const campus of CAMPUSES) expect(distance(campus, { lat: 45.4642, lng: 9.19 })).toBeLessThan(8_000);
    expect(campusOf("Other")).toBeUndefined();
  });
});
