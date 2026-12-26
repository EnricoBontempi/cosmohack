/** A real public place. `source` is the page that proves it exists. */
export type Place = {
  /** "milan-luini": the city, then a short name. */
  key: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  /** What you can do there: keys of missions of this city or of the ones that work anywhere. */
  missions: string[];
  source: string;
};

export const POST_KINDS = {
  food: "Food",
  night: "Nights out",
  place: "Places",
  culture: "Culture",
} as const;
export type PostKind = keyof typeof POST_KINDS;

export type PostData = {
  /** Same as its place, or its place plus a word when a place has two posts. */
  key: string;
  place: string;
  /** The mission this becomes when someone taps "Do this with a Local". */
  mission: string;
  kind: PostKind;
  title: string;
  text: string;
  /** The theme of the illustration when there is no real photo: "mission/<mission key>" or "feed/<theme>". */
  image: string;
  source: { name: string; url: string };
};
