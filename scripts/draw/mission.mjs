// A poster with the mission's icon, in the colour of its city or of its topic.
import * as icons from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const TOPIC_COLOURS = {
  food: ["#F26B3A", "#FFD166"], nightlife: ["#46307F", "#F28CB1"], bureaucracy: ["#3F6C8F", "#F5D491"], housing: ["#8A6240", "#F7C59F"],
  study: ["#2F7D6D", "#F4E285"], sport: ["#2C74C9", "#B8E986"], hidden: ["#4B7F52", "#FFD9A0"], language: ["#C2476F", "#FFD8BE"],
};

export function drawMission(mission, city) {
  const [colour, light] = city ? [city.color, city.pop] : TOPIC_COLOURS[mission.topic];
  const seed = [...mission.key].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const icon = (size, stroke, width) => renderToStaticMarkup(createElement(icons[mission.icon], { size, color: stroke, strokeWidth: width }));
  const stripes = Array.from({ length: 9 }, (_, i) => `<rect x="${-300 + i * 150}" y="-300" width="75" height="1700" fill="#fff" opacity=".07"/>`).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
<rect width="600" height="800" fill="${colour}"/>
<g transform="rotate(${20 + (seed % 5) * 10} 300 400)">${stripes}</g>
<circle cx="${430 + (seed % 60)}" cy="${120 + (seed % 50)}" r="250" fill="${light}" opacity=".28"/>
<g transform="translate(300 300) rotate(${(seed % 13) - 6})">
  <circle r="176" cy="12" fill="#000" opacity=".16"/>
  <circle r="176" fill="${light}"/>
  <circle r="156" fill="none" stroke="${colour}" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>
  <g transform="translate(-105 -105)">${icon(210, colour === "#2B2A33" ? "#2B2A33" : colour, 1.6)}</g>
</g>
<path d="M0 640c150-60 300 40 600-30v190H0z" fill="#000" opacity=".14"/>
</svg>`;
}
