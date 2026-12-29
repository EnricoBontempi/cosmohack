// A stand-in for the picture of a listing: the colour of the city, the symbol of the category, the title.
import * as icons from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const SYMBOLS = {
  books: "BookOpen", study: "PencilRuler", kitchen: "CookingPot", home: "House",
  furniture: "Lamp", bikes: "Bike", other: "Package",
};

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** At most two lines of about 24 letters: a title is never longer than 60. */
function lines(title) {
  const found = [""];
  for (const word of title.split(" ")) {
    const last = found.length - 1;
    if (found[last] && `${found[last]} ${word}`.length > 24 && found.length < 3) found.push(word);
    else found[last] = found[last] ? `${found[last]} ${word}` : word;
  }
  return found;
}

export function drawMarket({ category, title }, { color, soft }) {
  const icon = renderToStaticMarkup(createElement(icons[SYMBOLS[category]], { size: 220, color, strokeWidth: 1.5 }));
  const words = lines(title)
    .map((line, index) => `<text x="360" y="${520 + index * 44}" text-anchor="middle" font-family="sans-serif" font-size="38" font-weight="700" fill="${soft}">${escape(line)}</text>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
<rect width="720" height="1280" fill="${color}"/>
<circle cx="80" cy="100" r="280" fill="${soft}" opacity=".12"/><circle cx="700" cy="860" r="320" fill="${soft}" opacity=".08"/>
<rect x="220" y="210" width="280" height="250" rx="40" fill="${soft}"/><g transform="translate(250 225)">${icon}</g>
${words}
<text x="360" y="625" text-anchor="middle" font-family="sans-serif" font-size="30" font-weight="700" letter-spacing="5" fill="${soft}" opacity=".8">PLACEHOLDER</text>
</svg>`;
}
