// A plain poster per theme, clearly a drawing: an icon over two colours.
import * as icons from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const THEMES = {
  arcade: ["Joystick", "#3B2A7E", "#F28CB1"], bakery: ["Croissant", "#A8562A", "#FFD9A0"], bookshop: ["BookOpen", "#5B4636", "#F5D491"],
  brunch: ["EggFried", "#C46B2D", "#FFF0C0"], cinema: ["Clapperboard", "#7A1F2B", "#F7C59F"], comedy: ["Laugh", "#1F4E79", "#FFD166"],
  dancefloor: ["Music", "#8A2C6B", "#FFD8BE"], gallery: ["Palette", "#2F6F7E", "#F4E285"], jazz: ["Music2", "#22325C", "#F3B562"],
  karaoke: ["MicVocal", "#B23A5B", "#FFE7B0"], nightmarket: ["Store", "#2B2350", "#FFB25E"], park: ["Trees", "#2F6B3C", "#D9EFA3"],
  ramen: ["Soup", "#9C3423", "#FFD89A"], river: ["Waves", "#1E5C86", "#BFE8EA"], skyline: ["Building2", "#33407F", "#FBC6CF"],
  streetfood: ["Sandwich", "#B5472A", "#FFD166"],
};

export function drawFeed(theme) {
  const [name, colour, light] = THEMES[theme];
  const icon = renderToStaticMarkup(createElement(icons[name], { size: 300, color: colour, strokeWidth: 1.5 }));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
<rect width="720" height="1280" fill="${colour}"/>
<circle cx="600" cy="140" r="330" fill="${light}" opacity=".25"/><circle cx="80" cy="760" r="260" fill="${light}" opacity=".16"/>
<circle cx="360" cy="430" r="240" fill="${light}"/><g transform="translate(210 280)">${icon}</g>
<path d="M0 860c180-90 380 60 720-50v470H0z" fill="#000" opacity=".2"/>
</svg>`;
}
