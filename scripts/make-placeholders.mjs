// Draws a stand-in for every picture that does not have a file yet, so real photos are never overwritten.
// `--force` draws them all again: only for changing the drawings, before any photo is in.
import { existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { CITIES } from "../shared/catalog.ts";
import { PORTRAITS } from "../shared/demoPeople.ts";
import { MISSIONS } from "../shared/missions.ts";
import { drawCity } from "./draw/city.mjs";
import { drawMission } from "./draw/mission.mjs";
import { drawPerson } from "./draw/person.mjs";
import { IMAGES } from "./images.mjs";

const force = process.argv.includes("--force");
const cityOf = (key) => CITIES.find((city) => city.key === key);

function draw({ id, kind }) {
  if (kind === "city") return drawCity(id.slice("city-".length));
  if (kind === "mission") {
    const mission = MISSIONS.find((m) => `mission-${m.key}` === id);
    return drawMission(mission, cityOf(mission.city));
  }
  const person = PORTRAITS.find((p) => p.demoId === id);
  return drawPerson(person, cityOf(id.split("-")[0]) ?? CITIES[0]);
}

const missing = IMAGES.filter((image) => force || !existsSync(image.target));
for (const image of missing) {
  mkdirSync(dirname(image.target), { recursive: true });
  await sharp(Buffer.from(draw(image))).webp({ quality: 82 }).toFile(image.target);
}
console.log(`${missing.length} placeholders drawn, ${IMAGES.length - missing.length} pictures left as they are.`);
