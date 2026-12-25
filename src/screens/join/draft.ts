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

/** The topics come in the last step, so any valid one stands in for them here. */
export const cityError = (city: CityDraft) => validateStay(stayData(city, ["food"]));
export const youError = (you: YouDraft) => validateIdentity(you);
