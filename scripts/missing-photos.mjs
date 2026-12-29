// Lists the pictures of Plans that are still drawings, and fails while there are any.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { IMAGES } from "./images.mjs";

const prints = JSON.parse(readFileSync("scripts/placeholders.json", "utf8"));
const fingerprint = (target) => createHash("sha256").update(readFileSync(target)).digest("hex");
const plans = IMAGES.filter((image) => image.kind === "plan");
const missing = plans.filter(({ target }) => !existsSync(target) || prints[target] === fingerprint(target));

if (missing.length > 0) {
  console.log(missing.map(({ id }) => `${id}.png`).join("\n"));
  console.error(`\n${missing.length} of ${plans.length} pictures of Plans are still placeholders. Put the originals in photos-inbox/ and run npm run photos.`);
  process.exitCode = 1;
} else {
  console.log(`All ${plans.length} pictures of Plans are in the app.`);
}
