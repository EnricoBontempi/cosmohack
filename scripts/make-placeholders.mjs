// Draws the stand-in pictures used until real, licensed photos are added.
import { mkdirSync, writeFileSync } from "node:fs";
import { DEMO_BOTS, READY_PROFILES, photoNames } from "../shared/demoPeople.ts";

const COLOURS = ["#5B2BD9", "#006D77", "#C8232C", "#4B4A6B", "#17153B"];
const svg = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>\n`;

function person(initial, colour, second) {
  const shift = second ? 110 : 0;
  return svg(900, 1200, [
    `<rect width="900" height="1200" fill="${colour}"/>`,
    second ? `<circle cx="760" cy="180" r="120" fill="#FFC53D"/>` : "",
    `<circle cx="${450 - shift}" cy="430" r="190" fill="#DFEEE6"/>`,
    `<path d="M${80 - shift} 1200c0-300 165-500 370-500s370 200 370 500z" fill="#DFEEE6"/>`,
    `<text x="${450 - shift}" y="505" font-family="Arial, sans-serif" font-size="220" font-weight="900" text-anchor="middle" fill="${colour}">${initial}</text>`,
  ].join(""));
}

function city(colour, heights) {
  const buildings = heights
    .map((h, i) => `<rect x="${i * 135}" y="${1920 - h}" width="125" height="${h}" fill="#17153B"/>`)
    .join("");
  return svg(1080, 1920, `<rect width="1080" height="1920" fill="${colour}"/><circle cx="780" cy="420" r="170" fill="#FFC53D"/>${buildings}`);
}

mkdirSync("public/demo/people", { recursive: true });
mkdirSync("public/cities", { recursive: true });

[...DEMO_BOTS, ...Object.values(READY_PROFILES)].forEach((profile, index) => {
  photoNames(profile.demoId).forEach((name, n) => {
    const colour = COLOURS[(index + n) % COLOURS.length];
    writeFileSync(`public/demo/people/${name}.svg`, person(profile.nickname[0], colour, n > 0));
  });
});

writeFileSync("public/cities/milan.svg", city("#C8232C", [520, 640, 480, 900, 1100, 700, 560, 620]));
writeFileSync("public/cities/madrid.svg", city("#5B2BD9", [600, 720, 900, 640, 520, 780, 680, 560]));
writeFileSync("public/cities/copenhagen.svg", city("#006D77", [480, 560, 520, 620, 980, 600, 500, 540]));
