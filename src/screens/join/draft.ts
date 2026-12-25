import { LANGUAGES, type CityId } from "../../../shared/catalog";
import { validateIdentity, validateStay, type IdentityData, type PromptAnswer, type StayData } from "../../../shared/validate";

export type CityDraft = { cityId: string; university: string; role: string; arriveMonth: string; leaveMonth: string };
export type YouDraft = Required<IdentityData>;
export type Draft = { step: number; city: CityDraft; you: YouDraft; prompts: PromptAnswer[]; topics: string[] };

export function monthFromNow(months: number): string {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth() + months, 1)).toISOString().slice(0, 7);
}

export function emptyCity(cityId: CityId | "" = ""): CityDraft {
  return { cityId, university: "", role: "", arriveMonth: monthFromNow(0), leaveMonth: "" };
}

export function emptyDraft(cityId: CityId | ""): Draft {
  const phone = navigator.language.slice(0, 2);
  const languages = phone !== "en" && (LANGUAGES as readonly string[]).includes(phone) ? ["en", phone] : ["en"];
  return {
    step: 0,
    city: emptyCity(cityId),
    you: { nickname: "", adult: false, gender: "", homeCountry: "", homeCity: "", homeUniversity: "", languages },
    prompts: [
      { key: "place", text: "" },
      { key: "along", text: "" },
    ],
    topics: [],
  };
}

/** What the server expects: a Local has no dates. */
export function stayData(city: CityDraft, topics: string[]): StayData {
  const { cityId, university, role, arriveMonth, leaveMonth } = city;
  return role === "new" ? { cityId, university, role, arriveMonth, leaveMonth: leaveMonth || undefined, topics } : { cityId, university, role, topics };
}

/** The first thing missing, from top to bottom. The topics come in the last step, so any valid one stands in for them here. */
export const cityError = (city: CityDraft) => (city.cityId && !city.university ? "university" : validateStay(stayData(city, ["food"])));

const MISSING: Record<string, string> = {
  cityId: "Pick a city to go on.",
  university: "Pick your university to go on.",
  role: "New here, or do you know this place?",
  arriveMonth: "Add the month you arrive.",
  leaveMonth: "You can't leave before you arrive.",
  nickname: "Add a nickname to go on.",
  adult: "Confirm that you're 18 or older.",
  gender: "Pick a gender, or \"Prefer not to say\".",
  homeCountry: "Pick your country from the list.",
  homeCity: "Add the city you come from.",
  languages: "Add at least one language.",
  photos: "Add a photo to go on.",
  prompts: "Finish both sentences.",
  topics: "Pick at least one thing.",
};

/** Why the button is still grey, in words. Without a field, nothing is missing. */
export const missingText = (field: string | null): string => (field === null ? "" : (MISSING[field] ?? "Something is still missing."));

export const youError = (you: YouDraft) => validateIdentity(you);
