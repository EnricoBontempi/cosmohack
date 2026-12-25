// Turns the originals in photos-inbox/ (never committed) into the files the app serves.
// Name each original after its picture: milan-new-1.jpg, you-local.png, city-madrid.jpg.
import { existsSync, readdirSync, rmSync } from "node:fs";
import { basename, extname, join } from "node:path";
import sharp from "sharp";
import { DEMO_BOTS, READY_PROFILES, photoNames } from "../shared/demoPeople.ts";

const INBOX = "photos-inbox";
const PEOPLE = [...DEMO_BOTS, ...Object.values(READY_PROFILES)].flatMap((person) => photoNames(person.demoId));
const CITIES = ["milan", "madrid", "copenhagen"].map((city) => `city-${city}`);

if (!existsSync(INBOX)) {
  console.error(`Put the originals in ${INBOX}/ first.`);
  process.exit(1);
}

for (const file of readdirSync(INBOX)) {
  const name = basename(file, extname(file));
  const isCity = CITIES.includes(name);
  if (!isCity && !PEOPLE.includes(name)) {
    console.warn(`Skipped ${file}: no picture is called "${name}".`);
    continue;
  }
  const target = isCity ? `public/cities/${name.slice("city-".length)}` : `public/demo/people/${name}`;
  const [width, height] = isCity ? [1080, 1920] : [900, 1200];
  // rotate() applies the camera's orientation before the metadata is dropped.
  await sharp(join(INBOX, file))
    .rotate()
    .resize(width, height, { fit: "cover", position: "attention" })
    .webp({ quality: 75 })
    .toFile(`${target}.webp`);
  rmSync(`${target}.svg`, { force: true });
  console.log(`${target}.webp  ->  add a line to docs/CREDITS.md${isCity ? " and point the app to it" : ` and "${name}" to READY_PHOTOS`}`);
}
