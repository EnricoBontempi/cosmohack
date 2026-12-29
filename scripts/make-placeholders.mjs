// Draws a stand-in for every picture that does not have a file yet, so real photos are never overwritten.
// `--force` also draws again the ones that are still drawings: for changing how they look.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { CITIES } from "../shared/catalog.ts";
import { PORTRAITS } from "../shared/demoPeople.ts";
import { LISTINGS } from "../shared/market/catalog.ts";
import { MISSIONS } from "../shared/missions.ts";
import { ACTIVITIES } from "../shared/plans/catalog.ts";
import { drawCity } from "./draw/city.mjs";
import { drawFeed } from "./draw/feed.mjs";
import { drawMarket } from "./draw/market.mjs";
import { drawMission } from "./draw/mission.mjs";
import { drawPerson } from "./draw/person.mjs";
import { drawPlan } from "./draw/plan.mjs";
import { IMAGES } from "./images.mjs";

const force = process.argv.includes("--force");
// The fingerprint of every drawing, so generate-photos.py can tell a drawing from a photo.
const PRINTS = "scripts/placeholders.json";
const prints = JSON.parse(readFileSync(PRINTS, "utf8"));
const fingerprint = (target) => createHash("sha256").update(readFileSync(target)).digest("hex");
const isDrawing = (target) => prints[target] === fingerprint(target);
const cityOf = (key) => CITIES.find((city) => city.key === key);

function draw({ id, kind, theme }) {
  if (kind === "city") return drawCity(id.slice("city-".length));
  if (kind === "plan") {
    const activity = ACTIVITIES.find((a) => `plan-${a.id}` === id);
    return drawPlan(activity.category, cityOf(activity.cityId));
  }
  if (kind === "market") {
    const listing = LISTINGS.find((l) => `market-${l.id}` === id);
    return drawMarket(listing, cityOf(listing.cityId));
  }
  const [group, name] = theme?.split("/") ?? [];
  if (group === "feed") return drawFeed(name);
  if (kind === "mission" || group === "mission") {
    const mission = MISSIONS.find((m) => (name ? m.key === name : `mission-${m.key}` === id));
    return drawMission(mission, cityOf(mission.city));
  }
  const person = PORTRAITS.find((p) => p.demoId === id);
  return drawPerson(person, cityOf(id.split("-")[0]) ?? CITIES[0]);
}

const missing = IMAGES.filter(({ target }) => !existsSync(target) || (force && isDrawing(target)));
for (const image of missing) {
  mkdirSync(dirname(image.target), { recursive: true });
  await sharp(Buffer.from(draw(image))).webp({ quality: 82 }).toFile(image.target);
  prints[image.target] = fingerprint(image.target);
}
writeFileSync(PRINTS, `${JSON.stringify(prints, null, 2)}\n`);
console.log(`${missing.length} placeholders drawn, ${IMAGES.length - missing.length} pictures left as they are.`);
