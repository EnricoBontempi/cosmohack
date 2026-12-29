// Turns the originals in photos-inbox/ (never committed) into the light WebP files the app serves.
// Each original is called like its entry in docs/IMAGES.json: milan-giulia.png, mission-pizza.jpg, city-paris.webp.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import sharp from "sharp";
import { IMAGES } from "./images.mjs";

const INBOX = process.argv[2] ?? "photos-inbox";
const TYPES = [".png", ".jpg", ".jpeg", ".webp", ".avif"];
const MAX_BYTES = { person: 130_000, mission: 130_000, city: 220_000, feed: 180_000, plan: 180_000, market: 180_000 };

if (!existsSync(INBOX)) {
  console.error(`Put the originals in ${INBOX}/ first. Names and prompts are in docs/IMAGES.json.`);
  process.exit(1);
}

/** Lowers the quality, then the size, until the file is light enough for a phone. */
async function toLightWebp(source, { kind, width, height }) {
  let file;
  for (const scale of [1, 0.8, 0.6]) {
    // rotate() applies the camera's orientation before the metadata is dropped.
    const picture = sharp(source)
      .rotate()
      .resize(Math.round(width * scale), Math.round(height * scale), { fit: "cover", position: kind === "person" ? "top" : "centre" });
    for (const quality of [78, 68, 58, 48]) {
      file = await picture.clone().webp({ quality }).toBuffer();
      if (file.length <= MAX_BYTES[kind]) return file;
    }
  }
  return file;
}

const byName = new Map(IMAGES.map((image) => [image.id, image]));
const done = new Set();
const problems = [];

for (const file of readdirSync(INBOX, { recursive: true }).sort()) {
  if (!TYPES.includes(extname(file).toLowerCase())) continue;
  const image = byName.get(basename(file, extname(file)).toLowerCase());
  if (!image) {
    problems.push(`${file}: no picture has this name`);
    continue;
  }
  try {
    const light = await toLightWebp(join(INBOX, file), image);
    mkdirSync(dirname(image.target), { recursive: true });
    writeFileSync(image.target, light);
    done.add(image.id);
    console.log(`${image.target}  ${Math.round(light.length / 1000)} KB`);
  } catch (error) {
    problems.push(`${file}: ${error.message}`);
  }
}

console.log(`\n${done.size} of ${IMAGES.length} pictures ready.`);
const missing = IMAGES.filter((image) => !done.has(image.id));
if (missing.length > 0) console.log(`Not in ${INBOX}/ (they keep the picture they have): ${missing.map((image) => image.id).join(", ")}`);
if (problems.length > 0) {
  console.error(`\nProblems:\n${problems.join("\n")}`);
  process.exitCode = 1;
}
