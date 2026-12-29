// A stand-in that nobody can mistake for a photo: the colour of the city, one symbol, one big word.
import * as icons from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const SYMBOLS = {
  food: "Utensils", outdoors: "Trees", culture: "Landmark", sport: "Volleyball",
  nightlife: "Music", creative: "Palette", games: "Dices", daytrip: "TrainFront",
};

export function drawPlan(category, { color, soft }) {
  const icon = renderToStaticMarkup(createElement(icons[SYMBOLS[category]], { size: 260, color, strokeWidth: 1.5 }));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
<rect width="720" height="1280" fill="${color}"/>
<circle cx="640" cy="120" r="300" fill="${soft}" opacity=".16"/><circle cx="40" cy="900" r="340" fill="${soft}" opacity=".1"/>
<circle cx="360" cy="430" r="210" fill="${soft}"/><g transform="translate(230 300)">${icon}</g>
<rect x="140" y="690" width="440" height="84" rx="42" fill="none" stroke="${soft}" stroke-width="4" stroke-dasharray="14 10"/>
<text x="360" y="746" text-anchor="middle" font-family="sans-serif" font-size="40" font-weight="700" letter-spacing="4" fill="${soft}">PLACEHOLDER</text>
</svg>`;
}
