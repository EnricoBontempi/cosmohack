// The one list of every picture in the app: what it is called, where it goes and how to generate it.
import { CITIES } from "../shared/catalog.ts";
import { PORTRAITS, demoPhoto } from "../shared/demoPeople.ts";
import { PHOTO_CREDITS } from "../shared/feed/credits.ts";
import { POSTS, postPhoto } from "../shared/feed/index.ts";
import { MISSIONS, missionPhoto } from "../shared/missions.ts";
import { LISTINGS } from "../shared/market/catalog.ts";
import { ACTIVITIES } from "../shared/plans/catalog.ts";
import { CITY_SCENES, FEED_SCENES, MISSION_SCENES } from "./scenes.mjs";

const country = new Intl.DisplayNames(["en"], { type: "region" });

const SKIN = { fair: "fair skin", light: "light skin", olive: "olive skin", tan: "tan skin", brown: "brown skin", dark: "dark brown skin" };
const GENDER = {
  woman: { noun: "woman", they: "She is" },
  man: { noun: "man", they: "He is" },
  nonbinary: { noun: "non-binary person with an androgynous look", they: "They are" },
  undisclosed: { noun: "person with a gender-neutral look", they: "They are" },
};
const EXTRA = {
  glasses: "everyday glasses", beard: "a short beard", stubble: "light stubble", moustache: "a moustache", freckles: "freckles",
  earring: "a small earring", "nose ring": "a small nose ring", beanie: "a beanie", cap: "a cap without logos",
};

// A real city has all sorts: the looks take turns, so the deck is never all of one kind.
const LOOKS = [
  "Exceptionally good-looking, with model-like looks: great hair, clear glowing skin, bright eyes, a warm confident smile. Stylish clothes, flattering light.",
  "Average, everyday looks, nothing remarkable. Everyday student clothes.",
  "Exceptionally good-looking and confident, with model-like looks, a flirty direct look at the camera, dressed up in a stylish, slightly daring but tasteful outfit.",
  "A plus-size body and a round face, relaxed and happy. Everyday student clothes.",
  "Attractive in an understated, modest way, a shy smile, simple covered-up clothes.",
  "Not conventionally attractive: awkward, a bit nerdy, uneven features, messy hair, an unflattering angle.",
  "Good-looking and sporty, fit and fresh-faced, in sportswear or a simple summer top.",
];

const POSES = [
  "A close selfie at arm's length, face filling much of the frame, the city behind.",
  "Leaning against a wall in a side street, hands in pockets, looking at the camera.",
  "Sitting on the grass in a park, leaning back on both hands, squinting in the sun.",
  "Laughing hard at something off camera, at a table outside in the evening.",
  "Standing at a viewpoint, turning round to the camera, wind in their hair.",
  "A portrait at a house party, warm low light, friends only as blurred shapes behind.",
  "Walking towards the camera across a square, mid-step and smiling.",
  "Sitting on wide stone steps, chin resting on one hand, a calm look.",
  "At the beach or by the water on a warm day, in summer clothes, relaxed.",
  "Looking out of a tram window, half profile, not posing.",
  "Arms crossed, head tilted, a slightly amused expression, in a university corridor.",
];

const HER_LOOK = "Exceptionally beautiful, with model-like looks: great hair, clear glowing skin, striking eyes, natural makeup, a confident charming smile.";
const HER_STYLES = [
  "A fitted summer dress.",
  "An elegant black top for a night out.",
  "A fitted ribbed top and high-waisted jeans.",
  "Sporty and fresh, in a fitted athletic top.",
  "A stylish leather jacket over a simple fitted top.",
  "A soft off-the-shoulder knit.",
];
const HER_POSES = [
  "A flattering selfie, head slightly tilted, looking into the camera.",
  "Standing by the water at golden hour, turned towards the camera, one shoulder forward.",
  "Sitting at a cafe terrace in the evening, leaning slightly towards the camera.",
  "Leaning against a wall, hair moved by the wind, looking straight at the camera.",
  "On a rooftop at sunset, the city behind, looking back over her shoulder.",
  "Walking towards the camera on a sunny street, laughing.",
  "Sitting on the grass in a park in warm light, relaxed and smiling.",
];

function hair({ hair: colour, style, skin }, gender) {
  switch (style) {
    case "hijab": return "a simple hijab covering the hair";
    case "buzz": return `a ${colour} buzz cut`;
    case "afro": return `a natural ${colour} afro`;
    case "locs": return `shoulder-length ${colour} locs`;
    case "bob": return `${colour} hair in a chin-length bob`;
    case "long": return `long straight ${colour} hair`;
    case "wavy": return gender === "man" ? `medium-length wavy ${colour} hair` : `shoulder-length wavy ${colour} hair`;
    case "ponytail": return `${colour} hair in a loose ponytail`;
    case "bun": return `${colour} hair in a messy bun`;
    case "braids": return skin === "dark" ? `long ${colour} box braids` : `${colour} hair in two loose braids`;
    default: return `${style} ${colour} hair`;
  }
}

