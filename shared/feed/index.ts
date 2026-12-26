import type { CityId } from "../catalog.ts";
import { BANGKOK_PLACES, BANGKOK_POSTS } from "./bangkok.ts";
import { BERLIN_PLACES, BERLIN_POSTS } from "./berlin.ts";
import { COPENHAGEN_PLACES, COPENHAGEN_POSTS } from "./copenhagen.ts";
import { LISBON_PLACES, LISBON_POSTS } from "./lisbon.ts";
import { MADRID_PLACES, MADRID_POSTS } from "./madrid.ts";
import { MILAN_PLACES, MILAN_POSTS } from "./milan.ts";
import { MUMBAI_PLACES, MUMBAI_POSTS } from "./mumbai.ts";
import { NEWYORK_PLACES, NEWYORK_POSTS } from "./newyork.ts";
import { PARIS_PLACES, PARIS_POSTS } from "./paris.ts";
import { TOKYO_PLACES, TOKYO_POSTS } from "./tokyo.ts";
import type { Place, PostData } from "./types.ts";

/** When every place and post was last checked against its source. */
export const CHECKED_ON = "25 December 2026";

export const PLACES: Record<CityId, Place[]> = {
  milan: MILAN_PLACES, madrid: MADRID_PLACES, copenhagen: COPENHAGEN_PLACES, paris: PARIS_PLACES, berlin: BERLIN_PLACES,
  lisbon: LISBON_PLACES, newyork: NEWYORK_PLACES, tokyo: TOKYO_PLACES, bangkok: BANGKOK_PLACES, mumbai: MUMBAI_PLACES,
};

export const POSTS: Record<CityId, PostData[]> = {
  milan: MILAN_POSTS, madrid: MADRID_POSTS, copenhagen: COPENHAGEN_POSTS, paris: PARIS_POSTS, berlin: BERLIN_POSTS,
  lisbon: LISBON_POSTS, newyork: NEWYORK_POSTS, tokyo: TOKYO_POSTS, bangkok: BANGKOK_POSTS, mumbai: MUMBAI_POSTS,
};

/** Not a place: it shows how the app could earn money. Same in every city. */
export const SPONSORED = {
  key: "sponsored",
  title: "The Example Café: game night",
  text: "This café does not exist. A real one could pay to appear here: always labelled, never among people, and it still has to send you out with someone.",
  mission: "board-games",
  image: "mission/board-games",
};
/** The advert comes after this many posts. */
export const SPONSORED_AFTER = 3;

export function placeByKey(cityId: CityId, key: string): Place | undefined {
  return PLACES[cityId].find((place) => place.key === key);
}

/** Every place of the city, the ones where you can do this mission first. */
export function placesFor(cityId: CityId, missionKey: string): Place[] {
  const fits = (place: Place) => place.missions.includes(missionKey);
  return [...PLACES[cityId].filter(fits), ...PLACES[cityId].filter((place) => !fits(place))];
}

/** Each post has its own file; the advert borrows the picture of its mission. */
export const postPhoto = (key: string) => `/feed/posts/${key}.webp`;
