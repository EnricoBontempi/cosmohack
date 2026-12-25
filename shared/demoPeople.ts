import type { CityId, Gender, Language, PromptKey, Role, Topic } from "./catalog";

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

export type DemoBot = DemoProfile & {
  reply: "likes" | "shy";
  seenCount: number;
  guidedCount: number;
  compliments?: Record<string, number>;
};

// Do not change topics, seenCount or reply: they guarantee a match within five swipes.
export const DEMO_BOTS: DemoBot[] = [
  { demoId: "milan-local-1", cityId: "milan", role: "local", nickname: "Giulia", gender: "woman", homeCity: "Milan", homeCountry: "IT", languages: ["en", "it"], topics: ["food", "hidden"], reply: "shy", seenCount: 0, guidedCount: 1, prompts: [{ key: "place", text: "the barista already knows you're lost" }, { key: "along", text: "you walk faster than a tram" }] },
  { demoId: "milan-local-2", cityId: "milan", role: "local", nickname: "Davide", gender: "man", homeCity: "Bari", homeCountry: "IT", languages: ["en", "it"], topics: ["food", "bureaucracy"], reply: "likes", seenCount: 1, guidedCount: 10, compliments: { taste: 4, laugh: 3 }, prompts: [{ key: "food", text: "Milan has better focaccia than it admits" }, { key: "tourist", text: "they queue where the influencers queue" }] },
  { demoId: "milan-local-3", cityId: "milan", role: "local", nickname: "Chiara", gender: "woman", homeCity: "Milan", homeCountry: "IT", languages: ["en", "it", "fr"], topics: ["bureaucracy", "hidden", "nightlife"], reply: "likes", seenCount: 2, guidedCount: 0, prompts: [{ key: "talent", text: "I can find a free toilet in any district" }, { key: "dont", text: "my first and last attempt at risotto" }] },
  { demoId: "milan-local-4", cityId: "milan", role: "local", nickname: "Omar", gender: "man", homeCity: "Cairo", homeCountry: "EG", languages: ["en", "ar", "it"], topics: ["food", "hidden", "sport"], reply: "likes", seenCount: 3, guidedCount: 5, prompts: [{ key: "place", text: "dinner costs less than the metro fine I once got" }, { key: "along", text: "you're never \"not hungry\"" }] },
  { demoId: "milan-local-5", cityId: "milan", role: "local", nickname: "Noa", gender: "nonbinary", homeCity: "Turin", homeCountry: "IT", languages: ["en", "it", "es"], topics: ["food", "bureaucracy", "study"], reply: "likes", seenCount: 4, guidedCount: 2, prompts: [{ key: "tourist", text: "they order a cappuccino after lunch, bravely" }, { key: "food", text: "pineapple is fine, silence is worse" }] },
  { demoId: "milan-local-6", cityId: "milan", role: "local", nickname: "Matteo", gender: "man", homeCity: "Milan", homeCountry: "IT", languages: ["en", "it"], topics: ["hidden", "nightlife"], reply: "shy", seenCount: 9, guidedCount: 3, prompts: [{ key: "talent", text: "I know which night bus is secretly a party" }, { key: "along", text: "one last drink is a flexible concept" }] },
  { demoId: "milan-local-7", cityId: "milan", role: "local", nickname: "Ilaria", gender: "woman", homeCity: "Brescia", homeCountry: "IT", languages: ["en", "it", "de"], topics: ["food", "language"], reply: "likes", seenCount: 11, guidedCount: 7, prompts: [{ key: "dont", text: "the difference between a panino and a panini" }, { key: "place", text: "the menu is one line long" }] },
  { demoId: "milan-local-8", cityId: "milan", role: "local", nickname: "Tommaso", gender: "man", homeCity: "Milan", homeCountry: "IT", languages: ["en", "it"], topics: ["housing", "study"], reply: "likes", seenCount: 14, guidedCount: 0, prompts: [{ key: "talent", text: "I can smell a fake flat ad" }, { key: "along", text: "you bring snacks to the library" }] },
  { demoId: "milan-new-1", cityId: "milan", role: "new", nickname: "Hanna", gender: "woman", homeCity: "Hamburg", homeCountry: "DE", homeUniversity: "Universität Hamburg", languages: ["en", "de"], topics: ["food", "hidden"], reply: "shy", seenCount: 0, guidedCount: 0, prompts: [{ key: "food", text: "bread is a personality trait" }, { key: "along", text: "you also read maps upside down" }] },
  { demoId: "milan-new-2", cityId: "milan", role: "new", nickname: "João", gender: "man", homeCity: "Porto", homeCountry: "PT", homeUniversity: "Universidade do Porto", languages: ["en", "pt"], topics: ["food", "bureaucracy"], reply: "likes", seenCount: 1, guidedCount: 0, prompts: [{ key: "dont", text: "how many forms I've filled in this week" }, { key: "talent", text: "I can nap on any public transport" }] },
  { demoId: "milan-new-3", cityId: "milan", role: "new", nickname: "Aisha", gender: "woman", homeCity: "Casablanca", homeCountry: "MA", homeUniversity: "Université Hassan II", languages: ["en", "fr", "ar"], topics: ["bureaucracy", "hidden", "study"], reply: "likes", seenCount: 2, guidedCount: 0, prompts: [{ key: "along", text: "you laugh at office opening hours" }, { key: "food", text: "mint tea fixes most things" }] },
  { demoId: "milan-new-4", cityId: "milan", role: "new", nickname: "Lukas", gender: "man", homeCity: "Vienna", homeCountry: "AT", homeUniversity: "Universität Wien", languages: ["en", "de"], topics: ["food", "hidden", "nightlife"], reply: "likes", seenCount: 3, guidedCount: 0, prompts: [{ key: "talent", text: "I can judge a bar by its chairs" }, { key: "dont", text: "why I packed three coats and no socks" }] },
  { demoId: "milan-new-5", cityId: "milan", role: "new", nickname: "Mei", gender: "woman", homeCity: "Taipei", homeCountry: "TW", homeUniversity: "National Taiwan University", languages: ["en", "zh"], topics: ["food", "bureaucracy", "language"], reply: "likes", seenCount: 4, guidedCount: 0, prompts: [{ key: "food", text: "dinner at 6 is a human right" }, { key: "along", text: "you teach me words I can't say in class" }] },
  { demoId: "milan-new-6", cityId: "milan", role: "new", nickname: "Erik", gender: "man", homeCity: "Gothenburg", homeCountry: "SE", homeUniversity: "Göteborgs universitet", languages: ["en", "sv"], topics: ["hidden", "sport"], reply: "shy", seenCount: 9, guidedCount: 0, prompts: [{ key: "talent", text: "losing at padel with great style" }, { key: "dont", text: "the winter, I moved here to forget it" }] },
  { demoId: "milan-new-7", cityId: "milan", role: "new", nickname: "Camille", gender: "nonbinary", homeCity: "Lyon", homeCountry: "FR", homeUniversity: "Université Lyon 2", languages: ["en", "fr"], topics: ["food", "housing"], reply: "likes", seenCount: 11, guidedCount: 0, prompts: [{ key: "food", text: "yes, I will compare the cheese" }, { key: "along", text: "you've also lived out of a suitcase" }] },
  { demoId: "milan-new-8", cityId: "milan", role: "new", nickname: "Diego", gender: "man", homeCity: "Bogotá", homeCountry: "CO", homeUniversity: "Universidad de los Andes", languages: ["en", "es"], topics: ["nightlife", "language"], reply: "likes", seenCount: 14, guidedCount: 0, prompts: [{ key: "place", text: "nobody claps on the wrong beat" }, { key: "talent", text: "I learn swear words first, grammar later" }] },
  { demoId: "madrid-local-1", cityId: "madrid", role: "local", nickname: "Lucía", gender: "woman", homeCity: "Seville", homeCountry: "ES", languages: ["en", "es"], topics: ["food", "hidden", "nightlife"], reply: "likes", seenCount: 0, guidedCount: 10, compliments: { taste: 4, laugh: 3 }, prompts: [{ key: "place", text: "the waiter insults you and it's an honour" }, { key: "tourist", text: "they look for dinner at seven" }] },
  { demoId: "madrid-local-2", cityId: "madrid", role: "local", nickname: "Pablo", gender: "man", homeCity: "Madrid", homeCountry: "ES", languages: ["en", "es"], topics: ["bureaucracy", "study"], reply: "likes", seenCount: 2, guidedCount: 4, prompts: [{ key: "talent", text: "I know which office window is the kind one" }, { key: "along", text: "you accept that lunch is at three" }] },
  { demoId: "madrid-local-3", cityId: "madrid", role: "local", nickname: "Inés", gender: "woman", homeCity: "Madrid", homeCountry: "ES", languages: ["en", "es", "it"], topics: ["hidden", "language"], reply: "shy", seenCount: 4, guidedCount: 1, prompts: [{ key: "dont", text: "my opinion on paella with chorizo" }, { key: "place", text: "you can see the whole city for free" }] },
  { demoId: "madrid-local-4", cityId: "madrid", role: "local", nickname: "Karim", gender: "man", homeCity: "Tangier", homeCountry: "MA", languages: ["en", "es", "ar", "fr"], topics: ["food", "sport"], reply: "likes", seenCount: 6, guidedCount: 0, prompts: [{ key: "food", text: "the best croquetas are in the ugliest bar" }, { key: "along", text: "you play badly and celebrate loudly" }] },
  { demoId: "madrid-new-1", cityId: "madrid", role: "new", nickname: "Sofia", gender: "woman", homeCity: "Naples", homeCountry: "IT", homeUniversity: "Università Federico II", languages: ["en", "it"], topics: ["food", "hidden"], reply: "likes", seenCount: 0, guidedCount: 0, prompts: [{ key: "food", text: "I will be difficult about pizza" }, { key: "along", text: "getting lost counts as a plan" }] },
  { demoId: "madrid-new-2", cityId: "madrid", role: "new", nickname: "Tom", gender: "man", homeCity: "Cork", homeCountry: "IE", homeUniversity: "University College Cork", languages: ["en"], topics: ["nightlife", "bureaucracy"], reply: "likes", seenCount: 1, guidedCount: 0, prompts: [{ key: "dont", text: "my tan, there isn't one" }, { key: "talent", text: "I can start a sing-along anywhere" }] },
  { demoId: "madrid-new-3", cityId: "madrid", role: "new", nickname: "Yuki", gender: "nonbinary", homeCity: "Osaka", homeCountry: "JP", homeUniversity: "Osaka University", languages: ["en", "ja"], topics: ["language", "study"], reply: "shy", seenCount: 3, guidedCount: 0, prompts: [{ key: "along", text: "you like quiet cafés and loud food" }, { key: "talent", text: "folding laundry into tiny squares" }] },
  { demoId: "copenhagen-local-1", cityId: "copenhagen", role: "local", nickname: "Freja", gender: "woman", homeCity: "Copenhagen", homeCountry: "DK", languages: ["en", "da"], topics: ["hidden", "sport"], reply: "likes", seenCount: 0, guidedCount: 5, prompts: [{ key: "tourist", text: "they stand still in the bike lane" }, { key: "along", text: "a cold swim sounds like a good idea" }] },
  { demoId: "copenhagen-local-2", cityId: "copenhagen", role: "local", nickname: "Mikkel", gender: "man", homeCity: "Aarhus", homeCountry: "DK", languages: ["en", "da", "de"], topics: ["food", "nightlife"], reply: "likes", seenCount: 2, guidedCount: 1, prompts: [{ key: "food", text: "a hot dog is a full meal" }, { key: "place", text: "the beer is cheap by our tragic standards" }] },
  { demoId: "copenhagen-local-3", cityId: "copenhagen", role: "local", nickname: "Leila", gender: "woman", homeCity: "Shiraz", homeCountry: "IR", languages: ["en", "da", "fa"], topics: ["bureaucracy", "housing"], reply: "likes", seenCount: 4, guidedCount: 12, compliments: { taste: 4, laugh: 3 }, prompts: [{ key: "talent", text: "I read letters from the city for fun" }, { key: "along", text: "you hate forms as much as I love them" }] },
  { demoId: "copenhagen-local-4", cityId: "copenhagen", role: "local", nickname: "Anton", gender: "man", homeCity: "Copenhagen", homeCountry: "DK", languages: ["en", "da", "sv"], topics: ["study", "hidden"], reply: "shy", seenCount: 6, guidedCount: 0, prompts: [{ key: "dont", text: "how much my coffee costs" }, { key: "place", text: "nobody talks and everybody's happy" }] },
  { demoId: "copenhagen-new-1", cityId: "copenhagen", role: "new", nickname: "Marta", gender: "woman", homeCity: "Kraków", homeCountry: "PL", homeUniversity: "Uniwersytet Jagielloński", languages: ["en", "pl"], topics: ["housing", "food"], reply: "likes", seenCount: 0, guidedCount: 0, prompts: [{ key: "along", text: "you know what a fair rent looks like" }, { key: "food", text: "pierogi solve problems" }] },
  { demoId: "copenhagen-new-2", cityId: "copenhagen", role: "new", nickname: "Arjun", gender: "man", homeCity: "Pune", homeCountry: "IN", homeUniversity: "Savitribai Phule Pune University", languages: ["en", "hi"], topics: ["bureaucracy", "sport"], reply: "likes", seenCount: 1, guidedCount: 0, prompts: [{ key: "talent", text: "I can ride a bike, just not here yet" }, { key: "dont", text: "how cold I am right now" }] },
  { demoId: "copenhagen-new-3", cityId: "copenhagen", role: "new", nickname: "Zoé", gender: "woman", homeCity: "Ghent", homeCountry: "BE", homeUniversity: "Universiteit Gent", languages: ["en", "nl", "fr"], topics: ["hidden", "nightlife"], reply: "shy", seenCount: 3, guidedCount: 0, prompts: [{ key: "food", text: "fries are Belgian, thank you" }, { key: "along", text: "you never take the obvious street" }] },
];

