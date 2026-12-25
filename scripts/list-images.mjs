// Writes docs/IMAGES.json. Run it after changing a person, a mission, a city or a scene.
import { writeFileSync } from "node:fs";
import { IMAGES } from "./images.mjs";

const list = {
  how_to: [
    "Generate one image per entry from its prompt.",
    "Save it in photos-inbox/ with the name in `file`. PNG, JPG and WebP all work; bigger than width x height is fine.",
    "Run `npm run photos`. It crops, compresses to WebP and replaces the placeholders. No code changes.",
    "Some images missing? Their placeholders stay. Run it again whenever you add more.",
  ],
  count: IMAGES.length,
  images: IMAGES.map(({ id, kind, format, width, height, target, prompt }) => ({ file: `${id}.png`, kind, format, width, height, target, prompt })),
};
writeFileSync("docs/IMAGES.json", `${JSON.stringify(list, null, 2)}\n`);
console.log(`docs/IMAGES.json: ${IMAGES.length} images`);
