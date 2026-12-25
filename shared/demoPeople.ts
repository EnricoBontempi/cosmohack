import { CITIES, type CityId, type Gender, type Language, type PromptKey, type Role, type Topic } from "./catalog.ts";
import { BERLIN_LOCALS, BERLIN_NEWCOMERS } from "./people/berlin.ts";
import { COPENHAGEN_LOCALS, COPENHAGEN_NEWCOMERS } from "./people/copenhagen.ts";
import { LISBON_LOCALS, LISBON_NEWCOMERS } from "./people/lisbon.ts";
import { MADRID_LOCALS, MADRID_NEWCOMERS } from "./people/madrid.ts";
import { MILAN_LOCALS, MILAN_NEWCOMERS } from "./people/milan.ts";
import { PARIS_LOCALS, PARIS_NEWCOMERS } from "./people/paris.ts";
import { NEWYORK_LOCALS, NEWYORK_NEWCOMERS } from "./people/newyork.ts";
import { TOKYO_LOCALS, TOKYO_NEWCOMERS } from "./people/tokyo.ts";
import { BANGKOK_LOCALS, BANGKOK_NEWCOMERS } from "./people/bangkok.ts";
import { MUMBAI_LOCALS, MUMBAI_NEWCOMERS } from "./people/mumbai.ts";
import type { Look, PersonData } from "./people/types.ts";

// Everyone here is made up.

export type DemoProfile = {
  demoId: string;
  cityId: CityId;
  role: Role;
  nickname: string;
  gender: Gender;
  homeCity: string;
  homeCountry: string;
  homeUniversity?: string;
  languages: Language[];
  topics: Topic[];
  prompts: { key: PromptKey; text: string }[];
};

/** What the picture needs to know. */
export type Portrait = { demoId: string; gender: Gender; age: number; homeCity: string; homeCountry: string; roots?: string; look: Look; scene: string };

export type DemoBot = DemoProfile &
  Portrait & {
    reply: "likes" | "shy";
    seenCount: number;
    guidedCount: number;
    compliments: Record<string, number>;
  };

// The order inside each list matters: the first two share every topic with the ready
// profile, so they open the deck. See `toBot`.
const PEOPLE: Record<CityId, Record<Role, PersonData[]>> = {
  milan: { local: MILAN_LOCALS, new: MILAN_NEWCOMERS },
  madrid: { local: MADRID_LOCALS, new: MADRID_NEWCOMERS },
  copenhagen: { local: COPENHAGEN_LOCALS, new: COPENHAGEN_NEWCOMERS },
  paris: { local: PARIS_LOCALS, new: PARIS_NEWCOMERS },
  berlin: { local: BERLIN_LOCALS, new: BERLIN_NEWCOMERS },
  lisbon: { local: LISBON_LOCALS, new: LISBON_NEWCOMERS },
  newyork: { local: NEWYORK_LOCALS, new: NEWYORK_NEWCOMERS },
  tokyo: { local: TOKYO_LOCALS, new: TOKYO_NEWCOMERS },
  bangkok: { local: BANGKOK_LOCALS, new: BANGKOK_NEWCOMERS },
  mumbai: { local: MUMBAI_LOCALS, new: MUMBAI_NEWCOMERS },
};

/** "João" becomes "joao": the name of a file. */
const slug = (name: string) => name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function toBot(person: PersonData, position: number, cityId: CityId, role: Role): DemoBot {
  const [homeCity, homeCountry] = person.home.split(", ");
  return {
    demoId: `${cityId}-${slug(person.name)}`,
    cityId,
    role,
    nickname: person.name,
    gender: person.gender,
    age: person.age,
    homeCity,
    homeCountry,
    homeUniversity: person.uni,
    languages: person.speaks.split(" ") as Language[],
    topics: person.topics.split(" ") as Topic[],
    prompts: Object.entries(person.says).map(([key, text]) => ({ key: key as PromptKey, text })),
    roots: person.roots,
    look: person.look,
    scene: person.scene,
    // One in seven has not said yes. The first is one of them: a match on the very first swipe looks staged.
    reply: position % 7 === 0 ? "shy" : "likes",
    // Never zero: a real person who joins the demo always comes first.
    seenCount: position + 1,
    guidedCount: person.guided ?? 0,
    compliments: person.compliments ?? {},
  };
}

export const DEMO_BOTS: DemoBot[] = CITIES.flatMap(({ key }) =>
  (["local", "new"] as const).flatMap((role) => PEOPLE[key][role].map((person, position) => toBot(person, position, key, role))),
);

const READY_TOPICS: Topic[] = ["food", "hidden", "nightlife"];

/** Who you are when you try the demo. */
export function readyProfile(role: Role, cityId: CityId): DemoProfile {
  const city = CITIES.find((c) => c.key === cityId)!;
  if (role === "local") {
    return {
      demoId: "you-local", cityId, role, nickname: "Sam", gender: "undisclosed", homeCity: city.name, homeCountry: city.country,
      languages: [...new Set<Language>(["en", city.language])], topics: READY_TOPICS,
      prompts: [{ key: "place", text: "nobody takes photos of the food" }, { key: "tourist", text: "they walk like they have time" }],
    };
  }
  // Home is always another of our cities, so the app can offer to be a Local there.
  const home =
    cityId === "madrid"
      ? { homeCity: "Milan", homeCountry: "IT", homeUniversity: "Politecnico di Milano", languages: ["en", "it"] as Language[] }
      : { homeCity: "Madrid", homeCountry: "ES", homeUniversity: "Universidad Complutense de Madrid", languages: ["en", "es"] as Language[] };
  return {
    demoId: "you-new", cityId, role, nickname: "Alex", gender: "undisclosed", ...home, topics: READY_TOPICS,
    prompts: [{ key: "food", text: "breakfast for dinner is still dinner" }, { key: "along", text: "you say yes before reading the plan" }],
  };
}

const READY_PORTRAITS: Portrait[] = [
  { demoId: "you-new", gender: "undisclosed", age: 22, homeCity: "Madrid", homeCountry: "ES", look: { skin: "olive", hair: "dark brown", style: "shaggy" }, scene: "just off a train with a big backpack, waving at whoever is taking the photo" },
  { demoId: "you-local", gender: "undisclosed", age: 23, homeCity: "Milan", homeCountry: "IT", look: { skin: "light", hair: "brown", style: "curly", more: ["glasses"] }, scene: "leaning on a parked bike outside a corner café, keys in hand, relaxed" },
];

/** Every picture of a person the demo needs. */
export const PORTRAITS: Portrait[] = [...DEMO_BOTS, ...READY_PORTRAITS];

/** The placeholder and the real photo have the same name, so nothing changes here when photos arrive. */
export const demoPhoto = (demoId: string) => `/demo/people/${demoId}.webp`;