export const READY_PROFILES: Record<Role, DemoProfile & { university: string }> = {
  new: { demoId: "you-new", cityId: "milan", role: "new", nickname: "Alex", gender: "undisclosed", homeCity: "Madrid", homeCountry: "ES", homeUniversity: "Universidad Complutense de Madrid", university: "Politecnico di Milano", languages: ["en", "es"], topics: ["food", "bureaucracy", "hidden"], prompts: [{ key: "food", text: "tortilla has onion in it, end of discussion" }, { key: "along", text: "you say yes before reading the plan" }] },
  local: { demoId: "you-local", cityId: "milan", role: "local", nickname: "Sam", gender: "undisclosed", homeCity: "Milan", homeCountry: "IT", university: "Università degli Studi di Milano", languages: ["en", "it"], topics: ["food", "bureaucracy", "hidden"], prompts: [{ key: "place", text: "nobody takes photos of the food" }, { key: "tourist", text: "they try to pay the tram driver" }] },
};

/** Photo file names that exist as real .webp photos. The others are drawn placeholders. */
export const READY_PHOTOS: readonly string[] = [];

const WITH_SECOND_PHOTO = [1, 2, 3, 4, 5].flatMap((n) => [`milan-local-${n}`, `milan-new-${n}`]);

export function photoNames(demoId: string): string[] {
  return WITH_SECOND_PHOTO.includes(demoId) ? [demoId, `${demoId}-b`] : [demoId];
}

export function demoPhotos(demoId: string): string[] {
  return photoNames(demoId).map((name) => `/demo/people/${name}.${READY_PHOTOS.includes(name) ? "webp" : "svg"}`);
}