function personPrompt({ gender, age, homeCity, homeCountry, roots, look, scene }, cityName, variety) {
  const { noun, they } = GENDER[gender];
  const origin = `from ${homeCity}, ${country.of(homeCountry)}${roots ? `, of ${roots} family origin` : ""}`;
  // Where most people have light eyes, say so: the model otherwise draws them brown.
  const eyes = !roots && ["DK", "SE", "NO", "FI", "FO"].includes(homeCountry) ? ["blue eyes"] : [];
  const features = [SKIN[look.skin], hair(look, gender), ...eyes, ...(look.more ?? []).map((extra) => EXTRA[extra])].join(", ");
  // Every woman gets a flattering profile photo; the others keep the mix of looks.
  const woman = gender === "woman";
  const beauty = woman || [0, 2].includes(variety % LOOKS.length);
  return [
    `Candid, unposed smartphone snapshot of a ${age}-year-old ${noun} ${origin}, a university student living in ${cityName}. Clearly an adult.`,
    `Appearance: ${features}. Facial features typical of someone ${roots ? `of ${roots} origin` : `from ${country.of(homeCountry)}`}.`,
    // Real profiles are not all someone showing an object: only one in three keeps its little scene.
    woman
      ? `${HER_POSES[variety % HER_POSES.length]} Nothing in her hands.`
      : variety % 3 === 0 ? `${they} ${scene}.` : `${POSES[variety % POSES.length]} Nothing in their hands.`,
    woman ? `${HER_LOOK} ${HER_STYLES[variety % HER_STYLES.length]}` : LOOKS[variety % LOOKS.length],
    beauty ? "The best photo someone would pick for their own profile. Fully dressed." : "Natural skin texture, a real person and not a retouched model. Fully dressed.",
    "Looks like a friend took it: slightly off-centre, available light, a real and slightly messy background, a genuine expression.",
    "Vertical 3:4 photo, head and upper body, the face sharp and in the upper half, nothing important in the bottom third.",
    "A completely fictional person who does not resemble anyone real or famous.",
    `No text, no logos, no watermark, ${beauty ? "" : "no studio light, no glamour pose, no beauty filter, "}no other recognisable faces.`,
  ].join(" ");
}

const scenePrompt = (scene, format) =>
  [
    `Candid smartphone photo: ${scene}.`,
    "Looks like a student took it on the spot: natural light, real textures, slightly imperfect framing, no staging.",
    `${format}, the subject in the upper two thirds, a calmer and darker bottom third where white text will sit.`,
    "No recognisable faces, no readable text, no logos, no watermark, not an advert.",
  ].join(" ");

const PORTRAIT = { format: "3:4", width: 900, height: 1200 };
const TALL = { format: "9:16", width: 1080, height: 1920 };

const people = PORTRAITS.map((person, index) => {
  const city = CITIES.find((c) => person.demoId.startsWith(`${c.key}-`)) ?? CITIES[0];
  return {
    id: person.demoId,
    kind: "person",
    ...PORTRAIT,
    target: `public${demoPhoto(person.demoId)}`,
    prompt: personPrompt(person, city.name, index),
  };
});

const missions = MISSIONS.map((mission) => ({
  id: `mission-${mission.key}`,
  kind: "mission",
  ...PORTRAIT,
  target: `public${missionPhoto(mission.key)}`,
  prompt: scenePrompt(MISSION_SCENES[mission.key], "Vertical 3:4 photo"),
}));

const cities = CITIES.map((city) => ({
  id: `city-${city.key}`,
  kind: "city",
  ...TALL,
  target: `public/cities/${city.key}.webp`,
  prompt: scenePrompt(CITY_SCENES[city.key], "Vertical 9:16 photo"),
}));

// One illustration for every post that has no real photo. The prompt never names the place: it must not pose as it.
const feed = CITIES.flatMap((city) =>
  POSTS[city.key]
    .filter((post) => !PHOTO_CREDITS[post.key])
    .map((post) => {
      const [group, name] = post.image.split("/");
      const scene = group === "mission" ? MISSION_SCENES[name] : FEED_SCENES[name];
      return {
        id: `post-${post.key}`,
        kind: "feed",
        theme: post.image,
        ...TALL,
        target: `public${postPhoto(post.key)}`,
        prompt: scenePrompt(`${scene}, somewhere in ${city.name}. Not any particular real business, no signs`, "Vertical 9:16 photo"),
      };
    }),
);

// The prompts are written one by one in the catalogue of plans.
const plans = ACTIVITIES.map(({ id, image }) => ({ id: `plan-${id}`, kind: "plan", ...TALL, target: image.target, prompt: image.prompt }));

// And those of UniMarket in its own catalogue.
const market = LISTINGS.map(({ id, image }) => ({ id: `market-${id}`, kind: "market", ...TALL, target: image.target, prompt: image.prompt }));

export const IMAGES = [...cities, ...missions, ...feed, ...people, ...plans, ...market];

/** Who generates what, A or B. Nobody's list changes when pictures are added: only the new ones are shared out. */
export function shareOut(images, known) {
  const halves = new Map(images.filter(({ id }) => known.has(id)).map(({ id }) => [id, known.get(id)]));
  const count = (half) => [...halves.values()].filter((value) => value === half).length;
  for (const { id } of images) if (!halves.has(id)) halves.set(id, count("A") <= count("B") ? "A" : "B");
  return halves;
}
