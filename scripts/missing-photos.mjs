// Lists the pictures of a section that are still drawings, and fails while there are any.
// `node scripts/missing-photos.mjs market`, Plans when nothing is said.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { IMAGES } from "./images.mjs";

const prints = JSON.parse(readFileSync("scripts/placeholders.json", "utf8"));
const fingerprint = (target) => createHash("sha256").update(readFileSync(target)).digest("hex");
const NAMES = { plan: "Plans", market: "UniMarket" };
const kind = process.argv[2] ?? "plan";
if (!NAMES[kind]) throw new Error(`Unknown kind "${kind}": ${Object.keys(NAMES).join(" or ")}.`);
const wanted = IMAGES.filter((image) => image.kind === kind);
const missing = wanted.filter(({ target }) => !existsSync(target) || prints[target] === fingerprint(target));

if (missing.length > 0) {
  console.log(missing.map(({ id }) => `${id}.png`).join("\n"));
  console.error(`\n${missing.length} of ${wanted.length} pictures of ${NAMES[kind]} are still placeholders. Put the originals in photos-inbox/ and run npm run photos.`);
  process.exitCode = 1;
} else {
  console.log(`All ${wanted.length} pictures of ${NAMES[kind]} are in the app.`);
}
