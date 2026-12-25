import type { Gender } from "../catalog";

export const SKINS = ["fair", "light", "olive", "tan", "brown", "dark"] as const;
export const HAIRS = ["blond", "dark blond", "light brown", "brown", "dark brown", "black", "red", "bleached", "dyed pink", "dyed blue", "dyed green"] as const;
export const STYLES = ["short", "buzz", "curly", "shaggy", "afro", "locs", "bob", "long", "wavy", "ponytail", "bun", "braids", "hijab"] as const;
export const EXTRAS = ["glasses", "beard", "stubble", "moustache", "freckles", "earring", "nose ring", "beanie", "cap"] as const;

/** How a made-up person looks. The placeholder and the photo prompt are both made from this. */
export type Look = {
  skin: (typeof SKINS)[number];
  /** Missing only under a hijab. */
  hair?: (typeof HAIRS)[number];
  style: (typeof STYLES)[number];
  more?: (typeof EXTRAS)[number][];
};

/** One made-up person, written short. `demoPeople.ts` turns it into a profile. */
export type PersonData = {
  name: string;
  gender: Exclude<Gender, "undisclosed">;
  age: number;
  /** "City, COUNTRY" */
  home: string;
  /** Family origin, when home alone would not explain how they look. */
  roots?: string;
  uni?: string;
  speaks: string;
  topics: string;
  guided?: number;
  compliments?: Record<string, number>;
  look: Look;
  /** What they are doing in the photo. */
  scene: string;
  /** Two sentences to finish, by prompt key. The first is on the card. */
  says: Record<string, string>;
};
