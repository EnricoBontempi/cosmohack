// The 100 invented activities of the demo. Only the server and the scripts read them: never the app.
import type { CityId } from "../catalog.ts";
import data from "./catalog.json" with { type: "json" };

export type PlanCategory = "food" | "outdoors" | "culture" | "sport" | "nightlife" | "creative" | "games" | "daytrip";

export type Activity = {
  id: string;
  cityId: CityId;
  title: string;
  description: string;
  category: PlanCategory;
  place: { name: string; address: string; lat: number; lng: number };
  sources: string[];
  capacity: number;
  costNote: string;
  when: { dayOffset: number; time: string };
  organiser: string;
  participants: string[];
  image: { file: string; target: string; format: string; width: number; height: number; prompt: string };
};

// JSON knows strings only: catalog.test.ts checks that the values are the ones of the types.
export const ACTIVITIES = data.activities as Activity[];
